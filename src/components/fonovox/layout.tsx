import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  AudioLines,
  BookOpen,
  Building2,
  CalendarDays,
  HelpCircle,
  Home,
  Lock,
  LogOut,
  Mail,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import logo from "@/assets/logo.asset.json";
import { getUserDisplayName, useAuthSession } from "@/lib/auth";
import { FooterDialog, type FooterDialogKind } from "./footer-dialogs";

export const headerNavItems = [
  { to: "/", label: "Início" },
  { to: "/a-fonovox", label: "A Fonovox" },
  { to: "/especialidades", label: "Especialidades" },
  { to: "/blog", label: "Blog" },
] as const;

export const navItems = [
  {
    to: "/",
    label: "Início",
    subtitle: "Visão geral da Fonovox",
    icon: Home,
  },
  {
    to: "/a-fonovox",
    label: "A Fonovox",
    subtitle: "Nossa clínica e Inês Cristina",
    icon: Building2,
  },
  {
    to: "/especialidades",
    label: "Especialidades",
    subtitle: "Áreas de atuação",
    icon: AudioLines,
  },
  {
    to: "/agendamento",
    label: "Agendamento",
    subtitle: "Solicite um horário",
    icon: CalendarDays,
  },
  {
    to: "/blog",
    label: "Blog",
    subtitle: "Artigos e orientações",
    icon: BookOpen,
  },
  {
    to: "/contato",
    label: "Contato",
    subtitle: "Canais de atendimento",
    icon: Mail,
  },
] as const;

export const adminNavItem = {
  to: "/painel",
  label: "Painel administrativo",
  subtitle: "Acesso restrito à gestão",
  icon: Lock,
} as const;

export function Brand() {
  const [src, setSrc] = useState(logo.url);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0 && src !== "/favicon.png") {
      setSrc("/favicon.png");
    }
  }, [src]);

  return (
    <span className="brand">
      <span className="brand-mark">
        <img
          ref={imgRef}
          src={src}
          width="48"
          height="48"
          alt="Símbolo oficial da Fonovox"
          onError={() => {
            if (src !== "/favicon.png") setSrc("/favicon.png");
          }}
        />
      </span>
      <span>
        <strong>Fonovox</strong>
        <small>FONOAUDIOLOGIA INTEGRADA</small>
      </span>
    </span>
  );
}

function isRouteActive(pathname: string, to: string): boolean {
  if (to === "/") return pathname === "/";
  return pathname === to || pathname.startsWith(`${to}/`);
}

export function PublicLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [footerDialog, setFooterDialog] = useState<FooterDialogKind>(null);
  const [isMobile, setIsMobile] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, isAuthenticated, isManager, signOut } = useAuthSession();

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 820px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onPointerDown = (e: MouseEvent) => {
      if (!isMobile && popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open, isMobile]);

  const AdminIcon = adminNavItem.icon;

  return (
    <div className="public-shell">
      <div className="site-header-wrap">
        <header className="site-header">
          <Link to="/" aria-label="Fonovox — página inicial">
            <Brand />
          </Link>

          <nav className="header-nav" aria-label="Navegação principal">
            {headerNavItems.map((item) => {
              const active = isRouteActive(pathname, item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`header-nav-link ${active ? "active" : ""}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="header-actions" ref={popoverRef}>
            <Link to="/agendamento" className="button small header-book">
              <CalendarDays size={15} />
              Agendar
              <ArrowUpRight size={14} />
            </Link>

            <button
              type="button"
              className="glass-nav-trigger"
              aria-label={open ? "Fechar menu" : "Abrir menu"}
              aria-expanded={open}
              aria-haspopup="menu"
              aria-controls="fonovox-explore-menu"
              onClick={() => setOpen((prev) => !prev)}
            >
              {open ? (
                <X size={16} className="trigger-icon" />
              ) : (
                <Menu size={16} className="trigger-icon" />
              )}
              <span>Menu</span>
            </button>

            {open && !isMobile && (
              <nav
                id="fonovox-explore-menu"
                className="nav-popover"
                aria-label="Menu de navegação Fonovox"
              >
                <span className="nav-popover-label">Navegação</span>
                {isAuthenticated && user && (
                  <div className="popover-account">
                    <div className="popover-account-meta">
                      <strong>{getUserDisplayName(user)}</strong>
                      <small>{user.email}</small>
                    </div>
                    <button
                      type="button"
                      className="popover-signout"
                      onClick={() => {
                        void signOut();
                        setOpen(false);
                      }}
                    >
                      <LogOut size={12} /> Sair
                    </button>
                  </div>
                )}
                <div className="nav-popover-list">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = isRouteActive(pathname, item.to);
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`nav-popover-item ${active ? "active" : ""}`}
                        onClick={() => setOpen(false)}
                      >
                        <span className="nav-popover-icon">
                          <Icon size={16} />
                        </span>
                        <span className="nav-popover-meta">
                          <strong>{item.label}</strong>
                          <small>{item.subtitle}</small>
                        </span>
                      </Link>
                    );
                  })}
                </div>
                <div className="nav-popover-divider" />
                <Link
                  to={adminNavItem.to}
                  className={`nav-popover-item is-admin ${isRouteActive(pathname, adminNavItem.to) ? "active" : ""}`}
                  onClick={() => setOpen(false)}
                >
                  <span className="nav-popover-icon">
                    <AdminIcon size={16} />
                  </span>
                  <span className="nav-popover-meta">
                    <strong>{adminNavItem.label}</strong>
                    <small>{isManager ? "Acesso de gestor liberado" : adminNavItem.subtitle}</small>
                  </span>
                  <ArrowUpRight size={15} />
                </Link>
              </nav>
            )}
          </div>
        </header>
      </div>

      {open && isMobile && (
        <div
          className="mobile-sheet-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <nav
            id="fonovox-explore-menu"
            className="mobile-sheet"
            aria-label="Menu de navegação móvel"
          >
            <div className="mobile-sheet-head">
              <span>Menu Fonovox</span>
              <button
                type="button"
                className="icon-button"
                aria-label="Fechar menu"
                onClick={() => setOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            {isAuthenticated && user && (
              <div className="popover-account">
                <div className="popover-account-meta">
                  <strong>{getUserDisplayName(user)}</strong>
                  <small>{user.email}</small>
                </div>
                <button
                  type="button"
                  className="popover-signout"
                  onClick={() => {
                    void signOut();
                    setOpen(false);
                  }}
                >
                  <LogOut size={12} /> Sair
                </button>
              </div>
            )}
            <div className="nav-popover-list">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(pathname, item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`nav-popover-item ${active ? "active" : ""}`}
                    onClick={() => setOpen(false)}
                  >
                    <span className="nav-popover-icon">
                      <Icon size={17} />
                    </span>
                    <span className="nav-popover-meta">
                      <strong>{item.label}</strong>
                      <small>{item.subtitle}</small>
                    </span>
                  </Link>
                );
              })}
            </div>
            <div className="nav-popover-divider" />
            <Link
              to={adminNavItem.to}
              className={`nav-popover-item is-admin ${isRouteActive(pathname, adminNavItem.to) ? "active" : ""}`}
              onClick={() => setOpen(false)}
            >
              <span className="nav-popover-icon">
                <AdminIcon size={17} />
              </span>
              <span className="nav-popover-meta">
                <strong>{adminNavItem.label}</strong>
                <small>{isManager ? "Acesso de gestor liberado" : adminNavItem.subtitle}</small>
              </span>
              <ArrowUpRight size={15} />
            </Link>
          </nav>
        </div>
      )}

      <main>{children}</main>

      <footer className="site-footer">
        <div className="footer-bar">
          <div className="footer-brand-copy">
            <Link to="/" aria-label="Fonovox — página inicial">
              <Brand />
            </Link>
            <span className="footer-rights">
              © {new Date().getFullYear()} Fonovox. Todos os direitos reservados.
            </span>
          </div>

          <div className="footer-right-group">
            <div className="footer-credit">
              <img
                src="/cyber-executive-badge.png"
                width={22}
                height={22}
                alt="Selo Cyber Executive"
                className="footer-credit-badge"
                loading="lazy"
              />
              <span>
                by <strong>Cyber Executive | Web Solutions</strong>
              </span>
            </div>

            <div className="footer-legal-actions">
              <button
                type="button"
                className="footer-pill-link"
                onClick={() => setFooterDialog("faq")}
              >
                <HelpCircle size={14} /> FAQ
              </button>
              <button
                type="button"
                className="footer-pill-link"
                onClick={() => setFooterDialog("lgpd")}
              >
                <ShieldCheck size={14} /> LGPD e Privacidade
              </button>
            </div>
          </div>
        </div>
      </footer>

      <FooterDialog kind={footerDialog} onClose={() => setFooterDialog(null)} />
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="page-intro">
      <span className="eyebrow">
        <span className="eyebrow-dot" /> {eyebrow}
      </span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}

export function LoadError() {
  return (
    <div className="section-width" style={{ paddingBlock: 72 }}>
      <div className="empty-glass-card">
        <h2>Não foi possível carregar</h2>
        <p>Verifique sua conexão e atualize a página para tentar novamente.</p>
        <Link to="/" className="button">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}

export function Missing() {
  return (
    <div className="section-width" style={{ paddingBlock: 72 }}>
      <div className="empty-glass-card">
        <h2>Conteúdo não encontrado</h2>
        <p>O conteúdo solicitado não está disponível no momento.</p>
        <Link to="/" className="button">
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}
