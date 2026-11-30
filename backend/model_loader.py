"""Load the YOLOv8n checkpoints once at service startup."""
import os
from pathlib import Path

from ultralytics import YOLO

BASE_DIR = Path(__file__).resolve().parent

MODEL_PATHS = {
    "baseline": os.getenv("BASELINE_MODEL_PATH", str(BASE_DIR / "Deployment_Models" / "baseline_best.pt")),
    "pso": os.getenv("PSO_MODEL_PATH", str(BASE_DIR / "Deployment_Models" / "pso_optimized_best.pt")),
}

_models: dict[str, YOLO] = {}


def load_models() -> dict[str, YOLO]:
    """Load every configured checkpoint. Missing files are reported, not faked."""
    for model_id, path in MODEL_PATHS.items():
        if not Path(path).is_file():
            print(f"[model_loader] checkpoint for '{model_id}' not found — skipping")
            continue
        _models[model_id] = YOLO(path)
        print(f"[model_loader] loaded '{model_id}'")
    return _models


def get_model(model_id: str) -> YOLO | None:
    return _models.get(model_id)


def loaded_model_ids() -> list[str]:
    return sorted(_models.keys())
