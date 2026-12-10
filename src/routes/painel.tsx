import { createFileRoute, Outlet, Link, useRouterState, useHydrated } from "@tanstack/react-router";
import { z } from "zod";
import { useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  AudioLines,
  Wallet,
  BookOpen,
  ChartNoAxesCombined,
  Settings,
  ArrowUpRight,
  Menu,
  X,
} from "lucide-react";
import { Brand, LoadError, Missing } from "@/components/fonovox/layout";
import { demoQuery } from "@/lib/demo-query";
import { meta } from "@/lib/demo";
const links = [
  ["/painel", "Dashboard", LayoutDashboard],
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
    const h = meta(
      "Painel demonstrativo",
      "Demonstração comercial com dados fictícios.",
      "/painel",
    );
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
});
function Panel() {
  const hydrated = useHydrated();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  return (
    <div className="admin-shell">
      <aside className={`admin-sidebar ${open ? "is-open" : ""}`}>
        <Link to="/">
          <Brand />
        </Link>
        <span className="sidebar-label">ESPAÇO DE GESTÃO</span>
        <nav aria-label="Painel demonstrativo">
          {links.map(([to, label, Icon]) => (
            <Link
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={path === to || (to === "/painel" && path === "/painel/") ? "active" : ""}
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <span className="admin-avatar">IC</span>
          <div>
            <strong>Inês Cristina</strong>
            <small>Ambiente demonstrativo</small>
          </div>
        </div>
        <Link className="back-site" to="/">
          Voltar ao site <ArrowUpRight size={15} />
        </Link>
      </aside>
      <div className="admin-main">
        <header className="admin-header">
          {hydrated && <button
            className="admin-menu"
            aria-label={open ? "Fechar menu do painel" : "Abrir menu do painel"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>}
          <span>
            FONOVOX <span className="admin-header-divider">/</span> Gestão integrada
          </span>
          <span className="mode-pill">
            <span className="tiny-dot" /> MODO DEMONSTRAÇÃO — DADOS FICTÍCIOS
          </span>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
        <div className="admin-safety">
          Use somente dados fictícios. Esta demonstração não oferece atendimento real ou prontuário
          clínico.
        </div>
      </div>
    </div>
  );
}
