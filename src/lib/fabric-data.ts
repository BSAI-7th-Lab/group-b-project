/** Verified experimental data for FabricVision AI. Do not edit values without new experiment results. */

export type ModelId = "baseline" | "pso";

export const MODEL_IDS: readonly ModelId[] = ["baseline", "pso"] as const;

export interface ModelMetrics {
  precision: number;
  recall: number;
  map50: number;
  map5095: number;
}

export interface ModelInfo {
  id: ModelId;
  name: string;
  shortName: string;
  description: string;
  epochs: number;
  optimizer: string;
  checkpoint: string;
  metrics: ModelMetrics;
}

export const MODELS: Record<ModelId, ModelInfo> = {
  baseline: {
    id: "baseline",
    name: "Baseline YOLOv8n",
    shortName: "Baseline",
    description: "Original trained detection model",
    epochs: 50,
    optimizer: "AdamW",
    checkpoint: "baseline_best.pt",
    metrics: { precision: 83.52, recall: 84.43, map50: 90.09, map5095: 51.02 },
  },
  pso: {
    id: "pso",
    name: "PSO-Optimized YOLOv8n",
    shortName: "PSO-Optimized",
    description: "Hyperparameters selected using PSO",
    epochs: 50,
    optimizer: "AdamW",
    checkpoint: "pso_optimized_best.pt",
    metrics: { precision: 80.72, recall: 82.35, map50: 90.35, map5095: 49.83 },
  },
};

export const METRIC_LABELS: { key: keyof ModelMetrics; label: string }[] = [
  { key: "precision", label: "Precision" },
  { key: "recall", label: "Recall" },
  { key: "map50", label: "mAP@50" },
  { key: "map5095", label: "mAP@50–95" },
];

export const EVALUATION_CONTEXT = {
  testImages: 105,
  annotatedInstances: 127,
};

export const DATASET = {
  name: "BDFD9",
  fullName: "Bangladesh Centric Fabric Defect Dataset",
  total: 1088,
  train: 775,
  val: 208,
  test: 105,
  categories: 9,
  polygonConversions: 149,
};

/** Exact model class labels, including original spelling. */
export const DEFECT_CLASSES = [
  { id: 0, name: "DropStitch", code: "DS" },
  { id: 1, name: "Hole", code: "HO" },
  { id: 2, name: "Horizontal Mark", code: "HM" },
  { id: 3, name: "Knot", code: "KN" },
  { id: 4, name: "Oil Spot", code: "OS" },
  { id: 5, name: "Setup", code: "SU" },
  { id: 6, name: "Slub", code: "SL" },
  { id: 7, name: "Vertical LineMark", code: "VL" },
  { id: 8, name: "Yurn Dust", code: "YD" },
] as const;

/** CSS variable holding the colour for a class id (falls back to the last colour). */
export function defectColorVar(classId: number): string {
  const idx = Number.isInteger(classId) && classId >= 0 && classId <= 8 ? classId : 8;
  return `var(--defect-${idx})`;
}

export const PSO_CONFIG = [
  { label: "Algorithm", value: "Particle Swarm Optimization" },
  { label: "Particles", value: "5" },
  { label: "Iterations", value: "5" },
  { label: "Maximum evaluations", value: "25" },
  { label: "Unique evaluations", value: "23" },
  { label: "Epochs per evaluation", value: "10" },
  { label: "Fitness function", value: "Validation mAP@50–95" },
  { label: "Inertia weight (w)", value: "0.6" },
  { label: "Cognitive coefficient (c₁)", value: "1.5" },
  { label: "Social coefficient (c₂)", value: "1.5" },
  { label: "Random seed", value: "42" },
];

export const PSO_HYPERPARAMS = [
  { label: "Learning Rate", baseline: "0.001", pso: "0.0005596443" },
  { label: "Momentum", baseline: "0.9", pso: "0.8602855" },
  { label: "Weight Decay", baseline: "0.0005", pso: "0.0028154436" },
];

/** Approximate best validation fitness (mAP@50–95, %) per PSO iteration. */
export const PSO_CONVERGENCE = [40.81, 40.81, 42.74, 42.74, 42.74];
export const PSO_BEST_ITERATION = 3;

export const DEFAULT_CONF = 0.25;
export const DEFAULT_IOU = 0.45;
export const THRESHOLD_MIN = 0.1;
export const THRESHOLD_MAX = 0.9;
export const DEFAULT_MAX_UPLOAD_MB = 10;

export const APP_NAME = "FabricVision AI";
export const APP_VERSION = "v1.0.0";

/**
 * Real dataset sample images per class id, added when provided.
 * Example: { 1: ["https://.../hole_01.jpg"] }. Leave empty until genuine samples exist.
 */
export const DATASET_SAMPLES: Partial<Record<number, string[]>> = {};
