import { createFileRoute } from "@tanstack/react-router";
import { EntityManager } from "@/components/fonovox/admin-manager";
import { meta } from "@/lib/demo";
export const Route = createFileRoute("/painel/configuracoes")({
  component: () => <EntityManager entity="settings" />,
  head: () => {
    const h = meta(
      "Configurações",
      "Configurações institucionais da Fonovox.",
      "/painel/configuracoes",
    );
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
});
