import { createFileRoute } from "@tanstack/react-router";
import { EntityManager } from "@/components/fonovox/admin-manager";
import { meta } from "@/lib/demo";
export const Route = createFileRoute("/painel/agenda")({
  component: () => <EntityManager entity="appointments" />,
  head: () => {
    const h = meta("Agenda", "Gestão demonstrativa da Fonovox.", "/painel/agenda");
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
});
