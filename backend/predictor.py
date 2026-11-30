"""Run YOLOv8 inference and return detections in original-image pixel coordinates."""
import time

import cv2
import numpy as np
from ultralytics import YOLO


def decode_image(data: bytes) -> np.ndarray | None:
    arr = np.frombuffer(data, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    return img


def predict(model: YOLO, image: np.ndarray, conf: float, iou: float) -> dict:
    height, width = image.shape[:2]
    start = time.perf_counter()
    results = model.predict(image, conf=conf, iou=iou, verbose=False)
    elapsed_ms = (time.perf_counter() - start) * 1000.0

    detections = []
    result = results[0]
    names = result.names
    if result.boxes is not None:
        for box in result.boxes:
            x1, y1, x2, y2 = (float(v) for v in box.xyxy[0].tolist())
            class_id = int(box.cls[0].item())
            detections.append(
                {
                    "class_id": class_id,
                    "class_name": str(names.get(class_id, class_id)),
                    "confidence": round(float(box.conf[0].item()), 4),
                    "bbox": [round(x1, 1), round(y1, 1), round(x2, 1), round(y2, 1)],
                }
            )

    return {
        "image": {"width": width, "height": height},
        "detections": detections,
        "inference_time_ms": round(elapsed_ms, 2),
    }
