import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { z } from "zod";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  Clock,
  LogOut,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { LoadError, Missing, PageIntro, PublicLayout } from "@/components/fonovox/layout";
import { AuthPanel } from "@/components/fonovox/auth-panel";
import { demoQuery } from "@/lib/demo-query";
import { bookDemo } from "@/lib/demo.functions";
import { dateLabel, localDate, meta, overlaps } from "@/lib/demo";
import { getUserDisplayName, getUserInitials, useAuthSession } from "@/lib/auth";

export const Route = createFileRoute("/agendamento")({
  validateSearch: z.object({ servico: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(demoQuery()),
  component: Booking,
  errorComponent: LoadError,
  notFoundComponent: Missing,
  head: () =>
    meta(
      "Agendamento",
      "Entre com sua conta Google, Microsoft, Apple ou e-mail e solicite o agendamento da sua consulta na Fonovox.",
      "/agendamento",
    ),
});

function Booking() {
  const { data } = useSuspenseQuery(demoQuery());
  const search = Route.useSearch();
  const { user, loading, isAuthenticated, isManager, signOut } = useAuthSession();
  const activeServices = data.services.filter((s) => s.active);
  const initialService = activeServices.some((s) => s.id === search.servico)
    ? (search.servico ?? "")
    : "";

  const [serviceId, setService] = useState(initialService);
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

  useEffect(() => {
    if (!user) return;
    const defaultName = getUserDisplayName(user);
    if (!name && defaultName && defaultName !== "Conta Fonovox") {
      setName(defaultName);
    }
    if (!email && user.email) {
      setEmail(user.email);
    }
  }, [user, name, email]);

  const service = activeServices.find((s) => s.id === serviceId);
  const slots: string[] = [];
  for (let h = data.settings.start_hour; h < data.settings.end_hour; h++) {
    const t = `${String(h).padStart(2, "0")}:00`;
    if (h * 60 + (service?.duration ?? 50) <= data.settings.end_hour * 60) slots.push(t);
  }

  const dayOfWeek = date ? String(new Date(date + "T12:00:00").getDay() || 7) : "";
  const unavailableDay =
    !!date &&
    (!data.settings.available_days.split(",").includes(dayOfWeek) ||
      !service?.available_days.split(",").includes(dayOfWeek));

  const message = `Olá! Gostaria de confirmar minha solicitação de agendamento na Fonovox.\nNome: ${name}\nEspecialidade: ${service?.name ?? ""}\nData: ${date}\nHorário: ${time}\nTelefone: ${phone}`;

  return (
    <PublicLayout>
      <PageIntro
        eyebrow="AGENDAMENTO"
        title="Reserve um momento para você."
        description="Acesse com sua conta Google, Microsoft, Apple ou cadastro por e-mail para solicitar seu atendimento na Fonovox."
      />

      <div className="section-width page-body">
        {loading ? (
          <div className="empty-glass-card">
            <span className="empty-icon">
              <ShieldCheck size={26} />
            </span>
            <h2>Carregando sua conta…</h2>
            <p>Verificando sua sessão para liberar o agendamento online.</p>
          </div>
        ) : !isAuthenticated || !user ? (
          <div className="booking-layout">
            <AuthPanel
              embedded
              badge="Acesso do cliente"
              title="Entre para agendar sua consulta"
              subtitle="Use sua conta Google, Microsoft, Apple ou crie seu cadastro com e-mail e senha."
              redirectPath="/agendamento"
            />

            <aside className="booking-aside">
              <CalendarDays size={30} strokeWidth={1.6} />
              <h2>Por que fazer login?</h2>
              <p>
                Sua conta identifica suas solicitações com mais segurança e agiliza o preenchimento
                dos dados na hora de agendar.
              </p>
              <div className="info-card" style={{ marginTop: 20 }}>
                <h3>Como funciona</h3>
                <p>
                  1. Entre com Google, Microsoft, Apple ou crie sua conta por e-mail.
                  <br />
                  2. Escolha a especialidade, data e horário disponível.
                  <br />
                  3. Confirme sua solicitação e acompanhe o retorno da clínica.
                </p>
              </div>
              {data.settings.hours && (
                <p>
                  <strong>Horários de atendimento:</strong> {data.settings.hours}
                </p>
              )}
            </aside>
          </div>
        ) : (
          <>
            <div className="client-session-bar">
              <div className="client-session-info">
                <span className="admin-avatar">{getUserInitials(user)}</span>
                <div>
                  <strong>{getUserDisplayName(user)}</strong>
                  <small>{user.email}</small>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span className="client-role-pill">
                  <ShieldCheck size={14} /> {isManager ? "Conta de gestor" : "Cliente conectado"}
                </span>
                {isManager && (
                  <Link to="/painel" className="button outline small">
                    Abrir painel <ArrowUpRight size={14} />
                  </Link>
                )}
                <button type="button" className="button outline small" onClick={signOut}>
                  <LogOut size={14} /> Sair
                </button>
              </div>
            </div>

            {activeServices.length === 0 ? (
              <div className="empty-glass-card">
                <span className="empty-icon">
                  <CalendarDays size={26} />
                </span>
                <h2>Agenda online em preparação</h2>
                <p>
                  As especialidades e horários para agendamento online estarão disponíveis assim que
                  forem publicados pela clínica.
                </p>
                <div className="form-actions" style={{ justifyContent: "center" }}>
                  {isManager ? (
                    <Link to="/painel/servicos" className="button">
                      Cadastrar especialidades no painel <ArrowUpRight size={16} />
                    </Link>
                  ) : (
                    <Link to="/contato" className="button">
                      Ver canais de contato <ArrowUpRight size={16} />
                    </Link>
                  )}
                  <Link to="/a-fonovox" className="button outline">
                    Conhecer a Fonovox
                  </Link>
                </div>
              </div>
            ) : (
              <div className="booking-layout">
                <div className="booking-main">
                  {mutation.isSuccess ? (
                    <div className="success-message">
                      <span className="success-badge">
                        <Check size={24} />
                      </span>
                      <h2>Solicitação registrada com sucesso</h2>
                      <p style={{ marginTop: 8 }}>
                        Seu pedido de agendamento está com status <strong>Pendente</strong> e será
                        confirmado pela Fonovox.
                      </p>
                      <pre className="whatsapp-preview">{message}</pre>
                      <div className="form-actions">
                        {data.settings.whatsapp && (
                          <a
                            className="button emerald"
                            href={`https://wa.me/${data.settings.whatsapp}?text=${encodeURIComponent(message)}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <MessageCircle size={17} /> Enviar pelo WhatsApp
                          </a>
                        )}
                        <button
                          type="button"
                          className="button outline"
                          onClick={() => {
                            mutation.reset();
                            setReview(false);
                            setTime("");
                          }}
                        >
                          Nova solicitação
                        </button>
                      </div>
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
                        <span className={!review ? "active" : ""}>01 · Escolha o horário</span>
                        <span className={review ? "active" : ""}>02 · Revise e confirme</span>
                      </div>

                      {review ? (
                        <div className="info-card">
                          <h3>Confira os dados da sua solicitação</h3>
                          <p>
                            <strong>{service?.name}</strong> · {dateLabel(date)} às {time}
                          </p>
                          <p>
                            {name} · {phone}
                          </p>
                          {email && <p>{email}</p>}
                          <p style={{ marginTop: 10 }}>
                            Status inicial: Pendente de confirmação pela clínica.
                          </p>
                          <div className="form-actions">
                            <button
                              type="button"
                              className="text-link"
                              onClick={() => setReview(false)}
                            >
                              Alterar informações
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="form-grid">
                            <label className="field">
                              Especialidade
                              <select
                                value={serviceId}
                                onChange={(e) => {
                                  setService(e.target.value);
                                  setTime("");
                                }}
                                required
                              >
                                <option value="">Selecione uma especialidade</option>
                                {activeServices.map((s) => (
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
                              <h3>
                                <Clock size={15} className="inline-icon" />
                                Horários disponíveis
                              </h3>
                              {unavailableDay ? (
                                <p className="error-message">
                                  Não há atendimento configurado para o dia selecionado. Escolha
                                  outra data.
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
                                        (date === localDate() &&
                                          t <= new Date().toTimeString().slice(0, 5))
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
                              Nome completo
                              <input
                                required
                                minLength={2}
                                maxLength={100}
                                placeholder="Informe seu nome"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                              />
                            </label>
                            <label className="field">
                              Telefone ou WhatsApp
                              <input
                                required
                                pattern="[0-9 ()+\-]{10,25}"
                                placeholder="(00) 00000-0000"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                              />
                            </label>
                            <label className="field">
                              E-mail
                              <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="seu@email.com"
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
                          disabled={mutation.isPending || (!review && (!time || !!unavailableDay))}
                        >
                          {mutation.isPending
                            ? "Registrando…"
                            : review
                              ? "Confirmar solicitação"
                              : "Revisar solicitação"}
                          <ArrowRight size={17} />
                        </button>
                      </div>
                    </form>
                  )}
                </div>

                <aside className="booking-aside">
                  <CalendarDays size={30} strokeWidth={1.6} />
                  <h2>Seu tempo importa.</h2>
                  <p>Uma solicitação simples, organizada e sem burocracia.</p>
                  <div className="info-card" style={{ marginTop: 20 }}>
                    <h3>Como funciona</h3>
                    <p>
                      1. Selecione a especialidade desejada.
                      <br />
                      2. Escolha a data e um horário disponível.
                      <br />
                      3. Revise seus dados de contato.
                      <br />
                      4. Aguarde a confirmação da Fonovox.
                    </p>
                  </div>
                  {data.settings.hours && (
                    <p>
                      <strong>Horários de atendimento:</strong> {data.settings.hours}
                    </p>
                  )}
                </aside>
              </div>
            )}
          </>
        )}
      </div>
    </PublicLayout>
  );
}
