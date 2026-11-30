import { ChevronRight, type LucideIcon } from "lucide-react";
import { Fragment } from "react";
import { cn } from "@/lib/utils";

export interface FlowStep {
  label: string;
  icon?: LucideIcon;
  hint?: string;
}

export function FlowSteps({ steps, className }: { steps: FlowStep[]; className?: string }) {
  return (
    <ol className={cn("flex flex-col gap-3 md:flex-row md:flex-wrap md:items-stretch", className)}>
      {steps.map((s, i) => (
        <Fragment key={s.label}>
          <li className="flex flex-1 items-start gap-3 rounded-xl border border-border bg-background/60 p-4 md:min-w-[150px]">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sage-soft font-display text-sm font-bold text-primary">
              {s.icon ? <s.icon className="size-4" aria-hidden /> : i + 1}
            </span>
            <div>
              <div className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground">
                Step {i + 1}
              </div>
              <div className="text-sm font-semibold text-foreground">{s.label}</div>
              {s.hint && <div className="mt-1 text-xs text-muted-foreground">{s.hint}</div>}
            </div>
          </li>
          {i < steps.length - 1 && (
            <li aria-hidden className="hidden items-center text-sand md:flex">
              <ChevronRight className="size-5" />
            </li>
          )}
        </Fragment>
      ))}
    </ol>
  );
}
