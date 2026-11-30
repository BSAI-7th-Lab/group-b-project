import type { ModelId } from "./fabric-data";

export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface Detection {
  index: number;
  class_id: number;
  class_name: string;
  confidence: number;
  /** Pixel coordinates in the original uploaded image. */
  bbox: BoundingBox;
}

export interface DetectionResult {
  model: ModelId;
  model_name: string;
  detection_count: number;
  classes: string[];
  detections: Detection[];
  image: { width: number; height: number };
  inference_time_ms: number | null;
  annotated_image: string | null;
  settings: { conf: number; iou: number };
}

export type CompareEntry = { ok: true; result: DetectionResult } | { ok: false; error: string };

export interface CompareResponse {
  settings: { conf: number; iou: number };
  results: Record<ModelId, CompareEntry>;
}

export type InferenceState = "online" | "offline" | "not_configured";

export interface HealthResponse {
  server: "ok";
  inference: InferenceState;
  models_loaded: string[];
  max_upload_mb: number;
}

export const SERVICE_UNAVAILABLE_MESSAGE =
  "The AI inference service is currently unavailable. Please check the backend connection.";
