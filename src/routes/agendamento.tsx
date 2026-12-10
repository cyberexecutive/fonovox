import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod";
import { CalendarDays, Check, ArrowRight, MessageCircle } from "lucide-react";
import { PublicLayout, PageIntro, LoadError, Missing } from "@/components/fonovox/layout";
import { demoQuery } from "@/lib/demo-query";
import { bookDemo } from "@/lib/demo.functions";
import { meta, overlaps, localDate, dateLabel } from "@/lib/demo";
export const Route = createFileRoute("/agendamento")({
  validateSearch: z.object({ servico: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(demoQuery()),
  component: Booking,
  errorComponent: LoadError,
  notFoundComponent: Missing,
  head: () =>
    meta(
      "Agendar um encontro",
      "Experimente uma solicitação de agendamento no ambiente demonstrativo da Fonovox.",
      "/agendamento",
    ),
});
function Booking() {
  const { data } = useSuspenseQuery(demoQuery());
  const search = Route.useSearch();
  const [serviceId, setService] = useState(search.servico ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [review, setReview] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const qc = useQueryClient();
  const book = useServerFn(bookDemo);
  const mutation = useMutation({
    mutationFn: book,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["fonovox-demo"] }),
  });
  const service = data.services.find((s) => s.id === serviceId);
  const slots = [];
  for (let h = data.settings.start_hour; h < data.settings.end_hour; h++) {
    const t = `${String(h).padStart(2, "0")}:00`;
    if (h * 60 + (service?.duration ?? 50) <= data.settings.end_hour * 60) slots.push(t);
  }
  const dayOfWeek = date ? String(new Date(date + "T12:00:00").getDay() || 7) : "";
  const weekend =
    !!date &&
    (!data.settings.available_days.split(",").includes(dayOfWeek) ||
      !service?.available_days.split(",").includes(dayOfWeek));
  const message = `Olá! Esta é uma solicitação de teste da Fonovox.\nNome: ${name}\nServiço: ${service?.name}\nData: ${date}\nHorário: ${time}\nContato: ${phone}`;
  return (
    <PublicLayout>
      <PageIntro
        eyebrow="O PRIMEIRO PASSO COMEÇA AQUI"
        title="Reserve um momento para você."
        description="Escolha o serviço e o melhor horário para um encontro demonstrativo."
      />
      <div className="section-width booking-layout page-body">
        <div className="booking-main">
          <div className="demo-banner">
            MODO DEMONSTRAÇÃO — DADOS FICTÍCIOS. Use nome e contato fictícios. Nenhum atendimento
            real será agendado.
          </div>
          {mutation.isSuccess ? (
            <div className="success-message">
              <Check size={30} />
              <h2>Solicitação de teste registrada!</h2>
              <p>
                Seu agendamento está <strong>Pendente</strong> e pode ser consultado na agenda do
                painel demonstrativo.
              </p>
              {data.settings.whatsapp ? (
                <a
                  className="button form-actions"
                  href={`https://wa.me/${data.settings.whatsapp}?text=${encodeURIComponent(message)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={18} /> Abrir mensagem no WhatsApp
                </a>
              ) : (
                <p>
                  WhatsApp não configurado. A mensagem está preparada, mas não será enviada a nenhum
                  número.
                </p>
              )}
              <pre className="whatsapp-preview">{message}</pre>
              <button
                className="button outline"
                onClick={() => {
                  mutation.reset();
                  setReview(false);
                  setTime("");
                }}
              >
                Fazer outra solicitação
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!review) {
                  setReview(true);
                  return;
                }
                mutation.mutate({
                  data: {
                    p_service: serviceId,
                    p_date: date,
                    p_time: time,
                    p_name: name,
                    p_phone: phone,
                    p_email: email,
                  },
                });
              }}
            >
              <div className="booking-steps">
                <span className={!review ? "active" : ""}>01 · Escolha seu encontro</span>
                <span className={review ? "active" : ""}>02 · Revise e solicite</span>
              </div>
              {review ? (
                <div className="info-card">
                  <h3>Confira sua solicitação</h3>
                  <p>
                    {service?.name} · {dateLabel(date)} · {time}
                  </p>
                  <p>
                    {name} · {phone}
                  </p>
                  <p>{email || "E-mail não informado"}</p>
                  <p>Status inicial: Pendente · Sem pagamento online.</p>
                  <button type="button" className="text-link" onClick={() => setReview(false)}>
                    Alterar dados
                  </button>
                </div>
              ) : (
                <>
                  <div className="form-grid">
                    <label className="field">
                      Serviço
                      <select
                        value={serviceId}
                        onChange={(e) => {
                          setService(e.target.value);
                          setTime("");
                        }}
                        required
                      >
                        <option value="">Selecione um serviço</option>
                        {data.services
                          .filter((s) => s.active)
                          .map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                      </select>
                    </label>
                    <label className="field">
                      Data
                      <input
                        type="date"
                        required
                        min={localDate()}
                        value={date}
                        onChange={(e) => {
                          setDate(e.target.value);
                          setTime("");
                        }}
                      />
                    </label>
                  </div>
                  {serviceId && date && (
                    <div className="slot-area">
                      <h3>Horários disponíveis</h3>
                      {weekend ? (
                        <p className="error-message">
                          Escolha um dos dias de atendimento configurados.
                        </p>
                      ) : (
                        <div className="slots">
                          {slots.map((t) => (
                            <button
                              type="button"
                              key={t}
                              className={`slot ${time === t ? "selected" : ""}`}
                              aria-pressed={time === t}
                              disabled={
                                overlaps(
                                  t,
                                  service?.duration ?? 50,
                                  data.appointments.filter((a) => a.date === date),
                                ) ||
                                (date === localDate() && t <= new Date().toTimeString().slice(0, 5))
                              }
                              onClick={() => setTime(t)}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      )}
                      <input
                        className="slot-validation"
                        required
                        value={time}
                        onChange={() => {}}
                        aria-label="Horário escolhido"
                        tabIndex={-1}
                      />
                    </div>
                  )}
                  <div className="form-grid form-space">
                    <label className="field full">
                      Nome fictício
                      <input
                        required
                        minLength={2}
                        maxLength={100}
                        placeholder="Ex.: Pessoa de teste"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </label>
                    <label className="field">
                      Telefone fictício
                      <input
                        required
                        pattern="[0-9 ()+\-]{10,25}"
                        placeholder="Use apenas um contato de teste"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </label>
                    <label className="field">
                      E-mail (opcional)
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="teste@example.com"
                      />
                    </label>
                  </div>
                </>
              )}
              {mutation.error && (
                <p role="alert" className="error-message">
                  {mutation.error.message}
                </p>
              )}
              <div className="form-actions">
                <button
                  className="button"
                  disabled={mutation.isPending || (!review && (!time || !!weekend))}
                >
                  {mutation.isPending
                    ? "Registrando…"
                    : review
                      ? "Enviar solicitação de teste"
                      : "Revisar solicitação"}
                  <ArrowRight size={17} />
                </button>
              </div>
            </form>
          )}
        </div>
        <aside className="booking-aside">
          <CalendarDays size={32} />
          <h2>Seu tempo importa.</h2>
          <p>Uma solicitação simples, pensada para você.</p>
          <div className="info-card">
            <h3>Como funciona?</h3>
            <p>
              1. Escolha um serviço demonstrativo.
              <br />
              2. Selecione um horário disponível.
              <br />
              3. Revise os dados fictícios.
              <br />
              4. Acompanhe no painel.
            </p>
          </div>
          <p>
            A confirmação é feita pela profissional. Nesta demonstração, todas as operações são de
            teste.
          </p>
        </aside>
      </div>
    </PublicLayout>
  );
}
