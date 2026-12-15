import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { recommendThemes } from "@/lib/recommendations";

const Input = z.object({
  tipoFesta: z.string().trim().min(2).max(100),
  orcamento: z.enum(["ate-200", "200-400", "400-700", "700-mais"]),
  data: z.string().trim().max(20).optional(),
  detalhes: z.string().trim().max(400).optional(),
});

export const Route = createFileRoute("/api/recomendar")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        if (
          request.headers.get("sec-fetch-site") === "cross-site" ||
          (origin && origin !== new URL(request.url).origin)
        ) {
          return Response.json({ error: "Acesso não autorizado." }, { status: 403 });
        }

        const parsed = Input.safeParse(await request.json().catch(() => null));
        if (!parsed.success) {
          return Response.json({ error: "Dados inválidos." }, { status: 400 });
        }

        return Response.json(recommendThemes(parsed.data));
      },
    },
  },
});
