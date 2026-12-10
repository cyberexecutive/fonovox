import { createFileRoute } from "@tanstack/react-router";
import { Heart, AudioLines, Sparkles } from "lucide-react";
import { PublicLayout, PageIntro, ContactCTA } from "@/components/fonovox/layout";
import { meta } from "@/lib/demo";
import banner from "@/assets/institucional.asset.json";
export const Route = createFileRoute("/a-fonovox")({
  component: Clinic,
  head: () =>
    meta(
      "A Fonovox",
      "Um espaço de escuta, conexão e cuidado integrado. Conheça nossa proposta.",
      "/a-fonovox",
    ),
});
function Clinic() {
  return (
    <PublicLayout>
      <PageIntro
        eyebrow="FONOAUDIOLOGIA INTEGRADA"
        title="Onde cada história encontra sua voz."
        description="A Fonovox nasce de uma proposta: olhar para a pessoa, não apenas para a sua comunicação."
      />
      <div className="section-width page-body">
        <img
          src={banner.url}
          alt="Banner oficial da Fonovox — Fonoaudiologia Integrada"
          width={1920}
          height={720}
          fetchPriority="high"
          className="institutional-image"
        />
        <div className="info-card rich-text">
          <h2>Ciência e sensibilidade, lado a lado.</h2>
          <p>
            Uma proposta de cuidado que valoriza a escuta, a presença e o respeito ao tempo de cada
            pessoa. Na Fonovox, a comunicação é um caminho de conexão.
          </p>
          <p>
            Esta apresentação institucional é demonstrativa e será revisada e aprovada pela Inês
            Cristina.
          </p>
        </div>
        <div className="clinic-values">
          {[
            [Heart, "Acolher", "Ouvir com atenção e respeitar cada história."],
            [AudioLines, "Conectar", "Enxergar a comunicação de forma integrada."],
            [Sparkles, "Cuidar", "Construir caminhos com conhecimento e sensibilidade."],
          ].map(([Icon, title, text]) => {
            const I = Icon as typeof Heart;
            return (
              <div className="info-card" key={String(title)}>
                <I size={28} />
                <h3>{String(title)}</h3>
                <p>{String(text)}</p>
              </div>
            );
          })}
        </div>
      </div>
      <ContactCTA />
    </PublicLayout>
  );
}
