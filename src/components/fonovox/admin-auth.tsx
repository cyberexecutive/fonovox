import { Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, Lock, LogIn, ShieldCheck } from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Brand } from "./layout";

export function AdminAuthGate({
  children,
}: {
  children: (ctx: { email: string; onSignOut: () => Promise<void> }) => ReactNode;
}) {
  const [status, setStatus] = useState<"checking" | "authenticated" | "unauthenticated">(
    "checking",
  );
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
        setStatus(data.session ? "authenticated" : "unauthenticated");
      })
      .catch(() => {
        if (!active) return;
        setSession(null);
        setStatus("unauthenticated");
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setStatus(nextSession ? "authenticated" : "unauthenticated");
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError || !data.session) {
        setError("Não foi possível validar suas credenciais. Confira e-mail e senha.");
        return;
      }
      setSession(data.session);
      setStatus("authenticated");
      setPassword("");
    } catch {
      setError("Não foi possível concluir a autenticação no momento. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setStatus("unauthenticated");
  };

  if (status === "checking") {
    return (
      <div className="auth-shell">
        <div className="auth-card" style={{ textAlign: "center" }}>
          <div className="auth-head" style={{ marginBottom: 0 }}>
            <Brand />
            <span className="auth-badge">
              <ShieldCheck size={14} /> Verificando sessão
            </span>
            <p style={{ marginTop: 14 }}>Confirmando credenciais de acesso administrativo…</p>
          </div>
        </div>
      </div>
    );
  }

  if (status !== "authenticated" || !session) {
    return (
      <div className="auth-shell">
        <section className="auth-card" aria-labelledby="admin-login-heading">
          <div className="auth-head">
            <Link to="/" aria-label="Voltar ao início da Fonovox">
              <Brand />
            </Link>
            <span className="auth-badge">
              <Lock size={13} /> Acesso restrito
            </span>
            <h1 id="admin-login-heading">Painel administrativo</h1>
            <p>Entre com sua conta autorizada para gerenciar a Fonovox.</p>
          </div>

          <form className="auth-form" onSubmit={handleSignIn}>
            <label className="field">
              E-mail
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="nome@fonovox.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="field">
              Senha
              <input
                type="password"
                required
                autoComplete="current-password"
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            {error && (
              <p role="alert" className="error-message" style={{ marginTop: 0 }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="button"
              disabled={submitting}
              style={{ width: "100%", marginTop: 4 }}
            >
              <LogIn size={16} />
              {submitting ? "Entrando…" : "Entrar no painel"}
            </button>
          </form>

          <div className="auth-footer">
            <Link to="/" className="text-link">
              <ArrowLeft size={15} /> Voltar ao site da Fonovox
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <>
      {children({
        email: session.user.email ?? "Administrador",
        onSignOut: handleSignOut,
      })}
    </>
  );
}

