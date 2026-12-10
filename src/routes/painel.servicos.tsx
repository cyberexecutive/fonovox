import { createFileRoute } from "@tanstack/react-router";
import { EntityManager } from "@/components/fonovox/admin-manager";
import { meta } from "@/lib/demo";
export const Route = createFileRoute("/painel/servicos")({
  component: () => <EntityManager entity="services" />,
  head: () => {
    const h = meta(
      "Serviços",
      "Gestão de especialidades e serviços da Fonovox.",
      "/painel/servicos",
    );
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
});
