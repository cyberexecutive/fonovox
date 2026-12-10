import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { PublicLayout, PageIntro, LoadError, Missing } from "@/components/fonovox/layout";
import { RichText } from "@/components/fonovox/content";
import { demoQuery } from "@/lib/demo-query";
import { meta, dateLabel } from "@/lib/demo";
export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(demoQuery());
    const post = data.posts.find((p) => p.slug === params.slug && p.status === "Publicado");
    if (!post) throw notFound();
    return post;
  },
  component: Article,
  errorComponent: LoadError,
  notFoundComponent: Missing,
  head: ({ loaderData }) => {
    const h = meta(
      loaderData?.title ?? "Artigo não encontrado",
      loaderData?.summary ?? "Artigo da Fonovox",
      `/blog/${loaderData?.slug ?? ""}`,
    );
    return {
      ...h,
      meta: [...h.meta, { property: "og:type", content: "article" }],
      scripts: loaderData
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Article",
                headline: loaderData.title,
                datePublished: loaderData.published_at,
                description: loaderData.summary,
              }),
            },
          ]
        : [],
    };
  },
});
function Article() {
  const p = Route.useLoaderData();
  return (
    <PublicLayout>
      <PageIntro
        eyebrow={`${p.category.toUpperCase()} · ${dateLabel(p.published_at.slice(0, 10))}`}
        title={p.title}
        description={p.summary}
      />
      <article className="article-detail">
        {p.cover_url && (
          <img
            className="institutional-image"
            src={p.cover_url}
            width={800}
            height={400}
            fetchPriority="high"
            alt={p.title}
          />
        )}
        <div className="demo-banner">
          Conteúdo demonstrativo, para revisão da profissional. Não substitui avaliação ou
          orientação individual.
        </div>
        <RichText text={p.content} />
        <Link to="/blog" className="text-link">
          ← Voltar para o blog
        </Link>
      </article>
    </PublicLayout>
  );
}
