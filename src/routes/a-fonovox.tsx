import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, AudioLines, Check, Heart, ShieldCheck, Sparkles } from "lucide-react";
import {
  ContactCTA,
  LoadError,
  Missing,
  PageIntro,
  PublicLayout,
} from "@/components/fonovox/layout";
import { demoQuery } from "@/lib/demo-query";
import { meta } from "@/lib/demo";
import { isConfirmedText } from "@/lib/fonovox-filters";
import banner from "@/assets/institucional.asset.json";
import ines from "@/assets/ines.asset.json";

export const Route = createFileRoute("/a-fonovox")({
  loader: ({ context }) => context.queryClient.ensureQueryData(demoQuery()),
  component: Clinic,
  errorComponent: LoadError,
  notFoundComponent: Missing,
  head: () =>
    meta(
      "A Fonovox",
      "Conheça a Fonovox, nossa proposta de atendimento em fonoaudiologia integrada e a profissional responsável Inês Cristina.",
      "/a-fonovox",
    ),
});

function Clinic() {
  const { data } = useSuspenseQuery(demoQuery());
  const confirmedBio = isConfirmedText(data.settings.bio) ? data.settings.bio : "";

  return (
    <PublicLayout>
      <PageIntro
        eyebrow="FONOAUDIOLOGIA INTEGRADA"
        title="A Fonovox"
        description="Um espaço dedicado à escuta atenta, ao rigor técnico e ao cuidado humano em fonoaudiologia."
      />

      <div className="section-width page-body">
        <div className="institutional-frame">
          <img
            src={banner.url}
            alt="Identidade institucional da Fonovox — Fonoaudiologia Integrada"
            width={1920}
            height={720}
            fetchPriority="high"
            className="institutional-image"
          />
        </div>

        <div className="clinic-grid">
          <section className="glass-panel rich-text">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> HISTÓRIA E IDENTIDADE
            </span>
            <h2>Onde cada história encontra sua voz.</h2>
            <p>
              A Fonovox nasce com o propósito de oferecer fonoaudiologia integrada a partir de um
              olhar atento à pessoa como um todo — respeitando a singularidade, a rotina e o tempo
              de cada atendimento.
            </p>
            <p>
              Mais do que tratar aspectos isolados da comunicação, acreditamos em encontros
              estruturados, clareza na condução clínica e vínculos construídos com acolhimento.
            </p>
          </section>

          <section className="glass-panel rich-text">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> PROPOSTA DE ATENDIMENTO
            </span>
            <h2>Ciência e sensibilidade em equilíbrio.</h2>
            <p>
              Cada plano de cuidado parte da escuta qualificada e do entendimento real das
              necessidades de quem nos procura, unindo precisão técnica e comunicação transparente.
            </p>
            <div className="about-points" style={{ marginBottom: 0 }}>
              <span>
                <Check size={17} /> Escuta atenta e individualizada
              </span>
              <span>
                <Check size={17} /> Acompanhamento claro e estruturado
              </span>
              <span>
                <Check size={17} /> Respeito à história e ao ritmo de cada pessoa
              </span>
            </div>
          </section>
        </div>

        <section aria-label="Diferenciais institucionais" className="clinic-values">
          {[
            [
              Heart,
              "Acolhimento genuíno",
              "Ambiente calmo e reservado para que cada pessoa se sinta ouvida com respeito e atenção.",
            ],
            [
              AudioLines,
              "Olhar integrado",
              "Compreensão ampla da comunicação humana, conectando voz, fala, linguagem e bem-estar.",
            ],
            [
              Sparkles,
              "Rigor e sensibilidade",
              "Prática orientada por conhecimento técnico aliado ao cuidado humano em cada detalhe.",
            ],
          ].map(([Icon, title, text]) => {
            const I = Icon as typeof Heart;
            return (
              <div className="info-card" key={String(title)}>
                <I size={26} strokeWidth={1.6} />
                <h3>{String(title)}</h3>
                <p>{String(text)}</p>
              </div>
            );
          })}
        </section>

        <section aria-labelledby="profissional-responsavel" className="professional-spotlight">
          <div className="about-portrait-wrap">
            <img
              className="about-portrait"
              src={ines.url}
              width={768}
              height={841}
              loading="lazy"
              alt="Inês Cristina, profissional responsável pela Fonovox"
            />
          </div>

          <div className="professional-copy rich-text">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> PROFISSIONAL RESPONSÁVEL
            </span>
            <h2 id="profissional-responsavel">Inês Cristina</h2>
            <span className="professional-role">
              <ShieldCheck size={15} className="inline-icon" />
              Responsável técnica e identidade da Fonovox
            </span>
            <p>
              Inês Cristina conduz o cuidado clínico da Fonovox com presença, escuta atenta e
              dedicação à singularidade de cada pessoa atendida.
            </p>
            {confirmedBio && <p>{confirmedBio}</p>}
            <div className="form-actions">
              <Link className="button" to="/agendamento">
                Agendar consulta <ArrowUpRight size={17} />
              </Link>
              <Link className="button outline" to="/contato">
                Entrar em contato
              </Link>
            </div>
          </div>
        </section>
      </div>

      <ContactCTA />
    </PublicLayout>
  );
}
