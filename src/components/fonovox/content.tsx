import { Link } from "@tanstack/react-router";
import {
  AudioLines,
  MessageCircle,
  Mic,
  Smile,
  ArrowUpRight,
  Clock,
  ArrowRight,
} from "lucide-react";
import type { DemoData } from "@/lib/demo";
import { dateLabel } from "@/lib/demo";
export const serviceIcons = [AudioLines, Mic, MessageCircle, Smile];
export function Services({ data }: { data: DemoData }) {
  return (
    <div className="services-grid">
      {data.services
        .filter((s) => s.active)
        .map((s, i) => {
          const Icon = serviceIcons[i % 4] ?? AudioLines;
          return (
            <Link
              to="/especialidades/$id"
              params={{ id: s.id }}
              className="service-card"
              key={s.id}
            >
              <div className="service-card-top">
                <span className="icon-box">
                  <Icon size={27} strokeWidth={1.4} />
                </span>
                <ArrowUpRight size={18} />
              </div>
              <h3>{s.name}</h3>
              <p>{s.description.split("Serviço demonstrativo")[0]}</p>
              <div className="service-bottom">
                <span>
                  <Clock size={13} /> {s.duration} min
                </span>
                <span>
                  Saiba mais <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          );
        })}
    </div>
  );
}
export function Articles({ data }: { data: DemoData }) {
  return (
    <div className="articles-grid">
      {data.posts
        .filter((p) => p.status === "Publicado")
        .map((p, i) => (
          <Link className="article-card" key={p.id} to="/blog/$slug" params={{ slug: p.slug }}>
            <div className={`article-cover cover-${i % 3}`}>
              {p.cover_url ? (
                <img src={p.cover_url} alt={p.title} width={600} height={360} loading="lazy" />
              ) : (
                <>
                  <span className="article-art">
                    <AudioLines size={76} strokeWidth={0.8} />
                  </span>
                  <span className="cover-word">{p.category}</span>
                </>
              )}
              <span className="category-pill">{p.category}</span>
            </div>
            <div className="article-copy">
              <span className="article-date">
                {dateLabel(p.published_at.slice(0, 10))} · Conteúdo demonstrativo
              </span>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <span className="text-link">
                Ler artigo <ArrowUpRight size={17} />
              </span>
            </div>
          </Link>
        ))}
    </div>
  );
}
export function RichText({ text }: { text: string }) {
  return (
    <div className="rich-text">
      {text
        .replace(/\\n/g, "\n")
        .split("\n")
        .map((line, i) => {
          if (line.startsWith("## ")) return <h2 key={i}>{line.slice(3)}</h2>;
          if (line.startsWith("- "))
            return (
              <p className="list-line" key={i}>
                • {line.slice(2)}
              </p>
            );
          return (
            <p key={i}>
              {line
                .split(/(\*\*.*?\*\*)/g)
                .map((part, j) =>
                  part.startsWith("**") ? <strong key={j}>{part.slice(2, -2)}</strong> : part,
                )}
            </p>
          );
        })}
    </div>
  );
}
