import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { LoadError, Missing, PageIntro, PublicLayout } from "@/components/fonovox/layout";
import { RichText } from "@/components/fonovox/content";
import { demoQuery } from "@/lib/demo-query";
import { dateLabel, meta } from "@/lib/demo";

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
          <div className="institutional-frame">
            <img
              className="institutional-image"
              src={p.cover_url}
              width={800}
              height={400}
              fetchPriority="high"
              alt={p.title}
            />
          </div>
        )}
        <div className="article-detail-card">
          <RichText text={p.content} />
          <div className="form-actions">
            <Link to="/blog" className="text-link">
              <ArrowLeft size={16} /> Voltar para o blog
            </Link>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
