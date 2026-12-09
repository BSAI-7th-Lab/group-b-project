import { createFileRoute } from "@tanstack/react-router";
import {
  BrainCircuit,
  CheckCircle2,
  Gauge,
  Move,
  Repeat,
  Sparkles,
  Target,
  Users,
  Wrench,
} from "lucide-react";
import { ConvergenceLine } from "@/components/fv/charts";
import { FlowSteps } from "@/components/fv/flow-steps";
import { PageHeader } from "@/components/fv/page-header";
import { SectionCard } from "@/components/fv/section-card";
import {
  PSO_BEST_ITERATION,
  PSO_CONFIG,
  PSO_CONVERGENCE,
  PSO_HYPERPARAMS,
} from "@/lib/fabric-data";

export const Route = createFileRoute("/pso")({
  head: () => ({
    meta: [
      { title: "PSO Optimization — FabricVision AI" },
      {
        name: "description",
        content: "Particle Swarm Optimization configuration, selected hyperparameters and convergence for YOLOv8n.",
      },
      { property: "og:title", content: "Particle Swarm Optimization — FabricVision AI" },
      {
        property: "og:description",
        content: "Hyperparameter optimization for improving YOLOv8n fabric defect detection.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PsoPage,
});

const METHOD_CARDS = [
  { icon: Users, title: "Swarm of particles", body: "Each particle is one candidate set of learning rate, momentum and weight decay." },
  { icon: Gauge, title: "Fitness evaluation", body: "Each candidate trains YOLOv8n for 10 epochs and is scored by validation mAP@50–95." },
  { icon: Target, title: "pbest and gbest", body: "Particles remember their own best position (pbest) and share the swarm's best (gbest)." },
  { icon: Move, title: "Velocity update", body: "Movement blends inertia (w = 0.6), the pull toward pbest (c₁ = 1.5) and toward gbest (c₂ = 1.5)." },
];

function PsoPage() {
  return (
    <>
      <PageHeader
        eyebrow="Optimization"
        title="Particle Swarm Optimization"
        description="Hyperparameter optimization for improving YOLOv8n fabric defect detection."
      />

      <div className="mb-6 rounded-xl border border-border bg-sand-soft px-4 py-3 text-sm text-foreground">
        This page visualizes a completed optimization experiment. It is not an interface for retraining or rerunning PSO.
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <SectionCard title="PSO Configuration">
          <dl className="divide-y divide-border">
            {PSO_CONFIG.map((c) => (
              <div key={c.label} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                <dt className="text-muted-foreground">{c.label}</dt>
                <dd className="text-right font-semibold text-foreground">{c.value}</dd>
              </div>
            ))}
          </dl>
        </SectionCard>

        <div className="flex flex-col gap-6">
          <SectionCard
            title="Convergence"
            description="Approximate best validation fitness (mAP@50–95) per PSO iteration — search values, not final test results."
          >
            <ConvergenceLine
              ariaLabel="PSO convergence: 40.81, 40.81, 42.74, 42.74, 42.74 percent"
              values={PSO_CONVERGENCE}
              bestIndex={PSO_BEST_ITERATION - 1}
            />
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-sage-soft px-3 py-2 text-sm text-foreground">
              <Sparkles className="size-4 text-primary" aria-hidden />
              Best solution identified at <strong>Iteration {PSO_BEST_ITERATION}</strong> (≈ 42.74% validation fitness).
            </div>
          </SectionCard>

          <SectionCard title="Optimized Hyperparameters">
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[420px] text-sm">
                <thead className="bg-muted text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Parameter</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Baseline</th>
                    <th scope="col" className="px-4 py-3 font-semibold">PSO-Selected</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border bg-card">
                  {PSO_HYPERPARAMS.map((h) => (
                    <tr key={h.label}>
                      <td className="px-4 py-3 font-semibold text-foreground">{h.label}</td>
                      <td className="px-4 py-3 font-mono text-muted-foreground">{h.baseline}</td>
                      <td className="px-4 py-3 font-mono font-semibold text-foreground">{h.pso}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      </div>

      <SectionCard title="PSO Workflow" className="mb-6">
        <FlowSteps
          className="md:grid md:grid-cols-4 md:gap-3 [&>li[aria-hidden]]:hidden"
          steps={[
            { label: "Initialize Particles", icon: Users },
            { label: "Train Candidate Models", icon: BrainCircuit },
            { label: "Evaluate Fitness", icon: Gauge },
            { label: "Update pbest and gbest", icon: Target },
            { label: "Update Velocity and Position", icon: Move },
            { label: "Repeat", icon: Repeat, hint: "Until 5 iterations complete" },
            { label: "Select Best Parameters", icon: CheckCircle2 },
            { label: "Train Final Model", icon: Wrench, hint: "50 epochs, AdamW" },
          ]}
        />
      </SectionCard>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {METHOD_CARDS.map((c) => (
          <div key={c.title} className="surface-card surface-lift p-5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-sage-soft text-primary">
              <c.icon className="size-[18px]" aria-hidden />
            </span>
            <h3 className="mt-4 text-sm font-bold text-foreground">{c.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{c.body}</p>
          </div>
        ))}
      </div>
    </>
  );
}
