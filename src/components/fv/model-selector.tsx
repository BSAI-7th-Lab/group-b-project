import { Check } from "lucide-react";
import { MODELS, MODEL_IDS, type ModelId } from "@/lib/fabric-data";
import { cn } from "@/lib/utils";

export function ModelSelector({
  value,
  onChange,
  disabled,
}: {
  value: ModelId | null;
  onChange: (id: ModelId) => void;
  disabled?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label="Detection model" className="grid gap-3 sm:grid-cols-2">
      {MODEL_IDS.map((id) => {
        const m = MODELS[id];
        const selected = value === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            onClick={() => onChange(id)}
            className={cn(
              "relative flex flex-col gap-3 rounded-xl border-2 bg-card p-4 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
              selected
                ? "border-primary shadow-lift"
                : "border-border hover:border-primary/40 hover:shadow-card",
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="eyebrow">Option {id === "baseline" ? 1 : 2}</div>
                <div className="mt-1 font-display text-base font-bold text-foreground">{m.name}</div>
              </div>
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full border-2 transition-colors",
                  selected ? "border-primary bg-primary text-primary-foreground" : "border-border",
                )}
                aria-hidden
              >
                {selected && <Check className="size-3.5" strokeWidth={3} />}
              </span>
            </div>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>{m.description}</li>
              <li>Trained for {m.epochs} epochs</li>
              <li>Uses {m.optimizer} optimizer</li>
            </ul>
            <div className="flex items-baseline gap-2 border-t border-border pt-3">
              <span className="text-xs text-muted-foreground">Test mAP@50</span>
              <span className="font-display text-lg font-bold text-foreground">
                {m.metrics.map50.toFixed(2)}%
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
