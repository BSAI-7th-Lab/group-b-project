import { createFileRoute } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, Box, Cpu, Globe, Server } from "lucide-react";
import { Fragment } from "react";
import { PageHeader } from "@/components/fv/page-header";
import { SectionCard } from "@/components/fv/section-card";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — FabricVision AI" },
      {
        name: "description",
        content: "Objective, technologies, methodology and system architecture of the FabricVision AI project.",
      },
      { property: "og:title", content: "About FabricVision AI" },
      {
        property: "og:description",
        content: "AI-powered textile defect detection with YOLOv8n and Particle Swarm Optimization.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

const TECH = [
  "YOLOv8n",
  "Particle Swarm Optimization",
  "PyTorch",
  "Ultralytics",
  "OpenCV",
  "Python",
  "Node.js",
  "Express",
  "HTML5",
  "CSS3",
  "JavaScript",
  "Chart.js",
];

const METHOD = [
  "Prepare BDFD9 dataset",
  "Train baseline YOLOv8n",
  "Optimize hyperparameters using PSO",
  "Train PSO-configured YOLOv8n",
  "Evaluate both models",
  "Deploy checkpoints",
  "Build web-based inspection interface",
  "Perform integration testing",
];

const ARCH = [
  { icon: Globe, title: "Web Interface", items: ["Upload & preview", "Model selection", "Results & charts"] },
  { icon: Server, title: "Web API", items: ["/api/detect · /api/compare", "Upload validation", "Routes to inference"] },
  { icon: Cpu, title: "Python Inference (FastAPI)", items: ["Ultralytics YOLOv8", "PyTorch · OpenCV", "Models loaded at startup"] },
  { icon: Box, title: "Checkpoints", items: ["baseline_best.pt", "pso_optimized_best.pt"] },
];

function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="Project"
        title="About FabricVision AI"
        description="What the project sets out to do, how it was built, and how the pieces connect."
      />

      <div className="mb-6 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <SectionCard title="Project Objective">
          <p className="text-[0.95rem] leading-relaxed text-foreground">
            Develop an AI-powered textile defect detection system that identifies fabric defects using YOLOv8n,
            evaluates Particle Swarm Optimization for hyperparameter tuning, and provides an accessible web-based
            inspection interface.
          </p>
        </SectionCard>
        <SectionCard title="Technologies">
          <ul className="flex flex-wrap gap-2">
            {TECH.map((t) => (
              <li key={t} className="rounded-full border border-border bg-background/60 px-3 py-1 text-xs font-semibold text-foreground">
                {t}
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>

      <SectionCard title="System Architecture" description="Request flow from browser to model checkpoints." className="mb-6">
        <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
          {ARCH.map((a, i) => (
            <Fragment key={a.title}>
              <div className="flex-1 rounded-xl border border-border bg-background/50 p-5">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-sidebar text-sidebar-primary">
                    <a.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="text-sm font-bold text-foreground">{a.title}</h3>
                </div>
                <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
                  {a.items.map((it) => (
                    <li key={it} className="flex items-center gap-2">
                      <span className="size-1.5 rounded-full bg-primary" aria-hidden />
                      <span className="font-mono text-xs">{it}</span>
                    </li>
                  ))}
                </ul>
              </div>
              {i < ARCH.length - 1 && (
                <div className="flex justify-center text-sand" aria-hidden>
                  <ArrowRight className="hidden size-5 lg:block" />
                  <ArrowDown className="size-5 lg:hidden" />
                </div>
              )}
            </Fragment>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Project Methodology">
        <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {METHOD.map((m, i) => (
            <li key={m} className="flex items-start gap-3 rounded-xl border border-border bg-background/50 p-4">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-sage-soft font-display text-sm font-bold text-primary">
                {i + 1}
              </span>
              <span className="text-sm font-semibold text-foreground">{m}</span>
            </li>
          ))}
        </ol>
      </SectionCard>
    </>
  );
}
