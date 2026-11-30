import { createFileRoute } from "@tanstack/react-router";
import { MODELS, MODEL_IDS } from "@/lib/fabric-data";
import { corsHeaders, json, readInferenceConfig } from "@/lib/inference-proxy";

export const Route = createFileRoute("/api/models")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const cfg = readInferenceConfig(process.env);
        const cors = corsHeaders(request, cfg);
        if (cors === null) return json({ error: "Origin not allowed." }, 403);
        return json(
          {
            models: MODEL_IDS.map((id) => {
              const m = MODELS[id];
              return {
                id: m.id,
                name: m.name,
                description: m.description,
                epochs: m.epochs,
                optimizer: m.optimizer,
                test_map50: m.metrics.map50,
              };
            }),
          },
          200,
          cors,
        );
      },
    },
  },
});
