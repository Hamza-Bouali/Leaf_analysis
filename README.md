# Coffee Leaf Disease Analysis Platform

## Présentation du projet et de la problématique

Ce projet propose une plateforme complète pour la détection, la classification et l’analyse de la sévérité des maladies des feuilles de caféier à partir d’images. L’objectif est d’aider les agriculteurs et chercheurs à diagnostiquer rapidement les maladies foliaires (miner, rouille, phoma) et à quantifier leur impact, pour une meilleure gestion phytosanitaire.

## Méthodologie et pipeline

Le pipeline s’appuie sur deux modèles IA complémentaires, chacun exposé via une API FastAPI indépendante :

1. **Classification binaire multi-modèle (API Python, TensorFlow)**
   - Trois modèles binaires (miner, rust, phoma) sont entraînés à partir d’images annotées (voir notebooks).
   - Pour chaque image, chaque modèle prédit la probabilité de présence de la maladie correspondante.
   - La classe finale est celle avec la probabilité la plus élevée, ou « healthy » si aucune maladie n’est détectée (seuil configurable).
   - Voir : `leaf_classification_API/app.py`, modèles dans `leaf_classification_API/models/`.

2. **Segmentation multi-classe et calcul de sévérité (API Python, PyTorch)**
   - Un modèle DeepLabV3+ (ResNet50 backbone) segmente chaque pixel en : fond, feuille, miner, rust, phoma.
   - Le masque de sortie est colorisé selon `mask_colors.csv`.
   - Un calcul de sévérité combine : surface infectée, densité des lésions, gravité (pondération par maladie), dispersion spatiale.
   - Voir : `Leaf_Segementation_API/main.py`, modèle dans `Leaf_Segementation_API/artifacts/`.

3. **Notebooks de préparation et d’entraînement**
   - `Notebooks/coffee-leaf-diseases.ipynb` : préparation des datasets, entraînement des classifieurs binaires.
   - `Notebooks/segmentation (1).ipynb` : préparation des masques, entraînement et évaluation du modèle de segmentation.

## Interface web (Next.js)

L’interface (dossier `dashboard_UI/`) permet :
- Upload d’image (drag & drop, aperçu, zoom)
- Lancement de l’analyse (envoi simultané aux deux APIs)
- Affichage :
  - Classe prédite et score de confiance
  - Masque de segmentation colorisé avec légende
  - Analyse de la sévérité (score, niveau, détails)
- Visualisations interactives (radar, barres, anneaux)
- Export des résultats (image, masque, rapport JSON)
- Thème clair/sombre, responsive

## Instructions d’exécution

### Prérequis
- Node.js ≥ 18 (pour l’interface)
- Python 3.8+ (pour les APIs)
- Installer les dépendances dans chaque dossier concerné

### 1. Lancer l’interface web
```bash
cd dashboard_UI
npm install
npm run dev
# Accéder à http://localhost:3000
```

### 2. Lancer l’API Classification
```bash
cd leaf_classification_API
# Installer TensorFlow, FastAPI, Pillow, etc.
pip install tensorflow fastapi pillow uvicorn
python app.py
# L’API écoute par défaut sur http://127.0.0.1:8000
```

### 3. Lancer l’API Segmentation
```bash
cd Leaf_Segementation_API
pip install -r requirements.txt
python main.py
# L’API écoute par défaut sur http://127.0.0.1:8000
```

### 4. Utilisation
- Ouvrir l’interface web
- Uploader une image de feuille de caféier
- Cliquer sur « Analyser »
- Explorer les résultats et exporter si besoin

## Structure du projet

- `dashboard_UI/` : Interface web Next.js (voir aussi sous-dossier `coffee-leaf-analysis-dashboard/`)
- `leaf_classification_API/` : API de classification binaire (TensorFlow)
- `Leaf_Segementation_API/` : API de segmentation et sévérité (PyTorch)
- `Notebooks/` : Scripts d’entraînement et d’analyse exploratoire

## Références et exemples

- Exemples d’API :
  - Classification : `/predict` (POST, image) → `{ "class": "rust", "probability": 87.5 }`
  - Segmentation : `/predict` (POST, image) → image PNG masquée
  - Sévérité : `/severity` (POST, image) → `{ "severity_score": 12.3, "severity_level": "Low", ... }`
- Voir les notebooks pour la préparation des données et l’entraînement.

## Equipe

Hamza Bouali
Reda Elkate
Mouad elghalmi
Mouad en-nassiry
Kamal Saalaoui# Leaf_analysis
