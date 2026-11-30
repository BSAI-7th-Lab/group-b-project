import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, GitCompareArrows, Info, Loader2, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ResultViewer } from "@/components/fv/annotated-image";
import { AnalyzingState, ErrorNotice } from "@/components/fv/feedback";
import { PageHeader } from "@/components/fv/page-header";
import { SectionCard } from "@/components/fv/section-card";
import { useHealth } from "@/components/fv/service-status";
import { ThresholdControls } from "@/components/fv/threshold-controls";
import { UploadDropzone, useSelectedImage, type SelectedImage } from "@/components/fv/upload-dropzone";
import { compareModels } from "@/lib/api";
import type { CompareEntry } from "@/lib/detection-types";
import {
  DEFAULT_CONF,
  DEFAULT_IOU,
  DEFAULT_MAX_UPLOAD_MB,
  METRIC_LABELS,
  MODELS,
  MODEL_IDS,
  defectColorVar,
  type ModelId,
} from "@/lib/fabric-data";
import { averageConfidence } from "@/lib/validation";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Model Comparison — FabricVision AI" },
      {
        name: "description",
        content: "Run the baseline and PSO-optimized YOLOv8n models on the same fabric image side by side.",
      },
      { property: "og:title", content: "AI Model Comparison — FabricVision AI" },
      {
        property: "og:description",
        content: "Evaluate baseline and PSO-optimized detection results on the same fabric image.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComparePage,
});

function ModelPanel({ id, entry, image }: { id: ModelId; entry: CompareEntry; image: SelectedImage }) {
  const m = MODELS[id];
  return (
    <SectionCard
      title={
        <span className="flex items-center gap-2">
          <span className={id === "baseline" ? "size-2.5 rounded-full bg-model-baseline" : "size-2.5 rounded-full bg-model-pso"} aria-hidden />
          {m.name}
        </span>
      }
    >
      {!entry.ok ? (
        <ErrorNotice title="This model did not return a result" message={entry.error} />
      ) : (
        <div className="space-y-5">
          <ResultViewer
            compact
            src={image.url}
            width={entry.result.image.width}
            height={entry.result.image.height}
            detections={entry.result.detections}
            title={`${m.name} — ${image.file.name}`}
            downloadName={`fabricvision_${id}_${image.file.name.replace(/\.[^.]+$/, "")}.png`}
          />
          <dl className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-background/60 p-3">
              <dt className="text-xs text-muted-foreground">Detected defects</dt>
              <dd className="font-display text-xl font-bold text-foreground">{entry.result.detection_count}</dd>
            </div>
            <div className="rounded-lg bg-background/60 p-3">
              <dt className="text-xs text-muted-foreground">Inference time</dt>
              <dd className="font-display text-xl font-bold text-foreground">
                {entry.result.inference_time_ms !== null ? `${entry.result.inference_time_ms.toFixed(1)} ms` : "—"}
              </dd>
            </div>
          </dl>
          {entry.result.detection_count === 0 ? (
            <div className="flex items-center gap-3 rounded-xl border border-border bg-sage-soft/50 p-4">
              <CheckCircle2 className="size-5 text-success" aria-hidden />
              <p className="text-sm font-medium text-foreground">
                No defects detected at the current confidence threshold.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-border rounded-xl border border-border bg-card">
              {entry.result.detections.map((d) => (
                <li key={d.index} className="flex items-center justify-between px-4 py-2.5 text-sm">
                  <span className="flex items-center gap-2 font-medium text-foreground">
                    <span className="font-mono text-xs text-muted-foreground">{d.index}</span>
                    <span className="size-2.5 rounded-sm" style={{ backgroundColor: defectColorVar(d.class_id) }} aria-hidden />
                    {d.class_name}
                  </span>
                  <span className="font-mono text-muted-foreground">{(d.confidence * 100).toFixed(1)}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </SectionCard>
  );
}

function ComparePage() {
  const { image, set: setImage } = useSelectedImage();
  const [conf, setConf] = useState(DEFAULT_CONF);
  const [iou, setIou] = useState(DEFAULT_IOU);
  const health = useHealth();
  const maxMb = health.data?.max_upload_mb ?? DEFAULT_MAX_UPLOAD_MB;

  const mutation = useMutation({
    mutationFn: (v: { file: File; conf: number; iou: number }) => compareModels(v.file, v.conf, v.iou),
    onError: (err: Error) => toast.error("Comparison failed", { description: err.message }),
  });
  const busy = mutation.isPending;
  const data = mutation.data;

  function run() {
    if (!image) return toast.error("Please upload a fabric image first.");
    mutation.mutate({ file: image.file, conf, iou });
  }

  return (
    <>
      <PageHeader
        eyebrow="Comparison"
        title="AI Model Comparison"
        description="Evaluate baseline and PSO-optimized detection results on the same fabric image."
      />

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <SectionCard title="Image Input" description="The same image is sent to both checkpoints.">
          <UploadDropzone
            image={image}
            onSelect={(f) => {
              mutation.reset();
              setImage(f);
            }}
            disabled={busy}
            maxMb={maxMb}
            compact
          />
        </SectionCard>
        <div className="flex flex-col gap-6">
          <SectionCard title="Shared Inference Settings" description="Both models use identical thresholds.">
            <ThresholdControls conf={conf} iou={iou} onConf={setConf} onIou={setIou} disabled={busy} />
          </SectionCard>
          <Button size="xl" onClick={run} disabled={busy} aria-busy={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <GitCompareArrows />}
            {busy ? "Analyzing fabric image..." : "Compare Both Models"}
          </Button>
        </div>
      </div>

      <div className="mt-8 space-y-6" aria-live="polite">
        {busy && <AnalyzingState label="Analyzing fabric image with both models..." />}
        {mutation.isError && !busy && (
          <ErrorNotice title="Comparison could not be completed" message={mutation.error.message} />
        )}

        {data && image && !busy && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="eyebrow">Results</div>
                <h2 className="mt-1 text-xl font-bold text-foreground">Side-by-Side Comparison</h2>
                <p className="text-sm text-muted-foreground">
                  Confidence ≥ {data.settings.conf.toFixed(2)} · IoU {data.settings.iou.toFixed(2)}
                </p>
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  mutation.reset();
                  setImage(null);
                }}
              >
                <RotateCcw /> New Comparison
              </Button>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              {MODEL_IDS.map((id) => (
                <ModelPanel key={id} id={id} entry={data.results[id]} image={image} />
              ))}
            </div>

            <SectionCard title="Comparison Summary" description="Calculated only from detections returned for this image.">
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[520px] text-sm">
                  <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-semibold">Model</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Detections</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Avg. confidence</th>
                      <th scope="col" className="px-4 py-3 font-semibold">Inference time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border bg-card">
                    {MODEL_IDS.map((id) => {
                      const e = data.results[id];
                      const avg = e.ok ? averageConfidence(e.result.detections) : null;
                      return (
                        <tr key={id}>
                          <td className="px-4 py-3 font-semibold text-foreground">{MODELS[id].name}</td>
                          <td className="px-4 py-3 font-mono">{e.ok ? e.result.detection_count : "Failed"}</td>
                          <td className="px-4 py-3 font-mono">{avg !== null ? `${(avg * 100).toFixed(1)}%` : "—"}</td>
                          <td className="px-4 py-3 font-mono">
                            {e.ok && e.result.inference_time_ms !== null ? `${e.result.inference_time_ms.toFixed(1)} ms` : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 flex items-start gap-2 text-sm text-muted-foreground">
                <Info className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                A higher confidence or a larger number of predicted defects on a single image is not proof of better
                accuracy. Use the test-set metrics below to judge overall model quality.
              </p>
            </SectionCard>
          </>
        )}

        <SectionCard
          title="Previously Measured Test-Set Metrics"
          description="Evaluated on the same 105-image test set (127 annotated defect instances). Independent of the image above."
        >
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Metric</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Baseline</th>
                  <th scope="col" className="px-4 py-3 font-semibold">PSO-Optimized</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {METRIC_LABELS.map((ml) => {
                  const b = MODELS.baseline.metrics[ml.key];
                  const p = MODELS.pso.metrics[ml.key];
                  return (
                    <tr key={ml.key}>
                      <td className="px-4 py-3 font-semibold text-foreground">{ml.label}</td>
                      <td className={b > p ? "px-4 py-3 font-mono font-bold text-foreground" : "px-4 py-3 font-mono text-muted-foreground"}>
                        {b.toFixed(2)}%
                      </td>
                      <td className={p > b ? "px-4 py-3 font-mono font-bold text-foreground" : "px-4 py-3 font-mono text-muted-foreground"}>
                        {p.toFixed(2)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      </div>
    </>
  );
}
