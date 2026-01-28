from __future__ import annotations

import io
import os
from pathlib import Path

os.environ.setdefault("TF_USE_LEGACY_KERAS", "1")

import numpy as np
import tensorflow as tf
from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image

APP_ROOT = Path(__file__).resolve().parent
MODELS_DIR = APP_ROOT / "models"
INPUT_SIZE = (1024, 1024)
HEALTHY_THRESHOLD = float(os.getenv("HEALTHY_THRESHOLD", "0.1"))
MODEL_PATHS = {
    "miner": MODELS_DIR / "binminer.h5",
    "rust": MODELS_DIR / "binrust.h5",
    "phoma": MODELS_DIR / "binphoma.h5",
}

app = FastAPI(title="Coffee Leaf Disease Classifier")
MODELS: dict[str, tf.keras.Model] = {}


def _load_models() -> None:
    missing = [name for name, path in MODEL_PATHS.items() if not path.exists()]
    if missing:
        missing_text = ", ".join(missing)
        raise RuntimeError(f"Missing model files: {missing_text}")
    for name, path in MODEL_PATHS.items():
        MODELS[name] = tf.keras.models.load_model(path, compile=False)


def _prepare_image(image_bytes: bytes) -> np.ndarray:
    try:
        image = Image.open(io.BytesIO(image_bytes))
    except Exception as exc:
        raise HTTPException(status_code=400, detail="Invalid image file.") from exc
    image = image.convert("RGB")
    image = image.resize(INPUT_SIZE, resample=Image.BILINEAR)
    array = np.asarray(image, dtype=np.float32)
    return np.expand_dims(array, axis=0)


def _sigmoid_prob(logits: tf.Tensor) -> float:
    prob = tf.math.sigmoid(logits)
    return float(prob.numpy().ravel()[0])


def _predict_scores(image_batch: np.ndarray) -> dict[str, float]:
    scores: dict[str, float] = {}
    for name, model in MODELS.items():
        logits = model(image_batch, training=False)
        scores[name] = _sigmoid_prob(logits)
    return scores


def _to_percent(value: float) -> float:
    return round(value * 100.0, 2)


@app.on_event("startup")
def startup_event() -> None:
    _load_models()


@app.get("/health")
def health() -> dict[str, str]:
    if not MODELS:
        raise HTTPException(status_code=500, detail="Models are not loaded.")
    return {"status": "ok"}


@app.post("/predict")
async def predict(file: UploadFile = File(...)) -> dict[str, float | str]:
    if not MODELS:
        raise HTTPException(status_code=500, detail="Models are not loaded.")
    if file.content_type and not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Upload must be an image.")
    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Empty upload.")
    image_batch = _prepare_image(image_bytes)
    scores = _predict_scores(image_batch)
    predicted_label = max(scores, key=scores.get)
    max_prob = scores[predicted_label]
    if max_prob < HEALTHY_THRESHOLD:
        predicted_label = "healthy"
        probability = _to_percent(1.0 - max_prob)
    else:
        probability = _to_percent(max_prob)
    return {
        "class": predicted_label,
        "probability": probability,
    }
