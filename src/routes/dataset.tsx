import { createFileRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  CopyMinus,
  Eraser,
  FileCode2,
  FolderTree,
  ImageOff,
  Shapes,
  SquareDashed,
} from "lucide-react";
import { useState } from "react";
import { CountBar } from "@/components/fv/charts";
import { PageHeader } from "@/components/fv/page-header";
import { SectionCard, StatCard } from "@/components/fv/section-card";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DATASET, DATASET_SAMPLES, DEFECT_CLASSES, defectColorVar } from "@/lib/fabric-data";

export const Route = createFileRoute("/dataset")({
  head: () => ({
    meta: [
      { title: "Dataset Explorer — FabricVision AI" },
      {
        name: "description",
        content: "BDFD9 Bangladesh Centric Fabric Defect Dataset: 1,088 images, 9 defect categories and preparation steps.",
      },
      { property: "og:title", content: "BDFD9 Dataset Explorer — FabricVision AI" },
      {
        property: "og:description",
        content: "Splits, defect categories and preparation methodology of the Bangladesh Centric Fabric Defect Dataset.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DatasetPage,
});

const PREP_STEPS = [
  { icon: SquareDashed, title: "Polygon to bounding box", body: `Converted ${DATASET.polygonConversions} polygon annotations into YOLO bounding boxes.` },
  { icon: CopyMinus, title: "Duplicate image removal", body: "Removed exact duplicate images within each split." },
  { icon: Eraser, title: "Duplicate annotation removal", body: "Removed duplicated annotation lines." },
  { icon: Shapes, title: "Annotation cleanup", body: "Cleaned and formatted labels into the YOLO format." },
  { icon: FolderTree, title: "Split organization", body: "Organized images and labels into train, validation and test splits." },
  { icon: FileCode2, title: "data.yaml", body: "Created the data.yaml file describing paths and the nine class names." },
];

function DatasetPage() {
  const [openClass, setOpenClass] = useState<number | null>(null);
  const opened = openClass !== null ? DEFECT_CLASSES[openClass] : null;
  const openedSamples = openClass !== null ? (DATASET_SAMPLES[openClass] ?? []) : [];

  return (
    <>
      <PageHeader
        eyebrow="Data"
        title="BDFD9 Dataset Explorer"
        description={`${DATASET.fullName} — the data used to train and evaluate both detectors.`}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total images" value={DATASET.total.toLocaleString()} />
        <StatCard label="Training" value={String(DATASET.train)} />
        <StatCard label="Validation" value={String(DATASET.val)} />
        <StatCard label="Testing" value={String(DATASET.test)} />
        <StatCard label="Defect categories" value={String(DATASET.categories)} />
      </div>

      <div className="mb-6 grid gap-6 xl:grid-cols-[1fr_1.4fr]">
        <SectionCard title="Dataset Distribution" description="Images per split.">
          <CountBar
            ariaLabel="Training 775, validation 208, testing 105 images"
            labels={["Training", "Validation", "Testing"]}
            values={[DATASET.train, DATASET.val, DATASET.test]}
            height={280}
          />
        </SectionCard>

        <SectionCard title="Defect Categories" description="Exact model class labels and IDs. Select a class to view samples.">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {DEFECT_CLASSES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setOpenClass(c.id)}
                className="surface-lift flex flex-col items-start gap-3 rounded-xl border border-border bg-background/50 p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span
                  className="flex size-11 items-center justify-center rounded-lg font-display text-sm font-extrabold text-card"
                  style={{ backgroundColor: defectColorVar(c.id) }}
                  aria-hidden
                >
                  {c.code}
                </span>
                <span>
                  <span className="block text-sm font-bold text-foreground">{c.name}</span>
                  <span className="block font-mono text-xs text-muted-foreground">Class ID {c.id}</span>
                </span>
              </button>
            ))}
          </div>
        </SectionCard>
      </div>

      <SectionCard title="Dataset Preparation" description="Steps applied before training.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {PREP_STEPS.map((s, i) => (
            <div key={s.title} className="flex gap-3 rounded-xl border border-border bg-background/50 p-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sage-soft text-primary">
                <s.icon className="size-[18px]" aria-hidden />
              </span>
              <div>
                <div className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground">Step {i + 1}</div>
                <div className="text-sm font-bold text-foreground">{s.title}</div>
                <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-sand-soft p-4 text-sm">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-foreground" aria-hidden />
          <p className="text-foreground">
            A perceptual near-duplicate audit across splits was recommended but is not confirmed as completed.
          </p>
        </div>
      </SectionCard>

      <Dialog open={openClass !== null} onOpenChange={(o) => !o && setOpenClass(null)}>
        <DialogContent className="max-w-2xl bg-card">
          <DialogTitle className="font-display">
            {opened?.name} <span className="font-mono text-sm text-muted-foreground">· ID {opened?.id}</span>
          </DialogTitle>
          <DialogDescription>Dataset sample images for this class.</DialogDescription>
          {openedSamples.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {openedSamples.map((src) => (
                <img key={src} src={src} alt={`${opened?.name} sample`} loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-background/60 py-10 text-center">
              <ImageOff className="size-6 text-muted-foreground" aria-hidden />
              <p className="max-w-sm text-sm text-muted-foreground">
                No real sample images have been added for this class yet. They will appear here once provided.
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
