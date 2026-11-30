import { createFileRoute } from "@tanstack/react-router";
import { MODEL_IDS, type ModelId } from "@/lib/fabric-data";
import type { CompareEntry } from "@/lib/detection-types";
import {
  ApiError,
  corsHeaders,
  errorResponse,
  json,
  parseUpload,
  readInferenceConfig,
  runPrediction,
} from "@/lib/inference-proxy";

export const Route = createFileRoute("/api/compare")({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => {
        const cors = corsHeaders(request, readInferenceConfig(process.env));
        return new Response(null, { status: cors === null ? 403 : 204, headers: cors ?? {} });
      },
      POST: async ({ request }) => {
        const cfg = readInferenceConfig(process.env);
        const cors = corsHeaders(request, cfg);
        if (cors === null) return json({ error: "Origin not allowed." }, 403);
        try {
          const upload = await parseUpload(request, cfg, false);
          const settled = await Promise.allSettled(
            MODEL_IDS.map((id) => runPrediction(cfg, upload, id)),
          );
          // If every model failed because the service is down, surface that as one error.
          if (settled.every((s) => s.status === "rejected")) {
            const first = (settled[0] as PromiseRejectedResult).reason;
            throw first instanceof ApiError ? first : new ApiError(500, "Comparison failed.");
          }
          const results = {} as Record<ModelId, CompareEntry>;
          MODEL_IDS.forEach((id, i) => {
            const s = settled[i];
            results[id] =
              s.status === "fulfilled"
                ? { ok: true, result: s.value }
                : {
                    ok: false,
                    error: s.reason instanceof ApiError ? s.reason.message : "Detection failed.",
                  };
          });
          return json({ settings: { conf: upload.conf, iou: upload.iou }, results }, 200, cors);
        } catch (err) {
          return errorResponse(err, cors);
        }
      },
    },
  },
});
