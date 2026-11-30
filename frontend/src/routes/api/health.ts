import { createFileRoute } from "@tanstack/react-router";
import { checkInferenceHealth, corsHeaders, json, readInferenceConfig } from "@/lib/inference-proxy";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const cfg = readInferenceConfig(process.env);
        const cors = corsHeaders(request, cfg);
        if (cors === null) return json({ error: "Origin not allowed." }, 403);
        const health = await checkInferenceHealth(cfg);
        return json(
          {
            server: "ok",
            inference: health.state,
            models_loaded: health.models,
            max_upload_mb: cfg.maxUploadMb,
          },
          200,
          cors,
        );
      },
    },
  },
});
