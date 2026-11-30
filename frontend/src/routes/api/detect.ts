import { createFileRoute } from "@tanstack/react-router";
import {
  corsHeaders,
  errorResponse,
  json,
  parseUpload,
  readInferenceConfig,
  runPrediction,
} from "@/lib/inference-proxy";

export const Route = createFileRoute("/api/detect")({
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
          const upload = await parseUpload(request, cfg, true);
          const result = await runPrediction(cfg, upload, upload.model!);
          return json(result, 200, cors);
        } catch (err) {
          return errorResponse(err, cors);
        }
      },
    },
  },
});
