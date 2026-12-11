import { createFileRoute } from "@tanstack/react-router";
import { adminDbClient } from "@/lib/demo.server";
import { isPlaceholderPost, isPlaceholderService } from "@/lib/fonovox-filters";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const db = await adminDbClient();
        const [posts, services] = await Promise.all([
          db
            .from("demo_posts")
            .select("slug, summary, content")
            .eq("status", "Publicado")
            .limit(100),
          db.from("demo_services").select("id, description").eq("active", true).limit(300),
        ]);
        if (posts.error || services.error)
          return new Response("Sitemap temporariamente indisponível", { status: 503 });
        const origin = new URL(request.url).origin;
        const confirmedPosts = (posts.data ?? []).filter((p) => !isPlaceholderPost(p));
        const confirmedServices = (services.data ?? []).filter((s) => !isPlaceholderService(s));
        const paths = [
          "/",
          "/a-fonovox",
          "/especialidades",
          "/agendamento",
          "/blog",
          "/contato",
          ...confirmedPosts.map((p) => `/blog/${p.slug}`),
          ...confirmedServices.map((s) => `/especialidades/${s.id}`),
        ];
        const escape = (s: string) =>
          s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map((p) => `<url><loc>${escape(origin + p)}</loc></url>`).join("")}</urlset>`,
          { headers: { "Content-Type": "application/xml; charset=utf-8" } },
        );
      },
    },
  },
});
