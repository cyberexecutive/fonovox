import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type SocialProvider = "google" | "azure" | "apple";

export type AuthProviderStatus = {
  email: boolean;
  google: boolean;
  azure: boolean;
  apple: boolean;
};

export async function fetchAuthProviderStatus(): Promise<AuthProviderStatus | null> {
  if (typeof window === "undefined") return null;
  const url = import.meta.env["VITE_SUPABASE_URL"];
  const key = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  if (!url || !key) return null;

  try {
    const res = await fetch(`${String(url).replace(/\/+$/, "")}/auth/v1/settings`, {
      headers: { apikey: String(key) },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { external?: Record<string, boolean> };
    const ext = data.external ?? {};
    return {
      email: Boolean(ext["email"]),
      google: Boolean(ext["google"]),
      azure: Boolean(ext["azure"]),
      apple: Boolean(ext["apple"]),
    };
  } catch {
    return null;
  }
}

export const DEFAULT_MANAGER_EMAILS = ["klaw.com@gmail.com"] as const;

export function getManagerEmails(): string[] {
  const configured =
    typeof import.meta !== "undefined" && import.meta.env?.["VITE_MANAGER_EMAILS"]
      ? String(import.meta.env["VITE_MANAGER_EMAILS"])
          .split(",")
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean)
      : [];

  return Array.from(new Set([...DEFAULT_MANAGER_EMAILS, ...configured]));
}

export function isManagerEmail(email: string | null | undefined): boolean {
  const normalized = (email ?? "").trim().toLowerCase();
  if (!normalized) return false;
  return getManagerEmails().includes(normalized);
}

export function isManagerUser(
  user: Pick<User, "email" | "app_metadata"> | null | undefined,
): boolean {
  if (!user) return false;
  if (isManagerEmail(user.email)) return true;
  const role = String(user.app_metadata?.["role"] ?? "").toLowerCase();
  return role === "admin" || role === "manager" || role === "gestor";
}

export function getUserDisplayName(
  user: Pick<User, "email" | "user_metadata"> | null | undefined,
): string {
  if (!user) return "";
  const fullName = String(
    user.user_metadata?.["full_name"] ?? user.user_metadata?.["name"] ?? "",
  ).trim();
  if (fullName) return fullName;
  const emailPrefix = (user.email ?? "").split("@")[0]?.trim();
  return emailPrefix || "Conta Fonovox";
}

export function getUserInitials(
  user: Pick<User, "email" | "user_metadata"> | null | undefined,
): string {
  const name = getUserDisplayName(user);
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "FV";
}

export function getAuthErrorMessage(error: unknown): string {
  const raw =
    typeof error === "string"
      ? error
      : error && typeof error === "object" && "message" in error
        ? String((error as { message: unknown }).message)
        : "";
  const msg = raw.toLowerCase();

  if (msg.includes("invalid login credentials")) {
    return "E-mail ou senha incorretos. Confira seus dados e tente novamente.";
  }
  if (msg.includes("email not confirmed")) {
    return "Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada para ativar a conta.";
  }
  if (msg.includes("user already registered") || msg.includes("already been registered")) {
    return "Este e-mail já possui uma conta cadastrada. Use a aba Entrar para acessar.";
  }
  if (msg.includes("password should be at least")) {
    return "A senha deve ter pelo menos 6 caracteres.";
  }
  if (
    msg.includes("email logins are disabled") ||
    msg.includes("email signups are disabled") ||
    msg.includes("signups not allowed")
  ) {
    return "A autenticação por e-mail está desativada no backend (Lovable Cloud → Auth Settings). Ative Email/Password nas configurações de autenticação do projeto.";
  }
  if (
    msg.includes("provider is not enabled") ||
    msg.includes("unsupported provider") ||
    msg.includes("oauth")
  ) {
    return "Este provedor de login social ainda não está ativado no backend (Lovable Cloud → Auth Settings).";
  }
  if (msg.includes("rate limit") || msg.includes("too many requests")) {
    return "Muitas tentativas em sequência. Aguarde alguns instantes e tente novamente.";
  }
  return "Não foi possível concluir a autenticação. Verifique seus dados e tente novamente.";
}

export function useAuthSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setSession(null);
        setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  const user = session?.user ?? null;

  return {
    session,
    user,
    loading,
    isAuthenticated: Boolean(user),
    isManager: isManagerUser(user),
    signOut,
  };
}
