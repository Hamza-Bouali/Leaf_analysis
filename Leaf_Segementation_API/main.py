from __future__ import annotations

import io
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import numpy as np
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from PIL import Image

import torch
from torch import nn
import torchvision
import torchvision.transforms.functional as TF


BASE_DIR = Path(__file__).resolve().parent
DEFAULT_MODEL_PATH = BASE_DIR / "artifacts" / "deeplabv3_best.pt"


@dataclass(frozen=True)
class LoadedModel:
    model: nn.Module
    device: str
    classes: list[str]
    index_to_rgb: dict[int, tuple[int, int, int]]
    image_size: int


def _resize_pil(img: Image.Image, size: int) -> Image.Image:
    return img.resize((size, size), resample=Image.BILINEAR)


def _mask_index_to_rgb(mask_idx: np.ndarray, index_to_rgb: dict[int, tuple[int, int, int]]) -> np.ndarray:
    h, w = mask_idx.shape
    out = np.zeros((h, w, 3), dtype=np.uint8)
    for idx, rgb in index_to_rgb.items():
        out[mask_idx == idx] = rgb
    return out


def _create_model(num_classes: int) -> nn.Module:
    try:
        model = torchvision.models.segmentation.deeplabv3_resnet50(
            weights=None,
            weights_backbone=None,
            num_classes=num_classes,
        )
    except TypeError:
        model = torchvision.models.segmentation.deeplabv3_resnet50(pretrained=False, num_classes=num_classes)
    return model


def _load_checkpoint(path: Path, device: str) -> dict[str, Any]:
    if not path.exists():
        raise FileNotFoundError(str(path))
    return torch.load(path, map_location=device)


def load_model(model_path: Path) -> LoadedModel:
    device = "cuda" if torch.cuda.is_available() else "cpu"
    ckpt = _load_checkpoint(model_path, device=device)

    classes = list(ckpt.get("classes", []))
    class_to_rgb = ckpt.get("class_to_rgb", {})
    if not classes or not class_to_rgb:
        raise ValueError("Checkpoint missing 'classes' or 'class_to_rgb'. Re-save from notebook.")

    index_to_rgb = {i: tuple(map(int, class_to_rgb[cls])) for i, cls in enumerate(classes)}

    cfg = ckpt.get("cfg", {}) or {}
    image_size = int(cfg.get("image_size", 384))

    model = _create_model(num_classes=len(classes))
    model.load_state_dict(ckpt["model"])
    model.to(device)
    model.eval()

    return LoadedModel(
        model=model,
        device=device,
        classes=classes,
        index_to_rgb=index_to_rgb,
        image_size=image_size,
    )


@torch.no_grad()
def predict_mask_index(lm: LoadedModel, img_pil: Image.Image, size: int | None = None) -> np.ndarray:
    s = int(size or lm.image_size)
    img = _resize_pil(img_pil.convert("RGB"), s)
    x = TF.to_tensor(img)
    x = TF.normalize(x, mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    x = x.unsqueeze(0).to(lm.device)
    out = lm.model(x)["out"].argmax(1)[0].detach().cpu().numpy().astype(np.int64)
    return out


def _get_class_index(classes: list[str], name: str) -> int:
    try:
        return classes.index(name)
    except ValueError as e:
        raise ValueError(f"Class '{name}' not found in checkpoint classes: {classes}") from e


def _compute_surface_severity(mask: np.ndarray, leaf_idx: int, disease_idxs: list[int]) -> float:
    leaf_pixels = int(np.sum(mask == leaf_idx))
    if leaf_pixels == 0:
        return 0.0
    infected_pixels = int(np.sum(np.isin(mask, disease_idxs)))
    return infected_pixels / leaf_pixels


def _compute_density_severity(mask: np.ndarray, leaf_idx: int, disease_idxs: list[int]) -> float:
    from scipy.ndimage import label

    infected = np.isin(mask, disease_idxs).astype(np.uint8)
    _, lesion_count = label(infected)

    leaf_pixels = int(np.sum(mask == leaf_idx)) 
    if leaf_pixels == 0:
        return 0.0

    return float(lesion_count) / (leaf_pixels / 1000.0)


def _compute_gravity_severity(
    mask: np.ndarray,
    leaf_idx: int,
    disease_weights: dict[int, float],
) -> float:
    leaf_pixels = int(np.sum(mask == leaf_idx))
    if leaf_pixels == 0:
        return 0.0

    gravity_score = 0.0
    for disease_idx, weight in disease_weights.items():
        gravity_score += float(weight) * float(np.sum(mask == disease_idx))

    return gravity_score / leaf_pixels


def _compute_dispersion_severity(mask: np.ndarray, leaf_idx: int, disease_idxs: list[int]) -> float:
    coords = np.column_stack(np.where(np.isin(mask, disease_idxs)))
    if coords.size == 0:
        return 0.0

    y_min, x_min = coords.min(axis=0)
    y_max, x_max = coords.max(axis=0)

    bbox_area = int((y_max - y_min + 1) * (x_max - x_min + 1))
    leaf_pixels = int(np.sum(mask == leaf_idx))
    if leaf_pixels == 0:
        return 0.0

    return bbox_area / leaf_pixels


def estimate_severity_from_mask(mask: np.ndarray, classes: list[str]) -> dict[str, Any]:
    leaf = _get_class_index(classes, "leaf")
    miner = _get_class_index(classes, "miner")
    rust = _get_class_index(classes, "rust")
    phoma = _get_class_index(classes, "phoma")

    disease_classes = [miner, rust, phoma]

    disease_weights = {
        miner: 0.6,
        rust: 0.8,
        phoma: 1.0,
    }

    severity_weights = {
        "surface": 0.4,
        "density": 0.2,
        "gravity": 0.3,
        "dispersion": 0.1,
    }

    s_surf = _compute_surface_severity(mask, leaf_idx=leaf, disease_idxs=disease_classes)
    s_dens = _compute_density_severity(mask, leaf_idx=leaf, disease_idxs=disease_classes)
    s_grav = _compute_gravity_severity(mask, leaf_idx=leaf, disease_weights=disease_weights)
    s_disp = _compute_dispersion_severity(mask, leaf_idx=leaf, disease_idxs=disease_classes)

    score = 100.0 * (
        severity_weights["surface"] * s_surf
        + severity_weights["density"] * s_dens
        + severity_weights["gravity"] * s_grav
        + severity_weights["dispersion"] * s_disp
    )

    score = float(min(score, 100.0))

    if score < 5:
        level = "Negligible"
    elif score < 20:
        level = "Low"
    elif score < 50:
        level = "Moderate"
    elif score < 75:
        level = "High"
    else:
        level = "Critical"

    return {
        "severity_score": score,
        "severity_level": level,
        "details": {
            "surface": float(s_surf),
            "density": float(s_dens),
            "gravity": float(s_grav),
            "dispersion": float(s_disp),
        },
    }


app = FastAPI(title="Coffee leaf segmentation")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
LM: LoadedModel | None = None


@app.on_event("startup")
def _startup() -> None:
    global LM
    model_path = Path(os.getenv("MODEL_PATH", str(DEFAULT_MODEL_PATH))).expanduser().resolve()
    try:
        LM = load_model(model_path)
    except Exception as e:
        raise RuntimeError(f"Failed to load model from {model_path}: {e}") from e


@app.get("/health")
def health():
    ok = LM is not None
    return {
        "ok": ok,
        "device": None if LM is None else LM.device,
        "num_classes": None if LM is None else len(LM.classes),
        "classes": None if LM is None else LM.classes,
    }

 
@app.post("/predict")
async def predict(
    file: UploadFile = File(...),
    size: int | None = None,
):
    if LM is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    content = await file.read()
    try:
        img = Image.open(io.BytesIO(content))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file")

    mask_idx = predict_mask_index(LM, img, size=size)
    mask_rgb = _mask_index_to_rgb(mask_idx, LM.index_to_rgb)
    out_img = Image.fromarray(mask_rgb, mode="RGB")

    buf = io.BytesIO()
    out_img.save(buf, format="PNG")
    return Response(content=buf.getvalue(), media_type="image/png")


@app.get("/classes")
def classes():
    if LM is None:
        raise HTTPException(status_code=503, detail="Model not loaded")
    return JSONResponse({"classes": LM.classes, "index_to_rgb": {str(k): v for k, v in LM.index_to_rgb.items()}})


@app.post("/severity")
async def severity(file: UploadFile = File(...), size: int | None = None):
    if LM is None:
        raise HTTPException(status_code=503, detail="Model not loaded")

    content = await file.read()
    try:
        img = Image.open(io.BytesIO(content))
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid image file")

    mask_idx = predict_mask_index(LM, img, size=size)
    return JSONResponse(estimate_severity_from_mask(mask_idx, classes=LM.classes))

