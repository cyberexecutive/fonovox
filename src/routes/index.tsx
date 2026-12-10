import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  CalendarDays,
  Check,
  Heart,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { ContactCTA, LoadError, Missing, PublicLayout } from "@/components/fonovox/layout";
import { Articles, Services } from "@/components/fonovox/content";
import { demoQuery } from "@/lib/demo-query";
import { meta } from "@/lib/demo";
import ines from "@/assets/ines.asset.json";
import banner from "@/assets/institucional.asset.json";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(demoQuery()),
  component: Index,
  errorComponent: LoadError,
  notFoundComponent: Missing,
  head: () =>
    meta(
      "Fonoaudiologia Integrada",
      "Fonovox — Fonoaudiologia Integrada. Escuta que acolhe e cuidado humano para a sua comunicação.",
      "/",
    ),
});

function Index() {
  const { data } = useSuspenseQuery(demoQuery());
  const activeServices = data.services.filter((s) => s.active);
  const publishedPosts = data.posts.filter((p) => p.status === "Publicado");

  return (
    <PublicLayout>
      <section className="home-hero section-width">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="eyebrow-dot" /> FONOVOX · FONOAUDIOLOGIA INTEGRADA
          </span>
          <h1>
            Escuta que acolhe.
            <br />
            Cuidado que <span>transforma.</span>
          </h1>
          <p>
            Na Fonovox, cada voz carrega uma história. Unimos ciência, sensibilidade e atenção
            individualizada para cuidar da sua comunicação com clareza e acolhimento.
          </p>
          <div className="hero-actions">
            <Link to="/agendamento" className="button">
              <CalendarDays size={17} /> Agendar consulta <ArrowUpRight size={17} />
            </Link>
            <Link to="/a-fonovox" className="button outline">
              Conheça a Fonovox <ArrowRight size={16} />
            </Link>
          </div>
          <div className="hero-trust">
            <span className="trust-icon">
              <Heart size={18} />
            </span>
            <div>
              <strong>Mais que comunicar. Conectar.</strong>
              <span>Um atendimento pensado para você, em cada detalhe.</span>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="portrait-frame">
            <img
              src={ines.url}
              alt="Inês Cristina, profissional responsável pela Fonovox"
              width={768}
              height={841}
              fetchPriority="high"
            />
            <div className="portrait-caption">
              <div className="portrait-caption-left">
                <span className="caption-line" />
                <div>
                  <strong>Inês Cristina</strong>
                  <span>Profissional responsável · Fonovox</span>
                </div>
              </div>
            </div>
          </div>

          <div className="floating-note">
            <span className="floating-icon">
              <Sparkles size={18} strokeWidth={1.6} />
            </span>
            <span>
              Ciência, sensibilidade
              <br />
              <strong>e escuta atenta.</strong>
            </span>
          </div>
        </div>
      </section>

      <section className="values-strip section-width" aria-label="Pilares da Fonovox">
        <div className="values-grid">
          {[
            [Heart, "Acolhimento humano", "Você no centro de cada encontro"],
            [AudioLines, "Olhar integrado", "Cada detalhe da comunicação importa"],
            [ShieldCheck, "Cuidado individualizado", "Respeito à sua história e ao seu tempo"],
            [Sparkles, "Ciência e sensibilidade", "Conhecimento aliado à presença clínica"],
          ].map(([Icon, title, text]) => {
            const I = Icon as typeof Heart;
            return (
              <div className="value-item" key={String(title)}>
                <span className="value-icon">
                  <I size={20} strokeWidth={1.6} />
                </span>
                <div>
                  <strong>{String(title)}</strong>
                  <span>{String(text)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {activeServices.length > 0 && (
        <section className="section-width section-block">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" /> ESPECIALIDADES
              </span>
              <h2>Áreas de cuidado na Fonovox.</h2>
              <p>Atendimento estruturado para diferentes necessidades da comunicação.</p>
            </div>
            <Link to="/especialidades" className="text-link">
              Ver todas as especialidades <ArrowUpRight size={16} />
            </Link>
          </div>
          <Services data={data} />
        </section>
      )}

      <section className="about-home section-width">
        <div className="brand-story">
          <div className="brand-story-media">
            <img
              src={banner.url}
              width={1920}
              height={720}
              alt="Identidade oficial Fonovox — Fonoaudiologia Integrada"
              loading="lazy"
            />
          </div>
          <div className="brand-story-body">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> NOSSA ESSÊNCIA
            </span>
            <h3>Onde cada história encontra sua voz.</h3>
            <p>Um espaço pensado para escuta qualificada, conexão e acompanhamento contínuo.</p>
            <span className="story-rule" />
          </div>
        </div>

        <div className="about-home-copy">
          <span className="eyebrow">
            <span className="eyebrow-dot" /> A FONOVOX
          </span>
          <h2>Por trás de cada cuidado, uma conexão humana.</h2>
          <p>
            A Fonovox une a estrutura de uma clínica dedicada à fonoaudiologia integrada com a
            condução sensível e atenta de Inês Cristina, profissional responsável pelo atendimento.
          </p>
          <p>
            Acreditamos em encontros acolhedores, caminhos construídos com transparência e no poder
            da comunicação para transformar relações.
          </p>
          <div className="about-points">
            <span>
              <Check size={17} /> Escuta atenta e acompanhamento personalizado
            </span>
            <span>
              <Check size={17} /> Condução clínica clara e respeitosa
            </span>
          </div>
          <Link to="/a-fonovox" className="button outline">
            Conheça a Fonovox <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>

      {publishedPosts.length > 0 && (
        <section className="section-width section-block">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" /> BLOG FONOVOX
              </span>
              <h2>Conversas que merecem ser ouvidas.</h2>
              <p>Artigos e orientações sobre voz, linguagem e comunicação.</p>
            </div>
            <Link to="/blog" className="text-link">
              Explorar o blog <ArrowUpRight size={16} />
            </Link>
          </div>
          <Articles data={{ ...data, posts: publishedPosts.slice(0, 3) }} />
        </section>
      )}

      <ContactCTA />
    </PublicLayout>
  );
}
