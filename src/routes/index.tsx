import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, AudioLines, CalendarDays, Heart, ShieldCheck, Sparkles } from "lucide-react";
import { LoadError, Missing, PublicLayout } from "@/components/fonovox/layout";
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
      "Fonovox — Especialistas em Fonoaudiologia Integrada com mais de 30 anos de experiência clínica.",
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
          <div className="hero-banner-frame">
            <img
              src={banner.url}
              width={1920}
              height={720}
              alt="Identidade oficial Fonovox — Fonoaudiologia Integrada"
              fetchPriority="high"
            />
          </div>

          <div className="hero-copy-content">
            <span className="eyebrow hero-experience-badge">
              <span className="eyebrow-dot" /> MAIS DE 30 ANOS DE EXPERIÊNCIA
            </span>
            <h1>
              Escuta que acolhe.
              <br />
              Cuidado que <span>transforma.</span>
            </h1>
            <p>
              Somos especialistas em fonoaudiologia integrada com mais de 30 anos de experiência
              clínica. Na Fonovox, unimos sólida trajetória técnica, precisão diagnóstica e
              sensibilidade humana para cuidar da voz, da fala e da comunicação com excelência em
              cada etapa do atendimento.
            </p>
            <div className="hero-actions">
              <Link to="/agendamento" className="button">
                <CalendarDays size={17} /> Agendar consulta <ArrowUpRight size={17} />
              </Link>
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
              <div className="portrait-caption-note">
                <span className="portrait-note-icon" aria-hidden="true">
                  <Sparkles size={15} strokeWidth={1.7} />
                </span>
                <span>
                  Ciência, sensibilidade
                  <br />
                  <strong>e escuta atenta.</strong>
                </span>
              </div>
            </div>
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
    </PublicLayout>
  );
}
