import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronDown,
  Compass,
  Heart,
  Home,
  Lock,
  LogOut,
  Mail,
  X,
} from "lucide-react";
import logo from "@/assets/logo.asset.json";
import { getUserDisplayName, useAuthSession } from "@/lib/auth";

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

          <div className="header-actions" ref={popoverRef}>
            <Link to="/agendamento" className="button small header-book">
              <CalendarDays size={15} />
              Agendar
              <ArrowUpRight size={14} />
            </Link>

            <button
              type="button"
              className="glass-nav-trigger"
              aria-expanded={open}
              aria-haspopup="menu"
              aria-controls="fonovox-explore-menu"
              onClick={() => setOpen((prev) => !prev)}
            >
              <Compass size={16} className="trigger-icon" />
              <span>Explorar</span>
              <ChevronDown size={15} className="trigger-chevron" />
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
              <span>Explorar a Fonovox</span>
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
                <small>{adminNavItem.subtitle}</small>
              </span>
              <ArrowUpRight size={15} />
            </Link>
          </nav>
        </div>
      )}

      <main>{children}</main>

      <footer className="site-footer">
        <div className="footer-top">
          <div>
            <Brand />
            <p>
              Escuta que acolhe.
              <br />
              Cuidado que transforma.
            </p>
          </div>
          <div>
            <h3>Navegação</h3>
            <div className="footer-links">
              <Link to="/">Início</Link>
              <Link to="/a-fonovox">A Fonovox</Link>
              <Link to="/especialidades">Especialidades</Link>
              <Link to="/blog">Blog</Link>
            </div>
          </div>
          <div>
            <h3>Atendimento</h3>
            <p>O primeiro passo para o cuidado começa com uma conversa.</p>
            <div className="footer-links" style={{ marginTop: 14 }}>
              <Link to="/agendamento" className="text-link">
                Agendar consulta <ArrowUpRight size={15} />
              </Link>
              <Link to="/contato" className="text-link">
                Fale com a Fonovox <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Fonovox — Fonoaudiologia Integrada.</span>
          <Link to="/painel" className="footer-admin-link">
            <Lock size={13} /> Painel administrativo <ArrowUpRight size={13} />
          </Link>
        </div>
      </footer>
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

export function ContactCTA() {
  return (
    <section className="contact-cta section-width">
      <div className="cta-decoration" aria-hidden="true">
        <Heart size={28} strokeWidth={1.6} />
      </div>
      <div>
        <span className="eyebrow">
          <span className="eyebrow-dot" /> ATENDIMENTO PERSONALIZADO
        </span>
        <h2>Estamos aqui para ouvir você.</h2>
        <p>Conheça um cuidado fonoaudiológico que respeita a sua história e o seu tempo.</p>
      </div>
      <div className="contact-cta-actions">
        <Link to="/agendamento" className="button">
          Agendar consulta <ArrowUpRight size={17} />
        </Link>
        <Link to="/contato" className="button outline">
          Contato
        </Link>
      </div>
    </section>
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
