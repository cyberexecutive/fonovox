import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, BookOpen } from "lucide-react";
import {
  ContactCTA,
  LoadError,
  Missing,
  PageIntro,
  PublicLayout,
} from "@/components/fonovox/layout";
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
      "Artigos, reflexões e orientações da Fonovox sobre voz, linguagem e comunicação.",
      "/blog",
    ),
});

function Blog() {
  const { data } = useSuspenseQuery(demoQuery());
  const published = data.posts.filter((p) => p.status === "Publicado");

  return (
    <PublicLayout>
      <PageIntro
        eyebrow="BLOG FONOVOX"
        title="Conversas que merecem ser ouvidas."
        description="Um espaço editorial com conteúdos e orientações sobre voz, fala, linguagem e cuidado com a comunicação."
      />
      <div className="section-width page-body">
        {published.length > 0 ? (
          <Articles data={data} />
        ) : (
          <div className="empty-glass-card">
            <span className="empty-icon">
              <BookOpen size={26} />
            </span>
            <h2>Em breve, novos artigos</h2>
            <p>
              Os conteúdos editoriais da Fonovox serão publicados neste espaço assim que estiverem
              disponíveis.
            </p>
            <div className="form-actions" style={{ justifyContent: "center" }}>
              <Link to="/a-fonovox" className="button">
                Conhecer a Fonovox <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
        )}
      </div>
      <ContactCTA />
    </PublicLayout>
  );
}
