import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight } from "lucide-react";
import {
  PublicLayout,
  PageIntro,
  ContactCTA,
  LoadError,
  Missing,
} from "@/components/fonovox/layout";
import { demoQuery } from "@/lib/demo-query";
import { meta } from "@/lib/demo";
import ines from "@/assets/ines.asset.json";
export const Route = createFileRoute("/sobre-ines")({
  loader: ({ context }) => context.queryClient.ensureQueryData(demoQuery()),
  component: About,
  errorComponent: LoadError,
  notFoundComponent: Missing,
  head: () =>
    meta("Sobre a Inês", "Conheça Inês Cristina, o rosto e a essência da Fonovox.", "/sobre-ines"),
});
function About() {
  const { data } = useSuspenseQuery(demoQuery());
  return (
    <PublicLayout>
      <PageIntro
        eyebrow="O ROSTO E A ESSÊNCIA DA FONOVOX"
        title="Prazer, Inês Cristina."
        description="Uma conexão humana por trás de cada cuidado."
      />
      <div className="two-column section-width page-body">
        <img
          className="about-portrait"
          src={ines.url}
          width={768}
          height={841}
          fetchPriority="high"
          alt="Foto oficial de Inês Cristina"
        />
        <div className="rich-text">
          <span className="eyebrow">ESCUTA, PRESENÇA E ACOLHIMENTO</span>
          <h2>Uma história que merece ser contada.</h2>
          <p>{data.settings.bio}</p>
          <div className="info-card">
            <h3>Formação e registro profissional</h3>
            <p>
              Informações a preencher e validar pela Inês Cristina. Nenhuma formação, titulação ou
              número de registro é presumido nesta demonstração.
            </p>
          </div>
          <div className="info-card">
            <h3>Experiência e especializações</h3>
            <p>Trajetória e áreas de atuação a serem fornecidas pela profissional.</p>
          </div>
          <p>
            Texto de apresentação demonstrativo: um cuidado que começa com a escuta e valoriza a
            individualidade de cada pessoa.
          </p>
          <Link className="button" to="/agendamento">
            Agendar um encontro <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
      <ContactCTA />
    </PublicLayout>
  );
}
