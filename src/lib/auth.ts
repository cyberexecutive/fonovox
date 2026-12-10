import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import {
  createLovableAuth,
  type OAuthProvider as LovableOAuthProvider,
} from "@lovable.dev/cloud-auth-js";
import { supabase } from "@/integrations/supabase/client";

export type SocialProvider = "google" | "azure" | "apple";

export type AuthProviderStatus = {
  email: boolean;
  google: boolean;
  azure: boolean;
  apple: boolean;
};

const LOVABLE_PROVIDER_MAP: Record<SocialProvider, LovableOAuthProvider> = {
  google: "google",
  azure: "microsoft",
  apple: "apple",
};

const lovableAuth = createLovableAuth();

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

export function isLocalhostOrigin(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}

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

export async function signInWithSocialProvider(
  provider: SocialProvider,
  redirectPath: string,
): Promise<{ redirected?: boolean; error?: string }> {
  const redirectUri =
    typeof window !== "undefined" ? `${window.location.origin}${redirectPath}` : undefined;

  if (!isLocalhostOrigin()) {
    const lovableProvider = LOVABLE_PROVIDER_MAP[provider];
    const result = await lovableAuth.signInWithOAuth(
      lovableProvider,
      redirectUri ? { redirect_uri: redirectUri } : undefined,
    );

    if (result.redirected) {
      return { redirected: true };
    }

    if (result.error) {
      return { error: getAuthErrorMessage(result.error) };
    }

    if (result.tokens) {
      const { error: sessionError } = await supabase.auth.setSession(result.tokens);
      if (sessionError) {
        return { error: getAuthErrorMessage(sessionError) };
      }
      return {};
    }

    return { error: "Não foi possível concluir a autenticação social." };
  }

  const { error: oauthError } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      ...(redirectUri ? { redirectTo: redirectUri } : {}),
      ...(provider === "azure" ? { scopes: "email profile openid" } : {}),
    },
  });

  if (oauthError) {
    return { error: getAuthErrorMessage(oauthError) };
  }
  return { redirected: true };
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
  if (msg.includes("popup was blocked")) {
    return "O navegador bloqueou a janela de login. Permita pop-ups para este site ou abra em uma nova aba.";
  }
  if (msg.includes("sign in was cancelled")) {
    return "Login cancelado antes da conclusão. Tente novamente quando desejar.";
  }
  if (msg.includes("preview mode")) {
    return "Abra o aplicativo em uma nova aba do navegador para concluir este login.";
  }
  if (msg.includes("timed out")) {
    return "O tempo da janela de login expirou. Tente novamente.";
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

    const init = async () => {
      try {
        if (typeof window !== "undefined") {
          const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
          const queryParams = new URLSearchParams(window.location.search);
          const accessToken = hashParams.get("access_token") ?? queryParams.get("access_token");
          const refreshToken = hashParams.get("refresh_token") ?? queryParams.get("refresh_token");

          if (accessToken && refreshToken) {
            await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            const cleanUrl = new URL(window.location.href);
            cleanUrl.hash = "";
            cleanUrl.searchParams.delete("access_token");
            cleanUrl.searchParams.delete("refresh_token");
            cleanUrl.searchParams.delete("state");
            window.history.replaceState({}, document.title, cleanUrl.pathname + cleanUrl.search);
          }
        }

        const { data } = await supabase.auth.getSession();
        if (!active) return;
        setSession(data.session);
      } catch {
        if (!active) return;
        setSession(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    void init();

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
