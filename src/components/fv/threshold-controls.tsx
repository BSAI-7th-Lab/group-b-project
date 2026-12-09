import { Info } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { THRESHOLD_MAX, THRESHOLD_MIN } from "@/lib/fabric-data";

function ThresholdRow({
  id,
  label,
  help,
  value,
  onChange,
  disabled,
}: {
  id: string;
  label: string;
  help: string;
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <label id={`${id}-label`} className="text-sm font-semibold text-foreground">
            {label}
          </label>
          <Tooltip>
            <TooltipTrigger
              type="button"
              aria-label={`About ${label}`}
              className="text-muted-foreground hover:text-foreground"
            >
              <Info className="size-3.5" />
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">{help}</TooltipContent>
          </Tooltip>
        </div>
        <span className="rounded-md bg-sage-soft px-2 py-0.5 font-mono text-sm font-semibold text-foreground">
          {value.toFixed(2)}
        </span>
      </div>
      <Slider
        aria-labelledby={`${id}-label`}
        min={THRESHOLD_MIN}
        max={THRESHOLD_MAX}
        step={0.01}
        value={[value]}
        onValueChange={(v) => onChange(Math.round(v[0] * 100) / 100)}
        disabled={disabled}
      />
      <div className="flex justify-between text-[0.7rem] text-muted-foreground">
        <span>{THRESHOLD_MIN.toFixed(2)}</span>
        <span>{THRESHOLD_MAX.toFixed(2)}</span>
      </div>
    </div>
  );
}

export function ThresholdControls({
  conf,
  iou,
  onConf,
  onIou,
  disabled,
}: {
  conf: number;
  iou: number;
  onConf: (v: number) => void;
  onIou: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <TooltipProvider delayDuration={150}>
      <div className="grid gap-6 sm:grid-cols-2">
        <ThresholdRow
          id="conf"
          label="Confidence threshold"
          help="Detections with a confidence score below this value are discarded."
          value={conf}
          onChange={onConf}
          disabled={disabled}
        />
        <ThresholdRow
          id="iou"
          label="IoU threshold"
          help="Overlap threshold used by non-maximum suppression to merge duplicate boxes."
          value={iou}
          onChange={onIou}
          disabled={disabled}
        />
      </div>
    </TooltipProvider>
  );
}
