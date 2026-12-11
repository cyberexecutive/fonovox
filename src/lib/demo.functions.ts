import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { DemoData } from "./demo";
import { filterConfirmedData } from "./fonovox-filters";

export const getDemo = createServerFn({ method: "GET" }).handler(async (): Promise<DemoData> => {
  const { adminDbClient, resolveOptionalManagerRequest, sanitizePublicDemoData } =
    await import("./demo.server");
  const { isManager } = await resolveOptionalManagerRequest();
  const db = await adminDbClient();

  const [services, appointments, posts, settings, clients, finances] = await Promise.all([
    db.from("demo_services").select("*").order("name").limit(300),
    db.from("demo_appointments").select("*").order("date").order("time").limit(300),
    db.from("demo_posts").select("*").order("published_at", { ascending: false }).limit(100),
    db.from("demo_settings").select("*").eq("id", 1).single(),
    isManager
      ? db.from("demo_clients").select("*").order("created_at", { ascending: false }).limit(300)
      : Promise.resolve({ data: [], error: null }),
    isManager
      ? db.from("demo_finances").select("*").order("date", { ascending: false }).limit(300)
      : Promise.resolve({ data: [], error: null }),
  ]);

  for (const r of [services, clients, appointments, finances, posts, settings])
    if (r.error) throw new Error("Não foi possível carregar as informações. Tente novamente.");
  if (!settings.data) throw new Error("Configurações não encontradas.");

  const postRows = (posts.data ?? []).filter((p) => isManager || p.status === "Publicado");
  const paths = postRows
    .map((p) => p.cover_url)
    .filter((p) => p.startsWith("storage:"))
    .map((p) => p.slice(8));
  const signed = paths.length
    ? await db.storage.from("demo-images").createSignedUrls(paths, 3600)
    : null;
  const resolved = postRows.map((p) => ({
    ...p,
    cover_url: p.cover_url.startsWith("storage:")
      ? (signed?.data?.find((s) => s.path === p.cover_url.slice(8))?.signedUrl ?? "")
      : p.cover_url,
    cover_path: p.cover_url,
  }));

  const confirmed = filterConfirmedData({
    services: services.data ?? [],
    clients: clients.data ?? [],
    appointments: appointments.data ?? [],
    finances: finances.data ?? [],
    posts: resolved,
    settings: settings.data,
  });

  return isManager ? confirmed : sanitizePublicDemoData(confirmed);
});

const entity = z.enum(["clients", "services", "appointments", "finances", "posts", "settings"]);
const values = z.record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.null()]));
const schemas = {
  clients: z.object({
    name: z.string().trim().min(2).max(100),
    phone: z.string().max(30),
    email: z.union([z.literal(""), z.email()]),
    birth_date: z.string().nullable().default(null),
  }),
  services: z.object({
    name: z.string().trim().min(2).max(100),
    description: z.string().max(2000),
    duration: z.coerce.number().int().min(1).max(240),
    price: z.coerce.number().min(0),
    active: z.boolean(),
    audience: z.string().max(500).default(""),
    available_days: z
      .string()
      .regex(/^[1-7](,[1-7])*$/)
      .default("1,2,3,4,5"),
  }),
  appointments: z.object({
    client_id: z.uuid().nullable(),
    service_id: z.uuid().nullable(),
    date: z.iso.date(),
    time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
    duration: z.coerce.number().int().min(1).max(240),
    status: z.enum([
      "Pendente",
      "Confirmado",
      "Concluído",
      "Cancelado",
      "Não compareceu",
      "Bloqueado",
    ]),
  }),
  finances: z.object({
    description: z.string().trim().min(2).max(200),
    category: z.string().max(100),
    type: z.enum(["Receita", "Despesa"]),
    amount: z.coerce.number().positive(),
    date: z.iso.date(),
    status: z.enum(["Pago", "Pendente"]),
    method: z.string().max(30),
  }),
  posts: z.object({
    title: z.string().trim().min(3).max(200),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    summary: z.string().max(500),
    content: z.string().max(30000),
    category: z.string().max(100),
    cover_url: z.union([
      z.literal(""),
      z.url(),
      z.string().regex(/^storage:demonstracao\/(?:[a-zA-Z0-9-]+\/)?[a-zA-Z0-9.-]+$/),
    ]),
    status: z.enum(["Rascunho", "Publicado"]),
  }),
  settings: z
    .object({
      name: z.string().min(2).max(100),
      whatsapp: z.string().regex(/^\d{10,15}$|^$/),
      phone: z.string().max(30),
      address: z.string().max(300),
      instagram: z.string().max(200),
      hours: z.string().max(200),
      bio: z.string().max(3000),
      start_hour: z.coerce.number().int().min(0).max(20),
      end_hour: z.coerce.number().int().min(1).max(23),
      available_days: z
        .string()
        .regex(/^[1-7](,[1-7])*$/)
        .default("1,2,3,4,5"),
    })
    .refine((v) => v.end_hour > v.start_hour, "Horário final deve ser posterior ao inicial."),
};

export const saveDemo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ entity, id: z.uuid().optional(), values }))
  .handler(async ({ data, context }) => {
    const { adminDbClient, assertManagerUser } = await import("./demo.server");
    await assertManagerUser(context.userId, context.claims as Record<string, unknown>);
    const db = await adminDbClient();
    const id = data.id ? { id: data.id } : {};
    const run = async () => {
      switch (data.entity) {
        case "clients":
          return db.from("demo_clients").upsert({ ...schemas.clients.parse(data.values), ...id });
        case "services":
          return db.from("demo_services").upsert({ ...schemas.services.parse(data.values), ...id });
        case "appointments":
          return db
            .from("demo_appointments")
            .upsert({ ...schemas.appointments.parse(data.values), ...id });
        case "finances":
          return db.from("demo_finances").upsert({ ...schemas.finances.parse(data.values), ...id });
        case "posts":
          return db.from("demo_posts").upsert({ ...schemas.posts.parse(data.values), ...id });
        case "settings":
          return db.from("demo_settings").upsert({ ...schemas.settings.parse(data.values), id: 1 });
      }
    };
    const { error } = await run();
    if (error)
      throw new Error(
        error.message.includes("ocupado")
          ? "Este horário já está ocupado. Escolha outro horário."
          : "Não foi possível salvar. Verifique os campos e tente novamente.",
      );
    return { ok: true };
  });

export const deleteDemo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      entity: z.enum(["clients", "services", "appointments", "finances", "posts"]),
      id: z.uuid(),
    }),
  )
  .handler(async ({ data, context }) => {
    const { adminDbClient, assertManagerUser } = await import("./demo.server");
    await assertManagerUser(context.userId, context.claims as Record<string, unknown>);
    const db = await adminDbClient();
    const { error } = await db.from(`demo_${data.entity}`).delete().eq("id", data.id);
    if (error)
      throw new Error(
        "Este cadastro está vinculado a um atendimento. Desative-o ou remova os vínculos antes de excluir.",
      );
    return { ok: true };
  });

const ALLOWED_IMAGE_MIME = new Map<string, string>([
  ["image/png", "png"],
  ["image/jpeg", "jpeg"],
  ["image/webp", "webp"],
]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const uploadDemoImage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      mimeType: z.enum(["image/png", "image/jpeg", "image/webp"]),
      base64: z.string().min(1).max(7_000_000),
    }),
  )
  .handler(async ({ data, context }) => {
    const { adminDbClient, assertManagerUser } = await import("./demo.server");
    await assertManagerUser(context.userId, context.claims as Record<string, unknown>);

    const ext = ALLOWED_IMAGE_MIME.get(data.mimeType);
    if (!ext) {
      throw new Error("Use PNG, JPG ou WebP de até 5 MB.");
    }

    const bytes = Buffer.from(data.base64, "base64");
    if (bytes.byteLength === 0 || bytes.byteLength > MAX_IMAGE_BYTES) {
      throw new Error("Use PNG, JPG ou WebP de até 5 MB.");
    }

    const safeOwner = context.userId.replace(/[^a-zA-Z0-9-]/g, "");
    const path = `demonstracao/${safeOwner}/${crypto.randomUUID()}.${ext}`;
    const db = await adminDbClient();
    const { error } = await db.storage.from("demo-images").upload(path, bytes, {
      contentType: data.mimeType,
      upsert: false,
    });
    if (error) {
      throw new Error("Não foi possível enviar a imagem. Tente novamente.");
    }
    return { path: `storage:${path}` };
  });

export const bookDemo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      p_service: z.uuid(),
      p_date: z.iso.date(),
      p_time: z.string().regex(/^\d{2}:\d{2}$/),
      p_name: z.string().trim().min(2).max(100),
      p_phone: z.string().regex(/^[\d\s()+-]{10,25}$/),
      p_email: z.union([z.literal(""), z.email()]),
    }),
  )
  .handler(async ({ data }) => {
    const { adminDbClient } = await import("./demo.server");
    const db = await adminDbClient();
    const { data: id, error } = await db.rpc("demo_book", data);
    if (error) throw new Error(error.message);
    return { id };
  });
