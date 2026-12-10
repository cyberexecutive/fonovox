import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, AudioLines } from "lucide-react";
import {
  ContactCTA,
  LoadError,
  Missing,
  PageIntro,
  PublicLayout,
} from "@/components/fonovox/layout";
import { Services } from "@/components/fonovox/content";
import { demoQuery } from "@/lib/demo-query";
import { meta } from "@/lib/demo";

export const Route = createFileRoute("/especialidades/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(demoQuery()),
  component: ServicesPage,
  errorComponent: LoadError,
  notFoundComponent: Missing,
  head: () =>
    meta(
      "Especialidades",
      "Conheça as áreas de atuação e especialidades em fonoaudiologia integrada da Fonovox.",
      "/especialidades",
    ),
});

function ServicesPage() {
  const { data } = useSuspenseQuery(demoQuery());
  const activeServices = data.services.filter((s) => s.active);

  return (
    <PublicLayout>
      <PageIntro
        eyebrow="ESPECIALIDADES"
        title="Cuidado integrado para a sua comunicação."
        description="Conheça as frentes de atendimento da Fonovox, estruturadas para acompanhar cada etapa com atenção individualizada."
      />
      <div className="section-width page-body">
        {activeServices.length > 0 ? (
          <Services data={data} />
        ) : (
          <div className="empty-glass-card">
            <span className="empty-icon">
              <AudioLines size={26} />
            </span>
            <h2>Especialidades em atualização</h2>
            <p>
              As áreas de atendimento confirmadas da Fonovox serão apresentadas aqui assim que
              publicadas. Enquanto isso, você pode falar diretamente com a clínica.
            </p>
            <div className="form-actions" style={{ justifyContent: "center" }}>
              <Link to="/contato" className="button">
                Entrar em contato <ArrowUpRight size={16} />
              </Link>
              <Link to="/a-fonovox" className="button outline">
                Conhecer a Fonovox
              </Link>
            </div>
          </div>
        )}
      </div>
      <ContactCTA />
    </PublicLayout>
  );
}
