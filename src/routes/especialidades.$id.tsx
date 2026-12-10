import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowUpRight, Clock } from "lucide-react";
import { LoadError, Missing, PageIntro, PublicLayout } from "@/components/fonovox/layout";
import { demoQuery } from "@/lib/demo-query";
import { meta } from "@/lib/demo";

export const Route = createFileRoute("/especialidades/$id")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(demoQuery());
    const service = data.services.find((s) => s.id === params.id && s.active);
    if (!service) throw notFound();
    return service;
  },
  component: ServiceDetail,
  errorComponent: LoadError,
  notFoundComponent: Missing,
  head: ({ loaderData }) =>
    meta(
      loaderData?.name ?? "Especialidade",
      loaderData?.description || "Atendimento fonoaudiológico na Fonovox.",
      `/especialidades/${loaderData?.id ?? ""}`,
    ),
});

function ServiceDetail() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(demoQuery());
  const service = data.services.find((s) => s.id === id && s.active);
  if (!service) return <Missing />;

  return (
    <PublicLayout>
      <PageIntro
        eyebrow="ESPECIALIDADE FONOVOX"
        title={service.name}
        description={
          service.description || "Atendimento fonoaudiológico integrado e personalizado."
        }
      />
      <div className="section-width page-body" style={{ maxWidth: 820 }}>
        <div className="glass-panel rich-text">
          <h2>Sobre este atendimento</h2>
          <p>
            <Clock size={16} className="inline-icon" />
            Duração estimada: <strong>{service.duration} minutos</strong>.
          </p>
          {service.audience && <p>Público atendido: {service.audience}</p>}
          <div className="form-actions">
            <Link to="/agendamento" search={{ servico: service.id }} className="button">
              Solicitar agendamento <ArrowUpRight size={17} />
            </Link>
            <Link to="/especialidades" className="button outline">
              <ArrowLeft size={16} /> Voltar às especialidades
            </Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
