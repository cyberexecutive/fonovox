import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, CalendarDays, LogOut, ShieldAlert, ShieldCheck } from "lucide-react";
import { getUserDisplayName, getUserInitials, useAuthSession } from "@/lib/auth";
import { AuthPanel } from "./auth-panel";
import { Brand } from "./layout";

export function AdminAuthGate({
  children,
}: {
  children: (ctx: {
    email: string;
    displayName: string;
    initials: string;
    onSignOut: () => Promise<void>;
  }) => ReactNode;
}) {
  const { user, loading, isAuthenticated, isManager, signOut } = useAuthSession();
  const queryClient = useQueryClient();
  const syncedUserRef = useRef<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && isManager && user?.id && syncedUserRef.current !== user.id) {
      syncedUserRef.current = user.id;
      void queryClient.invalidateQueries({ queryKey: ["fonovox-demo"] });
    } else if (!isAuthenticated) {
      syncedUserRef.current = null;
    }
  }, [isAuthenticated, isManager, user?.id, queryClient]);

  if (loading) {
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

  if (!isAuthenticated || !user) {
    return (
      <div className="auth-shell">
        <AuthPanel
          badge="Acesso do gestor"
          title="Painel administrativo"
          subtitle="Entre com sua conta autorizada via Google, Microsoft, Apple ou e-mail e senha."
          redirectPath="/painel"
          headerSlot={
            <Link to="/" aria-label="Voltar ao início da Fonovox">
              <Brand />
            </Link>
          }
          footerSlot={
            <Link to="/" className="text-link">
              <ArrowLeft size={15} /> Voltar ao site da Fonovox
            </Link>
          }
        />
      </div>
    );
  }

  if (!isManager) {
    return (
      <div className="auth-shell">
        <section className="auth-card" style={{ textAlign: "center" }}>
          <div className="auth-head" style={{ marginBottom: 18 }}>
            <Link to="/" aria-label="Voltar ao início da Fonovox">
              <Brand />
            </Link>
            <span className="auth-badge" style={{ color: "var(--bordeaux)" }}>
              <ShieldAlert size={14} /> Permissão restrita
            </span>
            <h2>Acesso exclusivo para gestores</h2>
            <p>
              Você está conectado como <strong>{user.email}</strong>, que possui perfil de cliente.
              Para agendar consultas, utilize a área de agendamento.
            </p>
          </div>

          <div className="form-actions" style={{ justifyContent: "center", marginTop: 12 }}>
            <Link to="/agendamento" className="button">
              <CalendarDays size={16} /> Ir para Agendamento
            </Link>
            <button type="button" className="button outline" onClick={signOut}>
              <LogOut size={16} /> Trocar conta
            </button>
          </div>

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
        email: user.email ?? "",
        displayName: getUserDisplayName(user),
        initials: getUserInitials(user),
        onSignOut: signOut,
      })}
    </>
  );
}
