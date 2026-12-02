import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

async function admin() {
  const { requireAdminSession } = await import("./admin-session.server");
  await requireAdminSession();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

const temaPatch = z.object({ nome: z.string().min(1).max(200), foto_inspiracao: z.string().max(2000) });
const pecaPatch = z.object({
  nome: z.string().min(1).max(200),
  categoria: z.enum(["Mobiliario", "Decoracao", "Baloes"]),
  foto_png: z.string().max(2000),
  camada_z: z.number().int().min(1).max(4),
  storage_path: z.string().max(500).optional().nullable(),
});

export const simCreate = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .discriminatedUnion("table", [
        z.object({ table: z.literal("sim_temas"), row: temaPatch }),
        z.object({ table: z.literal("sim_pecas"), row: pecaPatch }),
      ])
      .parse(d),
  )
  .handler(async ({ data }) => {
    const db = await admin();
    const { error } = await db.from(data.table).insert(data.row as never);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const simUpdate = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .discriminatedUnion("table", [
        z.object({ table: z.literal("sim_temas"), id: z.string().uuid(), patch: temaPatch.partial() }),
        z.object({ table: z.literal("sim_pecas"), id: z.string().uuid(), patch: pecaPatch.partial() }),
      ])
      .parse(d),
  )
  .handler(async ({ data }) => {
    const db = await admin();
    const { error } = await db.from(data.table).update(data.patch as never).eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const simDelete = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({ table: z.enum(["sim_temas", "sim_pecas"]), id: z.string().uuid() })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const db = await admin();
    const { error } = await db.from(data.table).delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// Identify real image files by their signature bytes; the declared type is never trusted.
function detectImage(b: Uint8Array): { ext: string; type: string } | null {
  const at = (i: number, sig: number[]) => sig.every((v, k) => b[i + k] === v);
  if (at(0, [0x89, 0x50, 0x4e, 0x47])) return { ext: "png", type: "image/png" };
  if (at(0, [0xff, 0xd8, 0xff])) return { ext: "jpg", type: "image/jpeg" };
  if (at(0, [0x47, 0x49, 0x46, 0x38])) return { ext: "gif", type: "image/gif" };
  if (at(0, [0x52, 0x49, 0x46, 0x46]) && at(8, [0x57, 0x45, 0x42, 0x50])) return { ext: "webp", type: "image/webp" };
  return null;
}

export const simUpload = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        folder: z.enum(["temas", "pecas"]),
        ext: z.string().regex(/^[a-z0-9]{1,5}$/i),
        contentType: z.string().max(100).optional(),
        base64: z.string().max(28_000_000),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const bytes = Uint8Array.from(atob(data.base64), (c) => c.charCodeAt(0));
    const kind = detectImage(bytes);
    if (!kind) throw new Error("Envie apenas imagens PNG, JPG, WEBP ou GIF.");
    const db = await admin();
    const path = `${data.folder}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${kind.ext}`;
    const { error } = await db.storage
      .from("simulador")
      .upload(path, bytes, { contentType: kind.type });
    if (error) throw new Error(error.message);
    return { path, url: `/api/public/sim-img/${path}` };
  });

export const simRemoveFile = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ path: z.string().max(500) }).parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    await db.storage.from("simulador").remove([data.path]);
    return { ok: true };
  });
