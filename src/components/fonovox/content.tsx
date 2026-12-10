import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  Clock,
  MessageCircle,
  Mic,
  Smile,
} from "lucide-react";
import type { DemoData } from "@/lib/demo";
import { dateLabel } from "@/lib/demo";

export const serviceIcons = [AudioLines, Mic, MessageCircle, Smile];

export function Services({ data }: { data: DemoData }) {
  const activeServices = data.services.filter((s) => s.active);
  if (activeServices.length === 0) return null;

  return (
    <div className="services-grid">
      {activeServices.map((s, i) => {
        const Icon = serviceIcons[i % 4] ?? AudioLines;
        return (
          <Link to="/especialidades/$id" params={{ id: s.id }} className="service-card" key={s.id}>
            <div className="service-card-top">
              <span className="icon-box">
                <Icon size={24} strokeWidth={1.5} />
              </span>
              <ArrowUpRight size={18} />
            </div>
            <h3>{s.name}</h3>
            {s.description && <p>{s.description}</p>}
            <div className="service-bottom">
              <span>
                <Clock size={14} /> {s.duration} min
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
  const published = data.posts.filter((p) => p.status === "Publicado");
  if (published.length === 0) return null;

  return (
    <div className="articles-grid">
      {published.map((p, i) => (
        <Link className="article-card" key={p.id} to="/blog/$slug" params={{ slug: p.slug }}>
          <div className={`article-cover cover-${i % 3}`}>
            {p.cover_url ? (
              <img src={p.cover_url} alt={p.title} width={600} height={360} loading="lazy" />
            ) : (
              <>
                <span className="article-art" aria-hidden="true">
                  <AudioLines size={72} strokeWidth={0.9} />
                </span>
                <span className="cover-word">{p.category}</span>
              </>
            )}
            <span className="category-pill">{p.category}</span>
          </div>
          <div className="article-copy">
            <span className="article-date">{dateLabel(p.published_at.slice(0, 10))}</span>
            <h3>{p.title}</h3>
            {p.summary && <p>{p.summary}</p>}
            <span className="text-link">
              Ler artigo <ArrowUpRight size={16} />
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
        .filter((line) => line.trim().length > 0)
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
