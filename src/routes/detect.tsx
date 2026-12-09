import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Clock, Cpu, Layers, Loader2, RotateCcw, ScanSearch } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ResultViewer } from "@/components/fv/annotated-image";
import { DefectLegend } from "@/components/fv/defect-legend";
import { DetectionTable } from "@/components/fv/detection-table";
import { AnalyzingState, ErrorNotice } from "@/components/fv/feedback";
import { ModelSelector } from "@/components/fv/model-selector";
import { PageHeader } from "@/components/fv/page-header";
import { SectionCard, StatCard } from "@/components/fv/section-card";
import { ThresholdControls } from "@/components/fv/threshold-controls";
import { UploadDropzone, useSelectedImage } from "@/components/fv/upload-dropzone";
import { useHealth } from "@/components/fv/service-status";
import { detectDefects } from "@/lib/api";
import { DEFAULT_CONF, DEFAULT_IOU, DEFAULT_MAX_UPLOAD_MB, type ModelId } from "@/lib/fabric-data";

export const Route = createFileRoute("/detect")({
  head: () => ({
    meta: [
      { title: "Defect Detection — FabricVision AI" },
      {
        name: "description",
        content: "Upload a textile image and detect fabric defects with a YOLOv8n model.",
      },
      { property: "og:title", content: "Fabric Defect Inspection — FabricVision AI" },
      {
        property: "og:description",
        content: "Upload a textile image and analyze defects using your preferred YOLOv8n detection model.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DetectPage,
});

function DetectPage() {
  const { image, set: setImage } = useSelectedImage();
  const [model, setModel] = useState<ModelId | null>("baseline");
  const [conf, setConf] = useState(DEFAULT_CONF);
  const [iou, setIou] = useState(DEFAULT_IOU);
  const health = useHealth();
  const maxMb = health.data?.max_upload_mb ?? DEFAULT_MAX_UPLOAD_MB;

  const mutation = useMutation({
    mutationFn: (vars: { file: File; model: ModelId; conf: number; iou: number }) =>
      detectDefects(vars.file, vars.model, vars.conf, vars.iou),
    onError: (err: Error) => toast.error("Detection failed", { description: err.message }),
  });

  const busy = mutation.isPending;
  const result = mutation.data;

  function run() {
    if (!image) return toast.error("Please upload a fabric image first.");
    if (!model) return toast.error("Please select a detection model.");
    mutation.mutate({ file: image.file, model, conf, iou });
  }

  function reset() {
    mutation.reset();
    setImage(null);
    setConf(DEFAULT_CONF);
    setIou(DEFAULT_IOU);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <PageHeader
        eyebrow="Inspection"
        title="Fabric Defect Inspection"
        description="Upload a textile image and analyze defects using your preferred YOLOv8n detection model."
      />

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <SectionCard title="1. Image Upload" description="JPG, JPEG or PNG. Validated by file content, not only extension.">
          <UploadDropzone
            image={image}
            onSelect={(f) => {
              mutation.reset();
              setImage(f);
            }}
            disabled={busy}
            maxMb={maxMb}
          />
        </SectionCard>

        <div className="flex flex-col gap-6">
          <SectionCard title="2. Model Selection" description="Choose one checkpoint for this inspection.">
            <ModelSelector value={model} onChange={setModel} disabled={busy} />
          </SectionCard>
          <SectionCard title="3. Inference Settings">
            <ThresholdControls conf={conf} iou={iou} onConf={setConf} onIou={setIou} disabled={busy} />
          </SectionCard>
          <Button size="xl" onClick={run} disabled={busy} aria-busy={busy}>
            {busy ? <Loader2 className="animate-spin" /> : <ScanSearch />}
            {busy ? "Analyzing fabric image..." : "Detect Defects"}
          </Button>
        </div>
      </div>

      <div className="mt-8 space-y-6" aria-live="polite">
        {busy && <AnalyzingState />}
        {mutation.isError && !busy && (
          <ErrorNotice title="Detection could not be completed" message={mutation.error.message} />
        )}

        {result && image && !busy && (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="eyebrow">Results</div>
                <h2 className="mt-1 text-xl font-bold text-foreground">Detection Results</h2>
                <p className="text-sm text-muted-foreground">
                  Confidence ≥ {result.settings.conf.toFixed(2)} · IoU {result.settings.iou.toFixed(2)}
                </p>
              </div>
              <Button variant="outline" onClick={reset}>
                <RotateCcw /> New Inspection
              </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Total defects detected" value={String(result.detection_count)} icon={<ScanSearch />} />
              <StatCard label="Unique categories" value={String(result.classes.length)} icon={<Layers />} />
              <StatCard label="Model used" value={result.model === "baseline" ? "Baseline" : "PSO"} hint={result.model_name} icon={<Cpu />} />
              <StatCard
                label="Inference time"
                value={result.inference_time_ms !== null ? `${result.inference_time_ms.toFixed(1)} ms` : "—"}
                hint={result.inference_time_ms !== null ? "Reported by the inference service" : "Not reported by the service"}
                icon={<Clock />}
              />
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
              <SectionCard title="Annotated Image">
                <ResultViewer
                  src={image.url}
                  width={result.image.width}
                  height={result.image.height}
                  detections={result.detections}
                  title={`${result.model_name} — ${image.file.name}`}
                  downloadName={`fabricvision_${result.model}_${image.file.name.replace(/\.[^.]+$/, "")}.png`}
                />
              </SectionCard>
              <SectionCard title="Defect Legend" description="Box colours by class.">
                <DefectLegend className="sm:grid-cols-2" highlight={result.classes} />
              </SectionCard>
            </div>

            <SectionCard title="Detection Details">
              {result.detection_count === 0 ? (
                <div className="flex items-center gap-3 rounded-xl border border-border bg-sage-soft/50 p-5">
                  <CheckCircle2 className="size-5 text-success" aria-hidden />
                  <p className="text-sm font-medium text-foreground">
                    No defects detected at the current confidence threshold.
                  </p>
                </div>
              ) : (
                <DetectionTable detections={result.detections} />
              )}
            </SectionCard>
          </>
        )}

        {!result && !busy && !mutation.isError && (
          <SectionCard title="Supported Defect Categories" description="The models detect these nine BDFD9 classes.">
            <DefectLegend />
          </SectionCard>
        )}
      </div>
    </>
  );
}
