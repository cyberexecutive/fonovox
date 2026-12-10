import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowUpRight, CalendarDays, Clock, TrendingUp, Users, Wallet } from "lucide-react";
import { demoQuery } from "@/lib/demo-query";
import { dateLabel, localDate, money, totals, type DemoData } from "@/lib/demo";

export function AppointmentTable({
  data,
  rows,
}: {
  data: DemoData;
  rows: DemoData["appointments"];
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Serviço</th>
            <th>Data e horário</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a) => (
            <tr key={a.id}>
              <td>
                <strong>
                  {data.clients.find((c) => c.id === a.client_id)?.name ?? "Horário bloqueado"}
                </strong>
              </td>
              <td>{data.services.find((s) => s.id === a.service_id)?.name ?? "Bloqueio"}</td>
              <td>
                {dateLabel(a.date)} · {a.time.slice(0, 5)}
              </td>
              <td>
                <span
                  className={`status-badge ${a.status === "Confirmado" || a.status === "Concluído" ? "positive" : ""}`}
                >
                  {a.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <p className="empty-state">Nenhum atendimento neste período.</p>}
    </div>
  );
}

export function FinanceChart({ data }: { data: DemoData["finances"] }) {
  const months = Array.from(new Set(data.map((r) => r.date.slice(0, 7))))
    .sort()
    .slice(-6);
  const max = Math.max(
    1,
    ...months.map((m) =>
      Math.max(
        totals(data.filter((r) => r.date.startsWith(m))).revenue,
        totals(data.filter((r) => r.date.startsWith(m))).expense,
      ),
    ),
  );

  return (
    <div className="finance-chart">
      <div className="chart-legend">
        <span className="revenue-key" />
        Receitas <span className="expense-key" />
        Despesas
      </div>
      <div className="bars">
        {months.map((m) => {
          const t = totals(data.filter((r) => r.date.startsWith(m)));
          return (
            <div className="bar-group" key={m}>
              <div className="bar-pair">
                <div
                  className="revenue-bar"
                  style={{ height: `${Math.max(4, (t.revenue / max) * 160)}px` }}
                  title={money(t.revenue)}
                >
                  <span>{money(t.revenue)}</span>
                </div>
                <div
                  className="expense-bar"
                  style={{ height: `${Math.max(4, (t.expense / max) * 160)}px` }}
                  title={money(t.expense)}
                >
                  <span>{money(t.expense)}</span>
                </div>
              </div>
              <span>
                {new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(
                  new Date(m + "-15T12:00:00"),
                )}
              </span>
            </div>
          );
        })}
        {months.length === 0 && <p className="empty-state">Nenhum lançamento no período.</p>}
      </div>
    </div>
  );
}

export function Dashboard() {
  const { data } = useSuspenseQuery(demoQuery());
  const today = localDate();
  const month = data.finances.filter((r) => r.date.startsWith(today.slice(0, 7)));
  const t = totals(month);
  const day = data.appointments.filter((a) => a.date === today && a.status !== "Cancelado");
  const pending = data.appointments.filter((a) => a.status === "Pendente").length;
  const confirmed = data.appointments.filter((a) => a.status === "Confirmado").length;

  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-dot" /> VISÃO GERAL
          </span>
          <h1>Bem-vinda, Inês.</h1>
          <p>Acompanhe sua agenda, clientes, especialidades e finanças em um só lugar.</p>
        </div>
        <Link to="/painel/agenda" className="button small">
          <CalendarDays size={16} /> Ver agenda <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="metric-grid">
        {[
          [
            CalendarDays,
            "Agendamentos hoje",
            day.length,
            `${pending} pendentes · ${confirmed} confirmados`,
          ],
          [Users, "Clientes cadastrados", data.clients.length, "Base ativa da clínica"],
          [Wallet, "Receitas do mês", money(t.revenue), `${month.length} lançamentos no período`],
          [TrendingUp, "Resultado do mês", money(t.result), `${money(t.expense)} em despesas`],
        ].map(([Icon, title, value, note]) => {
          const I = Icon as typeof Clock;
          return (
            <div className="metric-card" key={String(title)}>
              <div>
                <span>{String(title)}</span>
                <I size={18} />
              </div>
              <strong>{String(value)}</strong>
              <small>{String(note)}</small>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="admin-card">
          <div className="card-heading">
            <h2>Próximos atendimentos</h2>
            <Link to="/painel/agenda" className="text-link">
              Ver todos <ArrowUpRight size={15} />
            </Link>
          </div>
          <AppointmentTable
            data={data}
            rows={data.appointments
              .filter((a) => a.date >= today && ["Pendente", "Confirmado"].includes(a.status))
              .slice(0, 6)}
          />
        </section>

        <section className="admin-card">
          <div className="card-heading">
            <h2>Resumo financeiro</h2>
            <span>Últimos meses</span>
          </div>
          <FinanceChart data={data.finances} />
        </section>
      </div>

      <section className="admin-welcome">
        <span className="icon-box">
          <Clock size={24} strokeWidth={1.5} />
        </span>
        <div>
          <h2>Mais clareza para a rotina clínica.</h2>
          <p>Gerencie horários, atualize especialidades e publique novos conteúdos no blog.</p>
        </div>
        <Link to="/painel/blog" className="button outline small">
          Gerenciar blog <ArrowUpRight size={15} />
        </Link>
      </section>
    </>
  );
}

export function Reports() {
  const { data } = useSuspenseQuery(demoQuery());
  const search = useSearch({ from: "/painel" });
  const navigate = useNavigate({ from: "/painel" });
  const rows = data.finances.filter(
    (r) => (!search.start || r.date >= search.start) && (!search.end || r.date <= search.end),
  );
  const t = totals(rows);

  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-dot" /> INDICADORES
          </span>
          <h1>Relatórios</h1>
          <p>Acompanhe a evolução financeira e o volume de atendimentos por período.</p>
        </div>
      </div>

      <div className="filter-row">
        <label className="field">
          De
          <input
            type="date"
            value={search.start ?? ""}
            onChange={(e) => navigate({ search: (prev) => ({ ...prev, start: e.target.value }) })}
          />
        </label>
        <label className="field">
          Até
          <input
            type="date"
            value={search.end ?? ""}
            onChange={(e) => navigate({ search: (prev) => ({ ...prev, end: e.target.value }) })}
          />
        </label>
      </div>

      <div className="metric-grid">
        {[
          ["Receitas", t.revenue],
          ["Despesas", t.expense],
          ["Resultado", t.result],
        ].map(([label, n]) => (
          <div className="metric-card" key={String(label)}>
            <span>{String(label)}</span>
            <strong>{money(Number(n))}</strong>
          </div>
        ))}
        <div className="metric-card">
          <span>Atendimentos</span>
          <strong>
            {
              data.appointments.filter(
                (a) =>
                  (!search.start || a.date >= search.start) &&
                  (!search.end || a.date <= search.end),
              ).length
            }
          </strong>
        </div>
      </div>

      <section className="admin-card">
        <div className="card-heading">
          <h2>Evolução financeira</h2>
          <span>Resultado = Receitas − Despesas</span>
        </div>
        <FinanceChart data={rows} />
      </section>
    </>
  );
}
