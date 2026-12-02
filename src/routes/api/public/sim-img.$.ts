import { createFileRoute } from "@tanstack/react-router";

// Serves simulator images (themes and pieces) from the private storage bucket.
// Only files inside the "temas/" and "pecas/" folders are readable.
export const Route = createFileRoute("/api/public/sim-img/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = (params as { _splat?: string })._splat ?? "";
        if (!/^(temas|pecas)\/[\w.-]+$/.test(path)) return new Response("Not found", { status: 404 });
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("simulador").download(path);
        if (error || !data) return new Response("Not found", { status: 404 });
        const ext = path.split(".").pop()?.toLowerCase();
        const type = ({ png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp" } as Record<string, string>)[ext ?? ""];
        if (!type) return new Response("Not found", { status: 404 });
        return new Response(data, {
          headers: {
            "Content-Type": type,
            "X-Content-Type-Options": "nosniff",
            "Content-Security-Policy": "default-src 'none'; sandbox",
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
