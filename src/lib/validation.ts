import {
  DEFAULT_MAX_UPLOAD_MB,
  MODEL_IDS,
  THRESHOLD_MAX,
  THRESHOLD_MIN,
  type ModelId,
} from "./fabric-data";

export type ImageMime = "image/jpeg" | "image/png";

/** Identify an image by its magic bytes, not its filename. */
export function detectImageType(bytes: Uint8Array): ImageMime | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= 8 && png.every((b, i) => bytes[i] === b)) return "image/png";
  return null;
}

export function hasAllowedExtension(filename: string): boolean {
  return /\.(jpe?g|png)$/i.test(filename.trim());
}

export function maxUploadBytes(mb: number = DEFAULT_MAX_UPLOAD_MB): number {
  return Math.round(mb * 1024 * 1024);
}

export function isWithinSizeLimit(size: number, mb: number = DEFAULT_MAX_UPLOAD_MB): boolean {
  return size > 0 && size <= maxUploadBytes(mb);
}

export function isModelId(value: unknown): value is ModelId {
  return typeof value === "string" && (MODEL_IDS as readonly string[]).includes(value);
}

/** Parse a threshold; returns null when it is not a number within 0.10–0.90. */
export function parseThreshold(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  if (n < THRESHOLD_MIN - 1e-9 || n > THRESHOLD_MAX + 1e-9) return null;
  return Math.round(n * 100) / 100;
}

/** Strip path segments and unsafe characters from an uploaded filename. */
export function sanitizeFilename(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "upload";
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_").replace(/^\.+/, "").slice(0, 100);
  return cleaned || "upload";
}

/** Mean confidence of the detections actually returned; null when there are none. */
export function averageConfidence(detections: { confidence: number }[]): number | null {
  if (detections.length === 0) return null;
  return detections.reduce((s, d) => s + d.confidence, 0) / detections.length;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
