import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { LoadError, Missing, PageIntro, PublicLayout } from "@/components/fonovox/layout";
import { demoQuery } from "@/lib/demo-query";
import { meta } from "@/lib/demo";

export const Route = createFileRoute("/contato")({
  loader: ({ context }) => context.queryClient.ensureQueryData(demoQuery()),
  component: Contact,
  errorComponent: LoadError,
  notFoundComponent: Missing,
  head: () =>
    meta(
      "Contato",
      "Fale com a Fonovox e conheça nossos canais oficiais de atendimento e agendamento.",
      "/contato",
    ),
});

function Contact() {
  const { data } = useSuspenseQuery(demoQuery());
  const s = data.settings;
  const hasDirectChannels = Boolean(s.whatsapp || s.phone || s.address || s.hours || s.instagram);

  return (
    <PublicLayout>
      <PageIntro
        eyebrow="CONTATO"
        title="Vamos conversar?"
        description="Estamos disponíveis para ouvir você e orientar o melhor caminho para o seu atendimento na Fonovox."
      />

      <div className="section-width page-body">
        {hasDirectChannels && (
          <div className="contact-grid">
            {s.whatsapp && (
              <div className="info-card">
                <MessageCircle size={24} />
                <h3>WhatsApp</h3>
                <p>Converse diretamente com a equipe da Fonovox.</p>
                <div className="form-actions">
                  <a
                    href={`https://wa.me/${s.whatsapp}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-link"
                  >
                    Abrir conversa <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            )}

            {s.phone && (
              <div className="info-card">
                <Phone size={24} />
                <h3>Telefone</h3>
                <p>{s.phone}</p>
              </div>
            )}

            {s.address && (
              <div className="info-card">
                <MapPin size={24} />
                <h3>Endereço</h3>
                <p>{s.address}</p>
                <div className="form-actions">
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`}
                    className="text-link"
                  >
                    Ver no mapa <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            )}

            {s.hours && (
              <div className="info-card">
                <Clock size={24} />
                <h3>Horários de atendimento</h3>
                <p>{s.hours}</p>
              </div>
            )}

            {s.instagram && (
              <div className="info-card">
                <Instagram size={24} />
                <h3>Instagram</h3>
                <p>Acompanhe novidades e conteúdos da Fonovox.</p>
                <div className="form-actions">
                  <a
                    className="text-link"
                    href={`https://instagram.com/${s.instagram.replace("@", "")}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {s.instagram.startsWith("@") ? s.instagram : `@${s.instagram}`}{" "}
                    <ArrowUpRight size={16} />
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="glass-panel" style={{ maxWidth: 820, marginInline: "auto" }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
            }}
          >
            <div style={{ maxWidth: 500 }}>
              <span className="eyebrow">
                <span className="eyebrow-dot" /> ATENDIMENTO
              </span>
              <h2 style={{ marginTop: 14, marginBottom: 10 }}>Agende seu atendimento na Fonovox</h2>
              <p style={{ color: "var(--muted-foreground)" }}>
                {hasDirectChannels
                  ? "Você também pode solicitar diretamente um horário pelo nosso agendamento online."
                  : "Os canais diretos oficiais da clínica serão exibidos aqui assim que configurados. Você pode acessar o agendamento online ou conhecer mais sobre a Fonovox."}
              </p>
            </div>
            <div className="form-actions" style={{ marginTop: 0 }}>
              <Link className="button" to="/agendamento">
                <CalendarDays size={17} /> Agendar consulta <ArrowUpRight size={16} />
              </Link>
              <Link className="button outline" to="/a-fonovox">
                A Fonovox
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
