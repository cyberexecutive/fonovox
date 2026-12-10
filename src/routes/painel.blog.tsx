import { createFileRoute } from "@tanstack/react-router";
import { EntityManager } from "@/components/fonovox/admin-manager";
import { meta } from "@/lib/demo";
export const Route = createFileRoute("/painel/blog")({
  component: () => <EntityManager entity="posts" />,
  head: () => {
    const h = meta("Blog", "Gestão de artigos do blog da Fonovox.", "/painel/blog");
    return { ...h, meta: [...h.meta, { name: "robots", content: "noindex,nofollow" }] };
  },
});
