/** Browser-side API service layer for FabricVision AI. */
import type { ModelId } from "./fabric-data";
import {
  SERVICE_UNAVAILABLE_MESSAGE,
  type CompareResponse,
  type DetectionResult,
  type HealthResponse,
} from "./detection-types";
import {
  detectImageType,
  formatBytes,
  hasAllowedExtension,
  isWithinSizeLimit,
} from "./validation";
import { DEFAULT_MAX_UPLOAD_MB } from "./fabric-data";

export class ApiRequestError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, init);
  } catch {
    throw new ApiRequestError(SERVICE_UNAVAILABLE_MESSAGE, 0);
  }
  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    /* non-JSON */
  }
  if (!res.ok) {
    const msg =
      body && typeof body === "object" && "error" in body && typeof body.error === "string"
        ? body.error
        : res.status >= 500
          ? SERVICE_UNAVAILABLE_MESSAGE
          : "The request could not be completed.";
    throw new ApiRequestError(msg, res.status);
  }
  return body as T;
}

export function getHealth(): Promise<HealthResponse> {
  return request<HealthResponse>("/api/health");
}

export function detectDefects(
  file: File,
  model: ModelId,
  conf: number,
  iou: number,
): Promise<DetectionResult> {
  const fd = new FormData();
  fd.append("image", file);
  fd.append("model", model);
  fd.append("conf", conf.toFixed(2));
  fd.append("iou", iou.toFixed(2));
  return request<DetectionResult>("/api/detect", { method: "POST", body: fd });
}

export function compareModels(file: File, conf: number, iou: number): Promise<CompareResponse> {
  const fd = new FormData();
  fd.append("image", file);
  fd.append("conf", conf.toFixed(2));
  fd.append("iou", iou.toFixed(2));
  return request<CompareResponse>("/api/compare", { method: "POST", body: fd });
}

/** Client-side upload validation (type, real content and size). Returns an error message or null. */
export async function validateImageFile(
  file: File,
  maxMb: number = DEFAULT_MAX_UPLOAD_MB,
): Promise<string | null> {
  if (!hasAllowedExtension(file.name)) return "Only JPG, JPEG and PNG images are supported.";
  if (file.size === 0) return "The selected file is empty.";
  if (!isWithinSizeLimit(file.size, maxMb)) {
    return `This image is ${formatBytes(file.size)}. The maximum upload size is ${maxMb} MB.`;
  }
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  if (!detectImageType(head)) return "The file content is not a valid JPG or PNG image.";
  return null;
}
