import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { CalendarDays, MapPin, Phone, Clock, MessageCircle, ArrowUpRight } from "lucide-react";
import { PublicLayout, PageIntro, LoadError, Missing } from "@/components/fonovox/layout";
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
      "O primeiro passo começa com uma conversa. Entre em contato com a Fonovox.",
      "/contato",
    ),
});
function Contact() {
  const { data } = useSuspenseQuery(demoQuery());
  const s = data.settings;
  return (
    <PublicLayout>
      <PageIntro
        eyebrow="ESTAMOS AQUI PARA OUVIR VOCÊ"
        title="Vamos conversar?"
        description="O primeiro passo para um cuidado acolhedor é uma conexão humana."
      />
      <div className="section-width two-column page-body">
        <div>
          <div className="info-card">
            <MessageCircle />
            <h3>WhatsApp</h3>
            <p>
              {s.whatsapp
                ? "Converse com a Fonovox."
                : "Número oficial a configurar. Nenhum contato foi inventado."}
            </p>
            {s.whatsapp && (
              <a
                href={`https://wa.me/${s.whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="text-link"
              >
                Abrir conversa <ArrowUpRight size={17} />
              </a>
            )}
          </div>
          <div className="info-card">
            <Phone />
            <h3>Telefone</h3>
            <p>{s.phone || "Telefone a informar pela profissional."}</p>
          </div>
          <div className="info-card">
            <MapPin />
            <h3>Onde estamos</h3>
            <p>{s.address || "Endereço oficial a confirmar."}</p>
            {s.address && (
              <a
                target="_blank"
                rel="noreferrer"
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`}
                className="text-link"
              >
                Ver no mapa <ArrowUpRight size={17} />
              </a>
            )}
          </div>
        </div>
        <div>
          <div className="info-card">
            <Clock />
            <h3>Horários de atendimento</h3>
            <p>{s.hours}</p>
          </div>
          <div className="info-card">
            <CalendarDays />
            <h3>Um encontro para conhecer você</h3>
            <p>
              Experimente a solicitação de horário no ambiente demonstrativo, sem compromisso ou
              atendimento real.
            </p>
            <Link className="button form-actions" to="/agendamento">
              Agendar um encontro <ArrowUpRight size={17} />
            </Link>
          </div>
          <div className="demo-banner">
            Não informe dados reais nesta demonstração. Para ativar contatos e atendimentos reais,
            os dados oficiais deverão ser configurados e validados.
          </div>
          {s.instagram && (
            <a
              className="text-link"
              href={`https://instagram.com/${s.instagram.replace("@", "")}`}
              target="_blank"
              rel="noreferrer"
            >
              Conheça nosso Instagram <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </div>
    </PublicLayout>
  );
}
