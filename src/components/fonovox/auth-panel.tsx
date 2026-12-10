import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Check, KeyRound, Lock, LogIn, Mail, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  fetchAuthProviderStatus,
  getAuthErrorMessage,
  type AuthProviderStatus,
  type SocialProvider,
} from "@/lib/auth";

type AuthMode = "login" | "signup" | "reset";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.44 1.14-4.06 1.14-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.29v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.39l4-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.61l4 3.1c.94-2.84 3.59-4.95 6.71-4.95Z"
      />
    </svg>
  );
}

function MicrosoftIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.465 2.24-1.225 3.04-.79.83-2.08 1.47-3.18 1.38-.14-1.1.39-2.26 1.14-3.04.8-.84 2.13-1.45 3.265-1.38Zm3.825 16.09c-.56 1.27-.83 1.84-1.56 2.97-1.01 1.56-2.43 3.5-4.19 3.52-1.56.02-1.97-1.02-4.09-1.01-2.12.01-2.57 1.03-4.13 1.01-1.76-.02-3.11-1.77-4.12-3.33-2.83-4.36-3.13-9.48-1.38-12.19 1.24-1.92 3.21-3.05 5.06-3.05 1.88 0 3.06 1.03 4.62 1.03 1.51 0 2.43-1.03 4.6-1.03 1.64 0 3.38.89 4.62 2.43-4.06 2.22-3.4 8.01.57 9.65Z" />
    </svg>
  );
}

export function AuthPanel({
  badge,
  title,
  subtitle,
  redirectPath,
  headerSlot,
  footerSlot,
  defaultMode = "login",
  embedded = false,
}: {
  badge: string;
  title: string;
  subtitle: string;
  redirectPath: string;
  headerSlot?: ReactNode;
  footerSlot?: ReactNode;
  defaultMode?: "login" | "signup";
  embedded?: boolean;
}) {
  const [mode, setMode] = useState<AuthMode>(defaultMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<SocialProvider | null>(null);
  const [providerStatus, setProviderStatus] = useState<AuthProviderStatus | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    void fetchAuthProviderStatus().then((status) => {
      if (active && status) setProviderStatus(status);
    });
    return () => {
      active = false;
    };
  }, []);

  const redirectTo =
    typeof window !== "undefined" ? `${window.location.origin}${redirectPath}` : undefined;

  const providerNames: Record<SocialProvider, string> = {
    google: "Google",
    azure: "Microsoft",
    apple: "Apple",
  };

  const handleOAuth = async (provider: SocialProvider) => {
    setError("");
    setNotice("");
    setOauthLoading(provider);
    try {
      const status = providerStatus ?? (await fetchAuthProviderStatus());
      if (status) setProviderStatus(status);
      if (status && !status[provider]) {
        setError(
          `O login com ${providerNames[provider]} ainda não está ativado no backend (Lovable Cloud → Authentication → Providers).`,
        );
        setOauthLoading(null);
        return;
      }

      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          ...(redirectTo ? { redirectTo } : {}),
          ...(provider === "azure" ? { scopes: "email profile openid" } : {}),
        },
      });
      if (oauthError) {
        setError(getAuthErrorMessage(oauthError));
        setOauthLoading(null);
      }
    } catch (err) {
      setError(getAuthErrorMessage(err));
      setOauthLoading(null);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    setSubmitting(true);

    try {
      const cleanEmail = email.trim();

      if (mode === "reset") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          cleanEmail,
          redirectTo ? { redirectTo } : undefined,
        );
        if (resetError) {
          setError(getAuthErrorMessage(resetError));
          return;
        }
        setNotice(
          "Enviamos um link de redefinição de senha para o seu e-mail. Confira sua caixa de entrada.",
        );
        return;
      }

      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            ...(redirectTo ? { emailRedirectTo: redirectTo } : {}),
            data: {
              full_name: fullName.trim(),
            },
          },
        });
        if (signUpError) {
          setError(getAuthErrorMessage(signUpError));
          return;
        }
        if (!data.session) {
          setNotice(
            "Cadastro realizado! Verifique seu e-mail para confirmar a conta e concluir o acesso.",
          );
          setPassword("");
          return;
        }
        setPassword("");
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (signInError) {
        setError(getAuthErrorMessage(signInError));
        return;
      }
      setPassword("");
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const providers: { id: SocialProvider; label: string; icon: ReactNode }[] = [
    { id: "google", label: "Continuar com Google", icon: <GoogleIcon /> },
    { id: "azure", label: "Continuar com Microsoft", icon: <MicrosoftIcon /> },
    { id: "apple", label: "Continuar com Apple", icon: <AppleIcon /> },
  ];

  return (
    <section
      className={embedded ? "auth-card auth-card-embedded" : "auth-card"}
      aria-labelledby="fonovox-auth-heading"
    >
      <div className="auth-head">
        {headerSlot}
        <span className="auth-badge">
          <Lock size={13} /> {badge}
        </span>
        <h2 id="fonovox-auth-heading">{title}</h2>
        <p>{subtitle}</p>
      </div>

      <div className="auth-tabs" role="tablist" aria-label="Modo de acesso">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          className={mode === "login" ? "active" : ""}
          onClick={() => {
            setMode("login");
            setError("");
            setNotice("");
          }}
        >
          Entrar
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          className={mode === "signup" ? "active" : ""}
          onClick={() => {
            setMode("signup");
            setError("");
            setNotice("");
          }}
        >
          Criar conta
        </button>
      </div>

      {mode !== "reset" && (
        <>
          <div className="oauth-stack">
            {providers.map((item) => (
              <button
                key={item.id}
                type="button"
                className="oauth-button"
                disabled={submitting || oauthLoading !== null}
                onClick={() => handleOAuth(item.id)}
              >
                <span className="oauth-icon">{item.icon}</span>
                <span>{oauthLoading === item.id ? "Redirecionando…" : item.label}</span>
              </button>
            ))}
          </div>

          <div className="auth-divider" aria-hidden="true">
            <span>ou com e-mail</span>
          </div>
        </>
      )}

      <form className="auth-form" onSubmit={handleSubmit}>
        {mode === "signup" && (
          <label className="field">
            Nome completo
            <input
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              placeholder="Seu nome completo"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </label>
        )}

        <label className="field">
          E-mail
          <input
            type="email"
            required
            autoComplete="email"
            placeholder="voce@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        {mode !== "reset" && (
          <label className="field">
            Senha
            <input
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              placeholder={mode === "signup" ? "Mínimo de 6 caracteres" : "Digite sua senha"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}

        {error && (
          <p role="alert" className="error-message" style={{ marginTop: 0 }}>
            {error}
          </p>
        )}

        {notice && (
          <div role="status" className="save-notice" style={{ marginBottom: 0 }}>
            <Check size={16} />
            <span>{notice}</span>
          </div>
        )}

        <button
          type="submit"
          className="button"
          disabled={submitting || oauthLoading !== null}
          style={{ width: "100%", marginTop: 4 }}
        >
          {mode === "signup" ? (
            <>
              <UserPlus size={16} />
              {submitting ? "Criando conta…" : "Criar conta por e-mail"}
            </>
          ) : mode === "reset" ? (
            <>
              <Mail size={16} />
              {submitting ? "Enviando link…" : "Enviar link de recuperação"}
            </>
          ) : (
            <>
              <LogIn size={16} />
              {submitting ? "Entrando…" : "Entrar com e-mail"}
            </>
          )}
        </button>

        <div className="auth-helper-row">
          {mode === "login" ? (
            <button
              type="button"
              className="auth-inline-link"
              onClick={() => {
                setMode("reset");
                setError("");
                setNotice("");
              }}
            >
              <KeyRound size={14} /> Esqueci minha senha
            </button>
          ) : mode === "reset" ? (
            <button
              type="button"
              className="auth-inline-link"
              onClick={() => {
                setMode("login");
                setError("");
                setNotice("");
              }}
            >
              Voltar para entrar
            </button>
          ) : null}
        </div>
      </form>

      {footerSlot && <div className="auth-footer">{footerSlot}</div>}
    </section>
  );
}
