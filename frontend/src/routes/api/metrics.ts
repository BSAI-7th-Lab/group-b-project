import { createFileRoute } from "@tanstack/react-router";
import { EVALUATION_CONTEXT, MODELS } from "@/lib/fabric-data";
import { corsHeaders, json, readInferenceConfig } from "@/lib/inference-proxy";

export const Route = createFileRoute("/api/metrics")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const cfg = readInferenceConfig(process.env);
        const cors = corsHeaders(request, cfg);
        if (cors === null) return json({ error: "Origin not allowed." }, 403);
        return json(
          {
            unit: "percent",
            evaluation: {
              test_images: EVALUATION_CONTEXT.testImages,
              annotated_instances: EVALUATION_CONTEXT.annotatedInstances,
              same_test_set: true,
            },
            models: {
              baseline: MODELS.baseline.metrics,
              pso: MODELS.pso.metrics,
            },
          },
          200,
          cors,
        );
      },
    },
  },
});
