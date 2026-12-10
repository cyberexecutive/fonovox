import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, Clock } from "lucide-react";
import { PublicLayout, PageIntro, LoadError, Missing } from "@/components/fonovox/layout";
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
      loaderData?.name ?? "Serviço",
      loaderData?.description ?? "Serviço não encontrado.",
      `/especialidades/${loaderData?.id ?? ""}`,
    ),
});
function ServiceDetail() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(demoQuery());
  const service = data.services.find((s) => s.id === id);
  if (!service) return <Missing />;
  return (
    <PublicLayout>
      <PageIntro
        eyebrow="ESPECIALIDADE DEMONSTRATIVA"
        title={service.name}
        description={service.description}
      />
      <div className="section-width page-body">
        <div className="info-card">
          <h3>Um encontro pensado para você</h3>
          <p>
            <Clock size={16} className="inline-icon" /> Duração demonstrativa: {service.duration}{" "}
            minutos.
          </p>
          <p>
            {service.audience}. Indicação individual: a confirmar com a profissional. Este serviço
            não representa uma oferta real confirmada.
          </p>
          <Link to="/agendamento" search={{ servico: service.id }} className="button form-actions">
            Solicitar horário de teste <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
}
