import { Download, Eye, EyeOff, Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { defectColorVar } from "@/lib/fabric-data";
import type { Detection } from "@/lib/detection-types";
import { cn } from "@/lib/utils";

function labelFor(d: Detection) {
  return `${d.class_name} ${(d.confidence * 100).toFixed(0)}%`;
}

/** Image with SVG bounding boxes positioned in original-image pixel coordinates. */
export function AnnotatedImage({
  src,
  width,
  height,
  detections,
  showBoxes = true,
  className,
  alt,
}: {
  src: string;
  width: number;
  height: number;
  detections: Detection[];
  showBoxes?: boolean;
  className?: string;
  alt: string;
}) {
  const font = Math.max(12, Math.round(Math.min(width, height) * 0.028));
  const stroke = Math.max(2, Math.round(Math.min(width, height) * 0.005));
  const pad = Math.round(font * 0.35);
  return (
    <div className={cn("relative w-full", className)} style={{ aspectRatio: `${width} / ${height}` }}>
      <img src={src} alt={alt} className="absolute inset-0 size-full object-fill" draggable={false} />
      {showBoxes && (
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="absolute inset-0 size-full"
          preserveAspectRatio="none"
          role="img"
          aria-label={`${detections.length} detected defect bounding boxes`}
        >
          {detections.map((d) => {
            const color = defectColorVar(d.class_id);
            const w = Math.max(1, d.bbox.x2 - d.bbox.x1);
            const h = Math.max(1, d.bbox.y2 - d.bbox.y1);
            const text = labelFor(d);
            const lw = text.length * font * 0.58 + pad * 2;
            const lh = font + pad * 2;
            const above = d.bbox.y1 - lh >= 0;
            const ly = above ? d.bbox.y1 - lh : d.bbox.y1;
            const lx = Math.min(d.bbox.x1, Math.max(0, width - lw));
            return (
              <g key={d.index}>
                <rect
                  x={d.bbox.x1}
                  y={d.bbox.y1}
                  width={w}
                  height={h}
                  fill="none"
                  style={{ stroke: color }}
                  strokeWidth={stroke}
                />
                <rect x={lx} y={ly} width={lw} height={lh} style={{ fill: color }} rx={pad / 2} />
                <text
                  x={lx + pad}
                  y={ly + lh - pad - font * 0.15}
                  fontSize={font}
                  fontFamily="Inter, sans-serif"
                  fontWeight={600}
                  className="fill-card"
                >
                  {text}
                </text>
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

/** Draw the image and boxes onto a canvas and trigger a PNG download. */
export async function downloadAnnotated(
  src: string,
  detections: Detection[],
  filename: string,
): Promise<void> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(img, 0, 0);
  const root = getComputedStyle(document.documentElement);
  const font = Math.max(12, Math.round(Math.min(canvas.width, canvas.height) * 0.028));
  const stroke = Math.max(2, Math.round(Math.min(canvas.width, canvas.height) * 0.005));
  const pad = Math.round(font * 0.35);
  const textColor = root.getPropertyValue("--card").trim();
  for (const d of detections) {
    const idx = d.class_id >= 0 && d.class_id <= 8 ? d.class_id : 8;
    const color = root.getPropertyValue(`--defect-${idx}`).trim();
    ctx.strokeStyle = color;
    ctx.lineWidth = stroke;
    ctx.strokeRect(d.bbox.x1, d.bbox.y1, d.bbox.x2 - d.bbox.x1, d.bbox.y2 - d.bbox.y1);
    ctx.font = `600 ${font}px Inter, sans-serif`;
    const text = labelFor(d);
    const lw = ctx.measureText(text).width + pad * 2;
    const lh = font + pad * 2;
    const ly = d.bbox.y1 - lh >= 0 ? d.bbox.y1 - lh : d.bbox.y1;
    const lx = Math.min(d.bbox.x1, Math.max(0, canvas.width - lw));
    ctx.fillStyle = color;
    ctx.fillRect(lx, ly, lw, lh);
    ctx.fillStyle = textColor;
    ctx.textBaseline = "middle";
    ctx.fillText(text, lx + pad, ly + lh / 2);
  }
  const url = canvas.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
}

export function ZoomDialog({
  open,
  onOpenChange,
  title,
  src,
  width,
  height,
  detections,
  showBoxes,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  src: string;
  width: number;
  height: number;
  detections: Detection[];
  showBoxes: boolean;
}) {
  const [zoom, setZoom] = useState(1);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[min(96vw,1200px)] gap-3 bg-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
          <div>
            <DialogTitle className="font-display text-base">{title}</DialogTitle>
            <DialogDescription className="text-xs">
              Scroll to pan. Coordinates are in original image pixels ({width}×{height}).
            </DialogDescription>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Zoom out"
              onClick={() => setZoom((z) => Math.max(1, z - 0.5))}
              disabled={zoom <= 1}
            >
              <ZoomOut />
            </Button>
            <span className="w-12 text-center font-mono text-sm">{zoom.toFixed(1)}×</span>
            <Button
              variant="outline"
              size="icon"
              aria-label="Zoom in"
              onClick={() => setZoom((z) => Math.min(4, z + 0.5))}
              disabled={zoom >= 4}
            >
              <ZoomIn />
            </Button>
          </div>
        </div>
        <div className="max-h-[75vh] overflow-auto rounded-lg border border-border bg-muted">
          <div style={{ width: `${zoom * 100}%` }}>
            <AnnotatedImage
              src={src}
              width={width}
              height={height}
              detections={detections}
              showBoxes={showBoxes}
              alt={title}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Viewer with Original / Annotated toggle, zoom and download. */
export function ResultViewer({
  src,
  width,
  height,
  detections,
  title,
  downloadName,
  compact,
}: {
  src: string;
  width: number;
  height: number;
  detections: Detection[];
  title: string;
  downloadName: string;
  compact?: boolean;
}) {
  const [showBoxes, setShowBoxes] = useState(true);
  const [zoomOpen, setZoomOpen] = useState(false);
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Image view"
          className="inline-flex rounded-lg border border-border bg-muted p-1"
        >
          {[
            { v: false, label: "Original", icon: EyeOff },
            { v: true, label: "Annotated", icon: Eye },
          ].map((t) => (
            <button
              key={t.label}
              role="tab"
              type="button"
              aria-selected={showBoxes === t.v}
              onClick={() => setShowBoxes(t.v)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                showBoxes === t.v ? "bg-card text-foreground shadow-card" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <t.icon className="size-3.5" aria-hidden />
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setZoomOpen(true)}>
            <Maximize2 /> {compact ? "Enlarge" : "Zoom"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void downloadAnnotated(src, detections, downloadName)}
          >
            <Download /> Download
          </Button>
        </div>
      </div>
      <div className="fabric-texture flex justify-center overflow-hidden rounded-xl border border-border bg-muted p-2">
        <div className="w-full max-w-full" style={{ maxWidth: compact ? undefined : `min(100%, ${(width / height) * 560}px)` }}>
          <AnnotatedImage
            src={src}
            width={width}
            height={height}
            detections={detections}
            showBoxes={showBoxes}
            alt={title}
            className="rounded-md"
          />
        </div>
      </div>
      <ZoomDialog
        open={zoomOpen}
        onOpenChange={setZoomOpen}
        title={title}
        src={src}
        width={width}
        height={height}
        detections={detections}
        showBoxes={showBoxes}
      />
    </div>
  );
}
