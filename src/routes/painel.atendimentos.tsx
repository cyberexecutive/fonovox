import { createFileRoute } from "@tanstack/react-router";
import { AttendancesPage } from "@/components/fonovox/admin-dashboard";
import { meta } from "@/lib/demo";

export const Route = createFileRoute("/painel/atendimentos")({
  component: () => <AttendancesPage />,
  head: () => {
    const h = meta(
      "Atendimentos",
      "Histórico e lista de atendimentos da Fonovox.",
      "/painel/atendimentos",
    );
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
});
