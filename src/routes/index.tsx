import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Database,
  Eye,
  GitCompareArrows,
  Layers,
  ScanSearch,
  Target,
  Upload,
  Cpu,
} from "lucide-react";
import fabricMacro from "@/assets/fabric-macro.jpg";
import { Button } from "@/components/ui/button";
import { SplitDoughnut } from "@/components/fv/charts";
import { FlowSteps } from "@/components/fv/flow-steps";
import { PageHeader } from "@/components/fv/page-header";
import { SectionCard, StatCard } from "@/components/fv/section-card";
import { DATASET, METRIC_LABELS, MODELS, MODEL_IDS } from "@/lib/fabric-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — FabricVision AI" },
      {
        name: "description",
        content:
          "Overview of the FabricVision AI textile defect detection system: YOLOv8n models, PSO optimization and the BDFD9 dataset.",
      },
      { property: "og:title", content: "FabricVision AI — Intelligent Textile Defect Detection" },
      {
        property: "og:description",
        content: "AI-powered fabric quality inspection using YOLOv8n and Particle Swarm Optimization.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  return (
    <>
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Project overview, verified test metrics and quick access to inspection tools."
      />

      {/* Hero */}
      <section className="surface-card animate-fade-up mb-6 grid overflow-hidden md:grid-cols-[1.25fr_1fr]">
        <div className="flex flex-col justify-center gap-6 p-6 sm:p-10">
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-sage-soft px-3 py-1 text-xs font-semibold text-foreground">
            <Cpu className="size-3.5 text-primary" aria-hidden /> YOLOv8n · Particle Swarm Optimization
          </span>
          <div>
            <h2 className="text-3xl font-extrabold leading-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
              Intelligent Textile Defect Detection
            </h2>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-muted-foreground">
              AI-powered fabric quality inspection using YOLOv8n and Particle Swarm Optimization.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/detect">
                <ScanSearch /> Start Inspection
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/compare">
                <GitCompareArrows /> Compare Models
              </Link>
            </Button>
          </div>
        </div>
        <div className="relative min-h-[220px]">
          <img
            src={fabricMacro}
            alt="Macro view of woven textile threads"
            width={1280}
            height={896}
            className="absolute inset-0 size-full object-cover"
          />
          <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-border bg-card/95 p-4 shadow-lift">
            <div className="eyebrow">Best test mAP@50</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-foreground">90.35%</span>
              <span className="text-xs text-muted-foreground">PSO-Optimized YOLOv8n · detection metric</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Dataset images" value={DATASET.total.toLocaleString()} hint="BDFD9 · all splits" icon={<Database />} />
        <StatCard label="Defect categories" value={String(DATASET.categories)} hint="Exact model class labels" icon={<Layers />} />
        <StatCard label="Detection models" value="2" hint="Baseline and PSO-optimized" icon={<Cpu />} />
        <StatCard
          label="Best test mAP@50"
          value="90.35%"
          hint="Detection metric (mean Average Precision at IoU 0.50), not classification accuracy"
          icon={<Target />}
        />
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        {/* Model overview */}
        <SectionCard title="Model Overview" description="Measured on the 105-image held-out test set.">
          <div className="grid gap-4 md:grid-cols-2">
            {MODEL_IDS.map((id) => {
              const m = MODELS[id];
              return (
                <div key={id} className="surface-lift flex flex-col rounded-xl border border-border bg-background/50 p-5">
                  <div className="flex items-center gap-2">
                    <span
                      className={id === "baseline" ? "size-2.5 rounded-full bg-model-baseline" : "size-2.5 rounded-full bg-model-pso"}
                      aria-hidden
                    />
                    <h3 className="text-base font-bold text-foreground">{m.name}</h3>
                  </div>
                  <dl className="mt-4 grid grid-cols-2 gap-3">
                    {METRIC_LABELS.map((ml) => (
                      <div key={ml.key} className="rounded-lg bg-card p-3">
                        <dt className="text-xs text-muted-foreground">{ml.label}</dt>
                        <dd className="mt-0.5 font-display text-lg font-bold text-foreground">
                          {m.metrics[ml.key].toFixed(2)}%
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <Button asChild variant="ghost" size="sm" className="mt-4 w-fit px-0 text-primary hover:bg-transparent hover:text-foreground">
                    <Link to="/performance">
                      View Details <ArrowRight />
                    </Link>
                  </Button>
                </div>
              );
            })}
          </div>
        </SectionCard>

        {/* Dataset overview */}
        <SectionCard title="Dataset Overview" description={`${DATASET.fullName} (${DATASET.name})`}>
          <SplitDoughnut
            ariaLabel="Dataset split: 775 training, 208 validation, 105 testing images"
            labels={["Training", "Validation", "Testing"]}
            values={[DATASET.train, DATASET.val, DATASET.test]}
            height={250}
          />
          <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              ["Training", DATASET.train],
              ["Validation", DATASET.val],
              ["Testing", DATASET.test],
            ].map(([l, v]) => (
              <div key={l} className="rounded-lg bg-background/60 p-2">
                <dt className="text-xs text-muted-foreground">{l}</dt>
                <dd className="font-display text-base font-bold text-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </SectionCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <SectionCard title="Inspection Workflow" description="How a fabric image moves through the system.">
          <FlowSteps
            steps={[
              { label: "Upload Fabric Image", icon: Upload },
              { label: "Select AI Model", icon: Cpu },
              { label: "Detect Defects", icon: ScanSearch },
              { label: "Review Results", icon: Eye },
            ]}
          />
        </SectionCard>

        <SectionCard title="Quick Actions">
          <div className="flex flex-col gap-2">
            {[
              { to: "/detect" as const, label: "Upload New Image", icon: Upload, hint: "Run a single-model inspection" },
              { to: "/compare" as const, label: "Compare Models", icon: GitCompareArrows, hint: "Same image, both checkpoints" },
              { to: "/performance" as const, label: "View Performance", icon: BarChart3, hint: "Test-set metrics and charts" },
            ].map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className="group flex items-center gap-3 rounded-xl border border-border bg-background/50 p-3 transition-colors hover:border-primary/40 hover:bg-sage-soft/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex size-9 items-center justify-center rounded-lg bg-card text-primary shadow-card">
                  <a.icon className="size-4" aria-hidden />
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-semibold text-foreground">{a.label}</span>
                  <span className="block text-xs text-muted-foreground">{a.hint}</span>
                </span>
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            ))}
          </div>
        </SectionCard>
      </div>
    </>
  );
}
