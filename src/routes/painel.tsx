import { createFileRoute, Link, Outlet, useHydrated, useRouterState } from "@tanstack/react-router";
import { z } from "zod";
import { useState } from "react";
import {
  ArrowUpRight,
  AudioLines,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { Brand, LoadError, Missing } from "@/components/fonovox/layout";
import { AdminAuthGate } from "@/components/fonovox/admin-auth";
import { demoQuery } from "@/lib/demo-query";
import { meta } from "@/lib/demo";

const links = [
  ["/painel", "Dashboard", LayoutDashboard],
  ["/painel/atendimentos", "Atendimentos", ClipboardList],
  ["/painel/agenda", "Agenda", CalendarDays],
  ["/painel/clientes", "Clientes", Users],
  ["/painel/servicos", "Serviços", AudioLines],
  ["/painel/financeiro", "Financeiro", Wallet],
  ["/painel/blog", "Blog", BookOpen],
  ["/painel/relatorios", "Relatórios", ChartNoAxesCombined],
  ["/painel/configuracoes", "Configurações", Settings],
] as const;

export const Route = createFileRoute("/painel")({
  validateSearch: z.object({
    q: z.string().optional(),
    date: z.string().optional(),
    view: z.string().optional(),
    start: z.string().optional(),
    end: z.string().optional(),
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(demoQuery()),
  component: Panel,
  errorComponent: LoadError,
  notFoundComponent: Missing,
  head: () => {
    const h = meta("Painel administrativo", "Gestão integrada da Fonovox.", "/painel");
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
});

function Panel() {
  const hydrated = useHydrated();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);

  return (
    <AdminAuthGate>
      {({ email, displayName, initials, onSignOut }) => (
        <div className="admin-shell">
          <aside className={`admin-sidebar ${open ? "is-open" : ""}`}>
            <Link to="/" onClick={() => setOpen(false)}>
              <Brand />
            </Link>
            <span className="sidebar-label">GESTÃO FONOVOX</span>
            <nav aria-label="Navegação do painel administrativo">
              {links.map(([to, label, Icon]) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  className={
                    path === to || (to === "/painel" && path === "/painel/") ? "active" : ""
                  }
                >
                  <Icon size={18} />
                  {label}
                </Link>
              ))}
            </nav>
            <div className="sidebar-bottom">
              <span className="admin-avatar">{initials}</span>
              <div>
                <strong>{displayName}</strong>
                <small title={email}>{email}</small>
              </div>
            </div>
            <div className="sidebar-actions">
              <Link className="back-site" to="/">
                Voltar ao site <ArrowUpRight size={15} />
              </Link>
              <button type="button" className="logout-btn" onClick={onSignOut}>
                Sair do painel <LogOut size={15} />
              </button>
            </div>
          </aside>

          <div className="admin-main">
            <header className="admin-header">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {hydrated && (
                  <button
                    type="button"
                    className="admin-menu"
                    aria-label={open ? "Fechar menu do painel" : "Abrir menu do painel"}
                    onClick={() => setOpen(!open)}
                  >
                    {open ? <X size={18} /> : <Menu size={18} />}
                  </button>
                )}
                <span>
                  FONOVOX <span className="admin-header-divider">/</span> Gestão integrada
                </span>
              </div>
              <span className="admin-status-pill">
                <span className="admin-status-dot" /> Gestor autenticado
              </span>
            </header>

            <div className="admin-content">
              <Outlet />
            </div>
          </div>
        </div>
      )}
    </AdminAuthGate>
  );
}
