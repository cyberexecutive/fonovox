import { createFileRoute } from "@tanstack/react-router";
import { EntityManager } from "@/components/fonovox/admin-manager";
import { meta } from "@/lib/demo";
export const Route = createFileRoute("/painel/clientes")({
  component: () => <EntityManager entity="clients" />,
  head: () => {
    const h = meta("Clientes", "Gestão demonstrativa da Fonovox.", "/painel/clientes");
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
});
