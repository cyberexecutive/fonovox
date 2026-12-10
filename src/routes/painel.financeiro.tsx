import { createFileRoute } from "@tanstack/react-router";
import { EntityManager } from "@/components/fonovox/admin-manager";
import { meta } from "@/lib/demo";
export const Route = createFileRoute("/painel/financeiro")({
  component: () => <EntityManager entity="finances" />,
  head: () => {
    const h = meta("Financeiro", "Gestão demonstrativa da Fonovox.", "/painel/financeiro");
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
});
