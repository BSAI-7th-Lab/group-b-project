import { AlertTriangle, Loader2 } from "lucide-react";

export function ErrorNotice({ title = "Request failed", message }: { title?: string; message: string }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-warning-soft px-4 py-3.5"
    >
      <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden />
      <div>
        <div className="text-sm font-semibold text-foreground">{title}</div>
        <p className="mt-0.5 text-sm text-muted-foreground">{message}</p>
      </div>
    </div>
  );
}

export function AnalyzingState({ label = "Analyzing fabric image..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fabric-texture flex flex-col items-center justify-center gap-4 rounded-xl border border-border bg-background/60 py-16"
    >
      <span className="flex size-14 items-center justify-center rounded-2xl bg-card shadow-card">
        <Loader2 className="size-6 animate-spin text-primary" aria-hidden />
      </span>
      <div className="font-display text-base font-bold text-foreground">{label}</div>
      <div className="text-xs text-muted-foreground">Waiting for the YOLOv8n inference service</div>
    </div>
  );
}
