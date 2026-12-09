"""FabricVision AI — YOLOv8n inference service (FastAPI).

Run:  uvicorn main:app --host 0.0.0.0 --port 8000
"""
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from model_loader import get_model, load_models, loaded_model_ids
from predictor import decode_image, predict

MAX_UPLOAD_MB = float(os.getenv("MAX_UPLOAD_MB", "10"))
API_KEY = os.getenv("INFERENCE_API_KEY", "").strip()
ALLOWED_ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "").split(",") if o.strip()]
VALID_MODELS = {"baseline", "pso"}


@asynccontextmanager
async def lifespan(_: FastAPI):
    load_models()  # once at startup, never per request
    yield


app = FastAPI(title="FabricVision AI Inference", version="1.0.0", lifespan=lifespan)

if ALLOWED_ORIGINS:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=ALLOWED_ORIGINS,
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type", "X-API-Key"],
    )


def _check_key(x_api_key: str | None) -> None:
    if API_KEY and x_api_key != API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API key.")


def _is_jpeg_or_png(data: bytes) -> bool:
    return data[:3] == b"\xff\xd8\xff" or data[:8] == b"\x89PNG\r\n\x1a\n"


@app.get("/health")
def health(x_api_key: str | None = Header(default=None)):
    _check_key(x_api_key)
    loaded = loaded_model_ids()
    return {"status": "ok" if loaded else "no_models", "models_loaded": loaded}


@app.post("/predict")
async def predict_endpoint(
    file: UploadFile = File(...),
    model: str = Form(...),
    conf: float = Form(0.25),
    iou: float = Form(0.45),
    x_api_key: str | None = Header(default=None),
):
    _check_key(x_api_key)
    if model not in VALID_MODELS:
        raise HTTPException(status_code=400, detail="Model must be 'baseline' or 'pso'.")
    if not (0.10 <= conf <= 0.90) or not (0.10 <= iou <= 0.90):
        raise HTTPException(status_code=400, detail="Thresholds must be between 0.10 and 0.90.")

    yolo = get_model(model)
    if yolo is None:
        raise HTTPException(status_code=503, detail=f"Model '{model}' is not loaded.")

    data = await file.read()  # held in memory only; nothing written to disk
    if len(data) == 0:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")
    if len(data) > MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(status_code=413, detail=f"Image exceeds the {MAX_UPLOAD_MB:g} MB limit.")
    if not _is_jpeg_or_png(data):
        raise HTTPException(status_code=415, detail="Only JPG and PNG images are supported.")

    image = decode_image(data)
    if image is None:
        raise HTTPException(status_code=400, detail="The image could not be decoded.")

    try:
        result = predict(yolo, image, conf, iou)
    except Exception:  # never leak stack traces to clients
        raise HTTPException(status_code=500, detail="Inference failed.")

    return {"model": model, **result}
