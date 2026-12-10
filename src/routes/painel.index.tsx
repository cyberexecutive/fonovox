import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/fonovox/admin-dashboard";
import { meta } from "@/lib/demo";
export const Route = createFileRoute("/painel/")({
  component: () => <Dashboard />,
  head: () => {
    const h = meta("Dashboard", "Painel administrativo da Fonovox.", "/painel/");
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
});
