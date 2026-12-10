import type { Tables } from "@/integrations/supabase/types";
export type DemoData = {
  services: Tables<"demo_services">[];
  clients: Tables<"demo_clients">[];
  appointments: Tables<"demo_appointments">[];
  finances: Tables<"demo_finances">[];
  posts: (Tables<"demo_posts"> & { cover_path: string })[];
  settings: Tables<"demo_settings">;
};
export const money = (n: number) =>
  new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(n);
export const dateLabel = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long" }).format(
    new Date(date + "T12:00:00"),
  );
export const localDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
export function totals(rows: { type: string; amount: number }[]) {
  const revenue = rows
    .filter((r) => r.type === "Receita")
    .reduce((s, r) => s + Number(r.amount), 0);
  const expense = rows
    .filter((r) => r.type === "Despesa")
    .reduce((s, r) => s + Number(r.amount), 0);
  return { revenue, expense, result: revenue - expense };
}
export function overlaps(
  time: string,
  duration: number,
  existing: { time: string; duration: number; status: string }[],
) {
  const mins = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  const start = mins(time);
  return existing.some(
    (a) =>
      !["Cancelado", "Não compareceu"].includes(a.status) &&
      start < mins(a.time) + a.duration &&
      mins(a.time) < start + duration,
  );
}
export const statuses = ["Pendente", "Confirmado", "Concluído", "Cancelado", "Não compareceu"];
export const meta = (title: string, description: string, path: string) => ({
  meta: [
    { title: `${title} — Fonovox` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} — Fonovox` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: path },
    { name: "twitter:card", content: "summary_large_image" },
  ],
  links: [{ rel: "canonical", href: path }],
});
