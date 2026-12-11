import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { DEFAULT_MANAGER_EMAILS } from "./auth";
import type { DemoData } from "./demo";

const ALLOWED_MANAGER_ROLES = new Set(["admin", "manager", "gestor"]);

export function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export async function adminDbClient() {
  if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
    throw new Error("Serviço temporariamente indisponível.");
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

const VERIFIED_EMAIL_PROVIDERS = new Set(["google", "apple", "azure"]);

function hasVerifiedProvider(appMetadata: Record<string, unknown> | null | undefined): boolean {
  if (!appMetadata) return false;
  const list = Array.isArray(appMetadata["providers"]) ? (appMetadata["providers"] as unknown[]) : [];
  return [appMetadata["provider"], ...list].some((p) =>
    VERIFIED_EMAIL_PROVIDERS.has(String(p ?? "").toLowerCase()),
  );
}

export function getServerManagerEmails(): string[] {
  const raw = [process.env["MANAGER_EMAILS"] ?? "", process.env["VITE_MANAGER_EMAILS"] ?? ""]
    .join(",")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);

  return Array.from(new Set([...DEFAULT_MANAGER_EMAILS, ...raw]));
}

export function isManagerClaims(claims: Record<string, unknown> | null | undefined): boolean {
  if (!claims) return false;

  // Only inspect server-controlled app_metadata (never user_metadata)
  const appMetadata =
    claims["app_metadata"] && typeof claims["app_metadata"] === "object"
      ? (claims["app_metadata"] as Record<string, unknown>)
      : null;
  const role = String(appMetadata?.["role"] ?? "")
    .trim()
    .toLowerCase();
  if (ALLOWED_MANAGER_ROLES.has(role)) return true;

  const email = String(claims["email"] ?? "")
    .trim()
    .toLowerCase();
  if (!email || !hasVerifiedProvider(appMetadata)) return false;
  return getServerManagerEmails().includes(email);
}

export async function assertManagerUser(
  userId: string,
  claims?: Record<string, unknown> | null,
): Promise<void> {
  if (!userId) {
    throw new Error("Unauthorized: Sessão administrativa obrigatória.");
  }

  if (process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.auth.admin.getUserById(userId);
    if (error || !data?.user) {
      throw new Error("Unauthorized: Não foi possível validar a conta do gestor.");
    }

    const user = data.user;
    const role = String(user.app_metadata?.["role"] ?? "")
      .trim()
      .toLowerCase();
    if (ALLOWED_MANAGER_ROLES.has(role)) return;

    const email = (user.email ?? "").trim().toLowerCase();
    const verified = (user.identities ?? []).some((i) =>
      VERIFIED_EMAIL_PROVIDERS.has(i.provider.toLowerCase()),
    );
    if (verified && email && getServerManagerEmails().includes(email)) {
      return;
    }

    throw new Error("Forbidden: Acesso restrito a gestores autorizados.");
  }

  if (!isManagerClaims(claims)) {
    throw new Error("Forbidden: Acesso restrito a gestores autorizados.");
  }
}

export async function resolveOptionalManagerRequest(): Promise<{
  isManager: boolean;
  userId: string | null;
}> {
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    const request = getRequest();
    const authHeader = request?.headers?.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { isManager: false, userId: null };
    }

    const token = authHeader.slice(7).trim();
    if (!token || token.split(".").length !== 3) {
      return { isManager: false, userId: null };
    }

    const db = publicClient();
    const { data, error } = await db.auth.getClaims(token);
    if (error || !data?.claims?.sub) {
      return { isManager: false, userId: null };
    }

    const userId = String(data.claims.sub);
    try {
      await assertManagerUser(userId, data.claims as Record<string, unknown>);
      return { isManager: true, userId };
    } catch {
      return { isManager: false, userId };
    }
  } catch {
    return { isManager: false, userId: null };
  }
}

export function sanitizePublicDemoData(data: DemoData): DemoData {
  return {
    services: data.services.filter((s) => s.active),
    clients: [],
    appointments: data.appointments.map((a) => ({
      ...a,
      client_id: null,
    })),
    finances: [],
    posts: data.posts.filter((p) => p.status === "Publicado"),
    settings: data.settings,
  };
}
