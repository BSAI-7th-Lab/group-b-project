import { useQuery } from "@tanstack/react-query";
import { getHealth } from "@/lib/api";
import { cn } from "@/lib/utils";

export const healthQueryOptions = {
  queryKey: ["health"],
  queryFn: getHealth,
  refetchInterval: 30_000,
  retry: false,
} as const;

export function useHealth() {
  return useQuery(healthQueryOptions);
}

export function ServiceStatus({ className }: { className?: string }) {
  const { data, isPending, isError } = useHealth();
  const state = isPending ? "checking" : isError ? "offline" : data.inference;
  const label =
    state === "online"
      ? "Model service online"
      : state === "not_configured"
        ? "Model service not connected"
        : state === "checking"
          ? "Checking model service…"
          : "Model service offline";
  const dot =
    state === "online" ? "bg-success" : state === "checking" ? "bg-sand" : "bg-destructive";
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-card",
        className,
      )}
      title={
        state === "online"
          ? `Loaded: ${data?.models_loaded.join(", ") || "models ready"}`
          : "Detection needs the Python inference service to be running and connected."
      }
    >
      <span className="relative flex size-2">
        {state === "online" && (
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
        )}
        <span className={cn("relative inline-flex size-2 rounded-full", dot)} />
      </span>
      {label}
    </div>
  );
}
