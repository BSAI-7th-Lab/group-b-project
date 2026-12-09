import { defectColorVar } from "@/lib/fabric-data";
import type { Detection } from "@/lib/detection-types";

export function DetectionTable({ detections }: { detections: Detection[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="bg-muted text-left">
          <tr className="text-xs uppercase tracking-wider text-muted-foreground">
            <th scope="col" className="px-4 py-3 font-semibold">#</th>
            <th scope="col" className="px-4 py-3 font-semibold">Defect type</th>
            <th scope="col" className="px-4 py-3 font-semibold">Confidence</th>
            <th scope="col" className="px-4 py-3 font-semibold">Bounding box (x1, y1, x2, y2) px</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-card">
          {detections.map((d) => (
            <tr key={d.index} className="transition-colors hover:bg-sage-soft/40">
              <td className="px-4 py-3 font-mono text-muted-foreground">{d.index}</td>
              <td className="px-4 py-3">
                <span className="inline-flex items-center gap-2 font-medium text-foreground">
                  <span className="size-2.5 rounded-sm" style={{ backgroundColor: defectColorVar(d.class_id) }} aria-hidden />
                  {d.class_name}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${d.confidence * 100}%` }} />
                  </div>
                  <span className="font-mono text-foreground">{(d.confidence * 100).toFixed(1)}%</span>
                </div>
              </td>
              <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                {[d.bbox.x1, d.bbox.y1, d.bbox.x2, d.bbox.y2].map((n) => Math.round(n)).join(", ")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
