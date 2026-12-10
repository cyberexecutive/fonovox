import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { PublicLayout, PageIntro, LoadError, Missing } from "@/components/fonovox/layout";
import { Articles } from "@/components/fonovox/content";
import { demoQuery } from "@/lib/demo-query";
import { meta } from "@/lib/demo";
export const Route = createFileRoute("/blog/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(demoQuery()),
  component: Blog,
  errorComponent: LoadError,
  notFoundComponent: Missing,
  head: () =>
    meta(
      "Blog",
      "Conversas sobre voz, linguagem e comunicação. Artigos demonstrativos da Fonovox.",
      "/blog",
    ),
});
function Blog() {
  const { data } = useSuspenseQuery(demoQuery());
  return (
    <PublicLayout>
      <PageIntro
        eyebrow="CONHECIMENTO QUE APROXIMA"
        title="Conversas que merecem ser ouvidas."
        description="Um espaço para descobrir, refletir e se conectar com a sua comunicação."
      />
      <div className="section-width page-body">
        <Articles data={data} />
        {!data.posts.some((p) => p.status === "Publicado") && (
          <div className="info-card">Nenhum artigo publicado no momento.</div>
        )}
        <p className="content-disclaimer">
          Artigos demonstrativos. O conteúdo deve ser revisado pela profissional antes de sua
          utilização real.
        </p>
      </div>
    </PublicLayout>
  );
}
