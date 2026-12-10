import { createFileRoute } from "@tanstack/react-router";
import { Reports } from "@/components/fonovox/admin-dashboard";
import { meta } from "@/lib/demo";
export const Route = createFileRoute("/painel/relatorios")({
  component: () => <Reports />,
  head: () => {
    const h = meta("Relatórios", "Relatórios gerenciais da Fonovox.", "/painel/relatorios");
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
});
