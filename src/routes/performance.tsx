import { createFileRoute } from "@tanstack/react-router";
import { FlaskConical, Image, Layers, Scale } from "lucide-react";
import { GroupedMetricBar, SingleMetricBar } from "@/components/fv/charts";
import { PageHeader } from "@/components/fv/page-header";
import { SectionCard, StatCard } from "@/components/fv/section-card";
import { EVALUATION_CONTEXT, METRIC_LABELS, MODELS } from "@/lib/fabric-data";

export const Route = createFileRoute("/performance")({
  head: () => ({
    meta: [
      { title: "Performance Analytics — FabricVision AI" },
      {
        name: "description",
        content: "Test-set precision, recall, mAP@50 and mAP@50–95 for the baseline and PSO-optimized YOLOv8n models.",
      },
      { property: "og:title", content: "Model Performance Analytics — FabricVision AI" },
      {
        property: "og:description",
        content: "Real experimental evaluation results for baseline and PSO-optimized YOLOv8n fabric defect detection.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PerformancePage,
});

const RANGES: Record<string, [number, number]> = {
  precision: [70, 90],
  recall: [70, 90],
  map50: [85, 95],
  map5095: [40, 60],
};

function PerformancePage() {
  const b = MODELS.baseline.metrics;
  const p = MODELS.pso.metrics;
  return (
    <>
      <PageHeader
        eyebrow="Analytics"
        title="Model Performance Analytics"
        description="Verified test-set evaluation of the baseline and PSO-optimized YOLOv8n detectors."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Test images" value={String(EVALUATION_CONTEXT.testImages)} icon={<Image />} />
        <StatCard label="Annotated defect instances" value={String(EVALUATION_CONTEXT.annotatedInstances)} icon={<Layers />} />
        <StatCard label="Evaluation set" value="Same" hint="Both models evaluated on the same test dataset" icon={<Scale />} />
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <SectionCard title="Model Comparison Table" description="All values are percentages on the held-out test set.">
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[380px] text-sm">
              <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">Metric</th>
                  <th scope="col" className="px-4 py-3 font-semibold">Baseline</th>
                  <th scope="col" className="px-4 py-3 font-semibold">PSO-Optimized</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {METRIC_LABELS.map((ml) => {
                  const bv = b[ml.key];
                  const pv = p[ml.key];
                  return (
                    <tr key={ml.key}>
                      <td className="px-4 py-3.5 font-semibold text-foreground">{ml.label}</td>
                      <td className="px-4 py-3.5">
                        <span className={bv > pv ? "rounded-md bg-sage-soft px-2 py-0.5 font-mono font-bold text-foreground" : "font-mono text-muted-foreground"}>
                          {bv.toFixed(2)}%
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={pv > bv ? "rounded-md bg-sage-soft px-2 py-0.5 font-mono font-bold text-foreground" : "font-mono text-muted-foreground"}>
                          {pv.toFixed(2)}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Highlighted: higher value for that metric.</p>
        </SectionCard>

        <SectionCard title="All Metrics" description="Grouped comparison (y-axis 40–95%).">
          <GroupedMetricBar
            ariaLabel="Grouped bar chart comparing precision, recall, mAP@50 and mAP@50–95"
            labels={METRIC_LABELS.map((m) => m.label)}
            baseline={METRIC_LABELS.map((m) => b[m.key])}
            pso={METRIC_LABELS.map((m) => p[m.key])}
            min={40}
            max={95}
          />
        </SectionCard>
      </div>

      <div className="mb-6 grid gap-6 md:grid-cols-2">
        {METRIC_LABELS.map((ml) => {
          const [min, max] = RANGES[ml.key];
          return (
            <SectionCard
              key={ml.key}
              title={`${ml.label} Comparison`}
              description={`Axis ${min}–${max}% to make small differences visible.`}
            >
              <SingleMetricBar
                ariaLabel={`${ml.label}: baseline ${b[ml.key]}%, PSO ${p[ml.key]}%`}
                baseline={b[ml.key]}
                pso={p[ml.key]}
                min={min}
                max={max}
              />
            </SectionCard>
          );
        })}
      </div>

      <SectionCard title="Experimental Interpretation">
        <div className="flex items-start gap-4">
          <span className="hidden size-10 shrink-0 items-center justify-center rounded-xl bg-sand-soft text-foreground sm:flex">
            <FlaskConical className="size-5" aria-hidden />
          </span>
          <p className="text-[0.95rem] leading-relaxed text-foreground">
            The PSO-optimized model achieved a slightly higher mAP@50, increasing from 90.09% to 90.35%. However, the
            baseline model achieved better precision, recall and mAP@50–95. Therefore, PSO optimization improved one
            overall test metric but did not outperform the baseline across all evaluation metrics.
          </p>
        </div>
      </SectionCard>
    </>
  );
}
