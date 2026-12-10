import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  PublicLayout,
  PageIntro,
  ContactCTA,
  LoadError,
  Missing,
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
      "Especialidades e serviços",
      "Conheça possibilidades de cuidado fonoaudiológico na demonstração da Fonovox.",
      "/especialidades",
    ),
});
function ServicesPage() {
  const { data } = useSuspenseQuery(demoQuery());
  return (
    <PublicLayout>
      <PageIntro
        eyebrow="CUIDAR É ENTENDER O TODO"
        title="Um cuidado. Muitas possibilidades."
        description="Diferentes caminhos para a comunicação, com um olhar atento para você."
      />
      <div className="section-width page-body">
        <div className="demo-banner">
          Serviços demonstrativos, não confirmados como oferta da clínica. Valores e públicos
          atendidos serão validados pela Inês.
        </div>
        <Services data={data} />
      </div>
      <ContactCTA />
    </PublicLayout>
  );
}
