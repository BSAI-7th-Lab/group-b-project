/**
 * Server-side helpers for the /api routes that forward requests to the Python
 * YOLOv8 inference service. Configuration is passed in by each handler, which
 * reads process.env inside its own body.
 */
import { z } from "zod";
import { DEFAULT_CONF, DEFAULT_IOU, DEFAULT_MAX_UPLOAD_MB, MODELS, type ModelId } from "./fabric-data";
import {
  detectImageType,
  hasAllowedExtension,
  isModelId,
  isWithinSizeLimit,
  parseThreshold,
  sanitizeFilename,
  type ImageMime,
} from "./validation";
import { SERVICE_UNAVAILABLE_MESSAGE, type DetectionResult } from "./detection-types";

export interface InferenceConfig {
  baseUrl: string | null;
  apiKey: string | null;
  maxUploadMb: number;
  allowedOrigins: string[];
}

export function readInferenceConfig(env: Record<string, string | undefined>): InferenceConfig {
  const raw = env["INFERENCE_API_URL"]?.trim();
  const mb = Number(env["MAX_UPLOAD_MB"]);
  return {
    baseUrl: raw ? raw.replace(/\/+$/, "") : null,
    apiKey: env["INFERENCE_API_KEY"]?.trim() || null,
    maxUploadMb: Number.isFinite(mb) && mb > 0 && mb <= 25 ? mb : DEFAULT_MAX_UPLOAD_MB,
    allowedOrigins: (env["ALLOWED_ORIGINS"] ?? "")
      .split(",")
      .map((s) => s.trim().replace(/\/+$/, ""))
      .filter(Boolean),
  };
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Same-origin requests and configured origins are allowed; others are refused. */
export function corsHeaders(request: Request, cfg: InferenceConfig): Record<string, string> | null {
  const origin = request.headers.get("origin");
  if (!origin) return {};
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return null;
  }
  const hosts = [
    request.headers.get("host"),
    request.headers.get("x-forwarded-host"),
    new URL(request.url).host,
  ].filter(Boolean);
  if (hosts.includes(originHost)) return {};
  if (cfg.allowedOrigins.includes(origin.replace(/\/+$/, ""))) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      Vary: "Origin",
    };
  }
  return null;
}

export function json(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

export function errorResponse(err: unknown, headers: Record<string, string> = {}): Response {
  if (err instanceof ApiError) return json({ error: err.message }, err.status, headers);
  console.error("[api] unexpected error", err);
  return json({ error: "An unexpected server error occurred." }, 500, headers);
}

export interface ParsedUpload {
  bytes: Uint8Array;
  mime: ImageMime;
  filename: string;
  model: ModelId | null;
  conf: number;
  iou: number;
}

export async function parseUpload(
  request: Request,
  cfg: InferenceConfig,
  requireModel: boolean,
): Promise<ParsedUpload> {
  const declared = Number(request.headers.get("content-length") ?? "0");
  if (declared > (cfg.maxUploadMb + 1) * 1024 * 1024) {
    throw new ApiError(413, `Image exceeds the ${cfg.maxUploadMb} MB upload limit.`);
  }
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    throw new ApiError(400, "Expected a multipart/form-data request with an image file.");
  }
  const file = form.get("image");
  if (!file || typeof file === "string") {
    throw new ApiError(400, "No image file was provided (field name: image).");
  }
  if (!hasAllowedExtension(file.name)) {
    throw new ApiError(415, "Only JPG, JPEG and PNG images are supported.");
  }
  if (!isWithinSizeLimit(file.size, cfg.maxUploadMb)) {
    throw new ApiError(
      file.size === 0 ? 400 : 413,
      file.size === 0 ? "The uploaded file is empty." : `Image exceeds the ${cfg.maxUploadMb} MB upload limit.`,
    );
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = detectImageType(bytes);
  if (!mime) {
    throw new ApiError(415, "The file content is not a valid JPG or PNG image.");
  }

  let model: ModelId | null = null;
  if (requireModel) {
    const m = form.get("model");
    if (!isModelId(m)) throw new ApiError(400, "Model must be either 'baseline' or 'pso'.");
    model = m;
  }

  const confRaw = form.get("conf");
  const iouRaw = form.get("iou");
  const conf = confRaw === null ? DEFAULT_CONF : parseThreshold(confRaw);
  const iou = iouRaw === null ? DEFAULT_IOU : parseThreshold(iouRaw);
  if (conf === null) throw new ApiError(400, "Confidence threshold must be between 0.10 and 0.90.");
  if (iou === null) throw new ApiError(400, "IoU threshold must be between 0.10 and 0.90.");

  return { bytes, mime, filename: sanitizeFilename(file.name), model, conf, iou };
}

const PyDetection = z.object({
  class_id: z.number().int(),
  class_name: z.string().optional(),
  confidence: z.number().min(0).max(1),
  bbox: z.array(z.number()).length(4),
});

const PyResult = z.object({
  image: z.object({ width: z.number().positive(), height: z.number().positive() }),
  detections: z.array(PyDetection),
  inference_time_ms: z.number().nullable().optional(),
  annotated_image: z.string().nullable().optional(),
});

function authHeaders(cfg: InferenceConfig): Record<string, string> {
  return cfg.apiKey ? { "X-API-Key": cfg.apiKey } : {};
}

export async function runPrediction(
  cfg: InferenceConfig,
  upload: ParsedUpload,
  model: ModelId,
): Promise<DetectionResult> {
  if (!cfg.baseUrl) throw new ApiError(503, SERVICE_UNAVAILABLE_MESSAGE);

  const body = new FormData();
  body.append("file", new Blob([upload.bytes], { type: upload.mime }), upload.filename);
  body.append("model", model);
  body.append("conf", String(upload.conf));
  body.append("iou", String(upload.iou));

  let res: Response;
  try {
    res = await fetch(`${cfg.baseUrl}/predict`, {
      method: "POST",
      body,
      headers: authHeaders(cfg),
      signal: AbortSignal.timeout(90_000),
    });
  } catch {
    throw new ApiError(503, SERVICE_UNAVAILABLE_MESSAGE);
  }

  if (!res.ok) {
    if (res.status >= 500 || res.status === 404) throw new ApiError(503, SERVICE_UNAVAILABLE_MESSAGE);
    let detail = "The inference service rejected the request.";
    try {
      const j = (await res.json()) as { detail?: unknown };
      if (typeof j.detail === "string" && j.detail.length < 200) detail = j.detail;
    } catch {
      /* ignore */
    }
    throw new ApiError(400, detail);
  }

  let parsed: z.infer<typeof PyResult>;
  try {
    parsed = PyResult.parse(await res.json());
  } catch {
    throw new ApiError(502, "The inference service returned an unexpected response format.");
  }

  const detections = parsed.detections.map((d, i) => ({
    index: i + 1,
    class_id: d.class_id,
    class_name: d.class_name ?? `class_${d.class_id}`,
    confidence: d.confidence,
    bbox: { x1: d.bbox[0], y1: d.bbox[1], x2: d.bbox[2], y2: d.bbox[3] },
  }));

  return {
    model,
    model_name: MODELS[model].name,
    detection_count: detections.length,
    classes: Array.from(new Set(detections.map((d) => d.class_name))),
    detections,
    image: parsed.image,
    inference_time_ms: parsed.inference_time_ms ?? null,
    annotated_image: parsed.annotated_image ?? null,
    settings: { conf: upload.conf, iou: upload.iou },
  };
}

export async function checkInferenceHealth(
  cfg: InferenceConfig,
): Promise<{ state: "online" | "offline" | "not_configured"; models: string[] }> {
  if (!cfg.baseUrl) return { state: "not_configured", models: [] };
  try {
    const res = await fetch(`${cfg.baseUrl}/health`, {
      headers: authHeaders(cfg),
      signal: AbortSignal.timeout(5_000),
    });
    if (!res.ok) return { state: "offline", models: [] };
    const j = (await res.json()) as { models_loaded?: unknown };
    const models = Array.isArray(j.models_loaded)
      ? j.models_loaded.filter((m): m is string => typeof m === "string")
      : [];
    return { state: "online", models };
  } catch {
    return { state: "offline", models: [] };
  }
}
