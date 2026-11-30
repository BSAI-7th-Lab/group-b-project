import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  type ChartOptions,
} from "chart.js";
import { useEffect, useState } from "react";
import { Bar, Doughnut, Line } from "react-chartjs-2";

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
  Filler,
);

const TOKENS = [
  "model-baseline",
  "model-pso",
  "sand",
  "chart-4",
  "chart-grid",
  "chart-text",
  "foreground",
  "card",
  "primary",
  "sage-soft",
] as const;
type Token = (typeof TOKENS)[number];

/** Resolve design tokens to concrete colour strings for the canvas (after mount). */
function useTokens(): Record<Token, string> | null {
  const [colors, setColors] = useState<Record<Token, string> | null>(null);
  useEffect(() => {
    const s = getComputedStyle(document.documentElement);
    const out = {} as Record<Token, string>;
    for (const t of TOKENS) out[t] = s.getPropertyValue(`--${t}`).trim();
    setColors(out);
  }, []);
  return colors;
}

function baseFont() {
  ChartJS.defaults.font.family = "Inter, sans-serif";
  ChartJS.defaults.font.size = 12;
}

function ChartFrame({ height, children }: { height: number; children: React.ReactNode }) {
  return (
    <div className="relative w-full" style={{ height }}>
      {children}
    </div>
  );
}

function Placeholder({ height }: { height: number }) {
  return <div className="w-full animate-pulse rounded-lg bg-muted" style={{ height }} aria-hidden />;
}

const pct = (v: number | string) => `${Number(v).toFixed(0)}%`;

export function GroupedMetricBar({
  labels,
  baseline,
  pso,
  min = 0,
  max = 100,
  height = 320,
  ariaLabel,
}: {
  labels: string[];
  baseline: number[];
  pso: number[];
  min?: number;
  max?: number;
  height?: number;
  ariaLabel: string;
}) {
  const c = useTokens();
  if (!c) return <Placeholder height={height} />;
  baseFont();
  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "bottom", labels: { color: c["chart-text"], usePointStyle: true, boxWidth: 8 } },
      tooltip: {
        backgroundColor: c.foreground,
        callbacks: { label: (ctx) => `${ctx.dataset.label}: ${Number(ctx.raw).toFixed(2)}%` },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: c["chart-text"] } },
      y: {
        min,
        max,
        grid: { color: c["chart-grid"] },
        ticks: { color: c["chart-text"], callback: pct },
        border: { display: false },
      },
    },
  };
  return (
    <ChartFrame height={height}>
      <Bar
        aria-label={ariaLabel}
        role="img"
        options={options}
        data={{
          labels,
          datasets: [
            { label: "Baseline YOLOv8n", data: baseline, backgroundColor: c["model-baseline"], borderRadius: 6, maxBarThickness: 44 },
            { label: "PSO-Optimized YOLOv8n", data: pso, backgroundColor: c["model-pso"], borderRadius: 6, maxBarThickness: 44 },
          ],
        }}
      />
    </ChartFrame>
  );
}

export function SingleMetricBar({
  baseline,
  pso,
  min,
  max,
  height = 200,
  ariaLabel,
}: {
  baseline: number;
  pso: number;
  min: number;
  max: number;
  height?: number;
  ariaLabel: string;
}) {
  const c = useTokens();
  if (!c) return <Placeholder height={height} />;
  baseFont();
  const options: ChartOptions<"bar"> = {
    indexAxis: "y",
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: c.foreground,
        callbacks: { label: (ctx) => `${Number(ctx.raw).toFixed(2)}%` },
      },
    },
    scales: {
      x: {
        min,
        max,
        grid: { color: c["chart-grid"] },
        ticks: { color: c["chart-text"], callback: pct },
        border: { display: false },
      },
      y: { grid: { display: false }, ticks: { color: c["chart-text"] } },
    },
  };
  return (
    <ChartFrame height={height}>
      <Bar
        aria-label={ariaLabel}
        role="img"
        options={options}
        data={{
          labels: ["Baseline", "PSO-Optimized"],
          datasets: [
            {
              data: [baseline, pso],
              backgroundColor: [c["model-baseline"], c["model-pso"]],
              borderRadius: 6,
              maxBarThickness: 34,
            },
          ],
        }}
      />
    </ChartFrame>
  );
}

export function SplitDoughnut({
  labels,
  values,
  height = 240,
  ariaLabel,
}: {
  labels: string[];
  values: number[];
  height?: number;
  ariaLabel: string;
}) {
  const c = useTokens();
  if (!c) return <Placeholder height={height} />;
  baseFont();
  const total = values.reduce((a, b) => a + b, 0);
  return (
    <ChartFrame height={height}>
      <Doughnut
        aria-label={ariaLabel}
        role="img"
        options={{
          responsive: true,
          maintainAspectRatio: false,
          cutout: "68%",
          plugins: {
            legend: { position: "bottom", labels: { color: c["chart-text"], usePointStyle: true, boxWidth: 8, padding: 16 } },
            tooltip: {
              backgroundColor: c.foreground,
              callbacks: {
                label: (ctx) =>
                  `${ctx.label}: ${ctx.raw} images (${((Number(ctx.raw) / total) * 100).toFixed(1)}%)`,
              },
            },
          },
        }}
        data={{
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: [c["model-pso"], c.sand, c["model-baseline"]],
              borderColor: c.card,
              borderWidth: 3,
              hoverOffset: 6,
            },
          ],
        }}
      />
    </ChartFrame>
  );
}

export function CountBar({
  labels,
  values,
  height = 260,
  ariaLabel,
  unit = "images",
}: {
  labels: string[];
  values: number[];
  height?: number;
  ariaLabel: string;
  unit?: string;
}) {
  const c = useTokens();
  if (!c) return <Placeholder height={height} />;
  baseFont();
  return (
    <ChartFrame height={height}>
      <Bar
        aria-label={ariaLabel}
        role="img"
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { backgroundColor: c.foreground, callbacks: { label: (ctx) => `${ctx.raw} ${unit}` } },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: c["chart-text"] } },
            y: { beginAtZero: true, grid: { color: c["chart-grid"] }, ticks: { color: c["chart-text"] }, border: { display: false } },
          },
        }}
        data={{
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: [c["model-pso"], c.sand, c["model-baseline"]],
              borderRadius: 8,
              maxBarThickness: 70,
            },
          ],
        }}
      />
    </ChartFrame>
  );
}

export function ConvergenceLine({
  values,
  bestIndex,
  height = 300,
  ariaLabel,
}: {
  values: number[];
  bestIndex: number;
  height?: number;
  ariaLabel: string;
}) {
  const c = useTokens();
  if (!c) return <Placeholder height={height} />;
  baseFont();
  return (
    <ChartFrame height={height}>
      <Line
        aria-label={ariaLabel}
        role="img"
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: c.foreground,
              callbacks: {
                label: (ctx) =>
                  `Best validation fitness ≈ ${Number(ctx.raw).toFixed(2)}%${ctx.dataIndex === bestIndex ? " (best found)" : ""}`,
              },
            },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: c["chart-text"] } },
            y: {
              min: 38,
              max: 45,
              grid: { color: c["chart-grid"] },
              ticks: { color: c["chart-text"], callback: (v) => `${v}%` },
              border: { display: false },
              title: { display: true, text: "Validation mAP@50–95 (approx.)", color: c["chart-text"] },
            },
          },
        }}
        data={{
          labels: values.map((_, i) => `Iteration ${i + 1}`),
          datasets: [
            {
              data: values,
              borderColor: c["model-pso"],
              backgroundColor: c["sage-soft"],
              fill: true,
              tension: 0.25,
              borderWidth: 2.5,
              pointRadius: values.map((_, i) => (i === bestIndex ? 7 : 4)),
              pointBackgroundColor: values.map((_, i) => (i === bestIndex ? c.sand : c["model-pso"])),
              pointBorderColor: c.card,
              pointBorderWidth: 2,
            },
          ],
        }}
      />
    </ChartFrame>
  );
}
