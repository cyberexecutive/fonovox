import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  ArrowRight,
  Heart,
  AudioLines,
  Sparkles,
  ShieldCheck,
  CalendarDays,
  Check,
} from "lucide-react";
import { PublicLayout, ContactCTA, LoadError, Missing } from "@/components/fonovox/layout";
import { Services, Articles } from "@/components/fonovox/content";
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
      "Escuta que acolhe. Cuidado que transforma.",
      "Conheça a Fonovox e Inês Cristina. Um olhar humano e integrado para a comunicação.",
      "/",
    ),
});
function Index() {
  const { data } = useSuspenseQuery(demoQuery());
  return (
    <PublicLayout>
      <section className="home-hero section-width">
        <div className="hero-copy">
          <span className="eyebrow hero-eyebrow">
            <span className="eyebrow-line" /> FONOAUDIOLOGIA COM PROPÓSITO
          </span>
          <h1>
            Escuta que acolhe.
            <br />
            Cuidado que
            <br />
            <span>transforma.</span>
          </h1>
          <p>
            Cada voz tem uma história. Cada pessoa, um universo.
            <br className="desktop-break" /> Na Fonovox, o cuidado começa com uma escuta
            <br className="desktop-break" /> atenta e um olhar verdadeiramente humano.
          </p>
          <div className="hero-actions">
            <Link to="/agendamento" className="button">
              <CalendarDays size={18} /> Agendar meu encontro <ArrowUpRight size={18} />
            </Link>
            <Link to="/sobre-ines" className="text-link">
              Conheça a Inês <ArrowRight size={17} />
            </Link>
          </div>
          <div className="hero-trust">
            <span className="trust-icon">
              <Heart size={17} />
            </span>
            <div>
              <strong>Mais que comunicar. Conectar.</strong>
              <span>Um cuidado pensado para você, em cada detalhe.</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="portrait-frame">
            <img
              src={ines.url}
              alt="Inês Cristina, representante da Fonovox"
              width={768}
              height={841}
              fetchPriority="high"
            />
            <div className="portrait-caption">
              <span className="caption-line" />
              <div>
                <strong>Inês Cristina</strong>
                <span>O rosto e a essência da Fonovox</span>
              </div>
            </div>
          </div>
          <div className="floating-note">
            <span className="floating-icon">
              <Heart size={22} strokeWidth={1.5} />
            </span>
            <span>
              Ciência, sensibilidade
              <br />
              <strong>e cuidado de verdade.</strong>
            </span>
            <Sparkles className="floating-sparkle" size={17} />
          </div>
          <span className="visual-orbit" />
        </div>
      </section>
      <section className="values-strip">
        <div className="section-width">
          {[
            [Heart, "Acolhimento de verdade", "Você no centro do cuidado"],
            [AudioLines, "Olhar integrado", "Cada detalhe importa"],
            [ShieldCheck, "Compromisso com você", "Respeito à sua individualidade"],
            [Sparkles, "Ciência e sensibilidade", "Conhecimento que acolhe"],
          ].map(([Icon, title, text]) => {
            const I = Icon as typeof Heart;
            return (
              <div className="value-item" key={String(title)}>
                <I size={25} strokeWidth={1.3} />
                <div>
                  <strong>{String(title)}</strong>
                  <span>{String(text)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      <section className="section-width specialties-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CUIDAR É ENTENDER O TODO</span>
            <h2>Um cuidado. Muitas possibilidades.</h2>
            <p>Um olhar atento para diferentes formas de se comunicar e viver melhor.</p>
          </div>
          <Link to="/especialidades" className="text-link">
            Todas as especialidades <ArrowUpRight size={17} />
          </Link>
        </div>
        <Services data={data} />
        <p className="content-disclaimer">
          Serviços ilustrativos para esta demonstração. A oferta será validada pela profissional.
        </p>
      </section>
      <section className="about-home section-width">
        <div className="brand-story">
          <img
            src={banner.url}
            width={1920}
            height={720}
            alt="Identidade oficial Fonovox — Fonoaudiologia Integrada"
            loading="lazy"
          />
          <div>
            <span className="eyebrow">NOSSA ESSÊNCIA</span>
            <h3>
              Onde cada história
              <br />
              encontra sua voz.
            </h3>
            <p>Um espaço de escuta, conexão e cuidado.</p>
            <span className="story-rule" />
          </div>
        </div>
        <div className="about-home-copy">
          <span className="eyebrow">PRAZER, INÊS CRISTINA</span>
          <h2>
            Por trás de cada cuidado,
            <br />
            uma conexão humana.
          </h2>
          <p>
            A Fonovox tem na Inês Cristina seu rosto e sua essência. Uma proposta que valoriza a
            escuta e respeita a singularidade de cada pessoa.
          </p>
          <p>
            Acreditamos em encontros que acolhem, em caminhos construídos juntos e no poder da
            comunicação para aproximar pessoas.
          </p>
          <div className="about-points">
            <span>
              <Check size={17} /> Escuta atenta e individualizada
            </span>
            <span>
              <Check size={17} /> Respeito à sua história e ao seu tempo
            </span>
          </div>
          <Link to="/sobre-ines" className="button outline">
            Conheça a Inês <ArrowUpRight size={17} />
          </Link>
          <span className="provisional">
            Apresentação institucional demonstrativa, sujeita à aprovação.
          </span>
        </div>
      </section>
      <section className="blog-home section-width">
        <div className="section-heading">
          <div>
            <span className="eyebrow">CONHECIMENTO QUE APROXIMA</span>
            <h2>Conversas que merecem ser ouvidas.</h2>
            <p>Reflexões e orientações sobre voz, linguagem e comunicação.</p>
          </div>
          <Link to="/blog" className="text-link">
            Explore o blog <ArrowUpRight size={17} />
          </Link>
        </div>
        <Articles data={{ ...data, posts: data.posts.slice(0, 3) }} />
      </section>
      <ContactCTA />
    </PublicLayout>
  );
}
