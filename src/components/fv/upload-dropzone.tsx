import { FileImage, ImageUp, RefreshCw, X } from "lucide-react";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { validateImageFile } from "@/lib/api";
import { DEFAULT_MAX_UPLOAD_MB } from "@/lib/fabric-data";
import { formatBytes } from "@/lib/validation";
import { cn } from "@/lib/utils";

export interface SelectedImage {
  file: File;
  url: string;
}

/** Manage an object URL for a selected image, revoking it when replaced. */
export function useSelectedImage() {
  const [image, setImage] = useState<SelectedImage | null>(null);
  useEffect(() => {
    return () => {
      if (image) URL.revokeObjectURL(image.url);
    };
  }, [image]);
  return {
    image,
    set: (file: File | null) => setImage(file ? { file, url: URL.createObjectURL(file) } : null),
  };
}

export function UploadDropzone({
  image,
  onSelect,
  disabled,
  maxMb = DEFAULT_MAX_UPLOAD_MB,
  compact,
}: {
  image: SelectedImage | null;
  onSelect: (file: File | null) => void;
  disabled?: boolean;
  maxMb?: number;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    const err = await validateImageFile(file, maxMb);
    if (err) {
      setError(err);
      toast.error("Image not accepted", { description: err });
      return;
    }
    setError(null);
    onSelect(file);
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    if (disabled) return;
    void handleFile(e.dataTransfer.files?.[0]);
  }

  const openPicker = () => inputRef.current?.click();

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        className="sr-only"
        aria-label="Upload fabric image"
        disabled={disabled}
        onChange={(e) => {
          void handleFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {!image ? (
        <button
          type="button"
          onClick={openPicker}
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          disabled={disabled}
          className={cn(
            "fabric-texture flex w-full flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed border-border bg-background/50 px-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring hover:border-primary/60 hover:bg-sage-soft/50",
            compact ? "py-10" : "py-16",
            dragging && "border-primary bg-sage-soft",
          )}
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-card text-primary shadow-card">
            <ImageUp className="size-6" aria-hidden />
          </span>
          <span>
            <span className="block font-display text-base font-bold text-foreground">
              Drag & drop a fabric image
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">
              or <span className="font-semibold text-primary underline-offset-4 hover:underline">click to browse</span>
            </span>
          </span>
          <span className="text-xs text-muted-foreground">
            JPG, JPEG or PNG · up to {maxMb} MB
          </span>
        </button>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-background/60">
          <div className="fabric-texture flex items-center justify-center bg-muted p-3">
            <img
              src={image.url}
              alt={`Preview of ${image.file.name}`}
              className="max-h-[420px] w-auto max-w-full rounded-md object-contain"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <FileImage className="size-5 shrink-0 text-primary" aria-hidden />
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-foreground">{image.file.name}</div>
                <div className="text-xs text-muted-foreground">{formatBytes(image.file.size)}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={openPicker} disabled={disabled}>
                <RefreshCw /> Replace
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onSelect(null)}
                disabled={disabled}
                aria-label="Remove image"
              >
                <X /> Remove
              </Button>
            </div>
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-2 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
