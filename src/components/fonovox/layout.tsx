import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowUpRight, CalendarDays, Menu, X, Heart, ArrowRight } from "lucide-react";
import logo from "@/assets/logo.asset.json";
export const nav = [
  ["/", "Início"],
  ["/sobre-ines", "Sobre a Inês"],
  ["/a-fonovox", "A Fonovox"],
  ["/especialidades", "Especialidades"],
  ["/blog", "Blog"],
  ["/contato", "Contato"],
] as const;
export function Brand() {
  return (
    <span className="brand">
      <img src={logo.url} width="64" height="64" alt="Símbolo oficial da Fonovox" />
      <span>
        <strong>Fonovox</strong>
        <small>FONOAUDIOLOGIA INTEGRADA</small>
      </span>
    </span>
  );
}
export function PublicLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <>
      <div className="top-note">
        <span className="tiny-dot" /> Um novo olhar para a sua comunicação{" "}
        <span className="top-note-divider">|</span> Cuidado humano, em cada detalhe.
      </div>
      <header className="site-header">
        <Link to="/" aria-label="Fonovox — início">
          <Brand />
        </Link>
        <nav className="desktop-nav" aria-label="Navegação principal">
          {nav.map(([to, label]) => (
            <Link key={to} to={to} className={pathname === to ? "active" : ""}>
              {label}
            </Link>
          ))}
        </nav>
        <Link to="/agendamento" className="button small header-book">
          <CalendarDays size={16} /> Agendar consulta <ArrowUpRight size={15} />
        </Link>
        {ready && (
          <button
            className="menu-toggle"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        )}
      </header>
      {open && (
        <nav className="mobile-nav" aria-label="Navegação móvel">
          {nav.map(([to, label]) => (
            <Link key={to} to={to} onClick={() => setOpen(false)}>
              {label}
            </Link>
          ))}
          <Link to="/agendamento" onClick={() => setOpen(false)}>
            Agendar consulta
          </Link>
        </nav>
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
            <h3>Explore a Fonovox</h3>
            {nav.slice(1, 5).map(([to, label]) => (
              <Link key={to} to={to}>
                {label}
              </Link>
            ))}
          </div>
          <div>
            <h3>Vamos conversar?</h3>
            <p>O primeiro passo é ser ouvido.</p>
            <Link to="/contato" className="text-link">
              Entre em contato <ArrowUpRight size={16} />
            </Link>
            <Link to="/agendamento" className="text-link">
              Agende seu encontro <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Fonovox. Fonoaudiologia Integrada.</span>
          <Link to="/painel" className="demo-access">
            Acessar demonstração <ArrowUpRight size={13} />
          </Link>
        </div>
        <p className="demo-footnote">
          MODO DEMONSTRAÇÃO — DADOS FICTÍCIOS · Não informe dados reais de pacientes.
        </p>
      </footer>
    </>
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
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
export function ContactCTA() {
  return (
    <section className="contact-cta section-width">
      <div className="cta-decoration">
        <Heart size={52} />
      </div>
      <div>
        <span className="eyebrow">O PRIMEIRO PASSO COMEÇA COM UMA CONVERSA</span>
        <h2>Estamos aqui para ouvir você.</h2>
        <p>Conheça um cuidado que respeita a sua história e o seu tempo.</p>
      </div>
      <Link to="/agendamento" className="button">
        Agendar meu encontro <ArrowUpRight size={18} />
      </Link>
    </section>
  );
}
export function LoadError() {
  return (
    <div className="page-intro">
      <h1>Não foi possível carregar</h1>
      <p>Verifique sua conexão e atualize a página para tentar novamente.</p>
      <Link to="/">Voltar ao início</Link>
    </div>
  );
}
export function Missing() {
  return (
    <div className="page-intro">
      <h1>Conteúdo não encontrado</h1>
      <Link to="/">Voltar ao início</Link>
    </div>
  );
}
