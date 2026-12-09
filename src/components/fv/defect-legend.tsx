import { DEFECT_CLASSES, defectColorVar } from "@/lib/fabric-data";
import { cn } from "@/lib/utils";

export function DefectLegend({ className, highlight }: { className?: string; highlight?: string[] }) {
  return (
    <ul className={cn("grid grid-cols-2 gap-2 sm:grid-cols-3", className)} aria-label="Defect class legend">
      {DEFECT_CLASSES.map((c) => {
        const active = !highlight || highlight.includes(c.name);
        return (
          <li
            key={c.id}
            className={cn(
              "flex items-center gap-2 rounded-lg border border-border bg-background/60 px-2.5 py-2 text-xs transition-opacity",
              !active && "opacity-40",
            )}
          >
            <span
              className="size-3 shrink-0 rounded-sm"
              style={{ backgroundColor: defectColorVar(c.id) }}
              aria-hidden
            />
            <span className="font-mono text-[0.7rem] text-muted-foreground">{c.id}</span>
            <span className="truncate font-medium text-foreground">{c.name}</span>
          </li>
        );
      })}
    </ul>
  );
}
