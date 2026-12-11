import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  CalendarDays,
  Clock,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { demoQuery } from "@/lib/demo-query";
import { dateLabel, localDate, money, totals, type DemoData } from "@/lib/demo";
import {
  buildMonthlySeries,
  buildSpecialtyDistribution,
  resolveDashboardData,
} from "@/lib/dashboard-analytics";
import { HistoricalTimeSeriesChart, MonthlyBarChart, SpecialtyPieChart } from "./dashboard-charts";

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
  const series = buildMonthlySeries(data, []);
  return <MonthlyBarChart series={series} />;
}

export function Dashboard() {
  const { data: sourceData } = useSuspenseQuery(demoQuery());
  const today = localDate();
  const { data, usingDemoClients, servedClients, completedCount, averageTicket } =
    resolveDashboardData(sourceData, today);

  const monthFinances = data.finances.filter((r) => r.date.startsWith(today.slice(0, 7)));
  const monthTotals = totals(monthFinances);
  const allTotals = totals(data.finances);
  const pending = data.appointments.filter((a) => a.status === "Pendente").length;
  const confirmed = data.appointments.filter((a) => a.status === "Confirmado").length;

  const monthlySeries = buildMonthlySeries(data.finances, data.appointments);
  const specialtySlices = buildSpecialtyDistribution(
    data.appointments,
    data.services,
    data.finances,
  );

  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-dot" /> VISÃO GERAL
          </span>
          <h1>Bem-vinda, Inês.</h1>
          <p>Acompanhe sua agenda, clientes, especialidades e finanças em um só lugar.</p>
          {usingDemoClients && (
            <span className="dashboard-demo-badge">
              <Sparkles size={13} aria-hidden="true" />
              Base demonstrativa ativa · {servedClients.length} clientes atendidos (média{" "}
              {money(averageTicket)}/atendimento)
            </span>
          )}
        </div>
        <Link to="/painel/agenda" className="button small">
          <CalendarDays size={16} /> Ver agenda <ArrowUpRight size={15} />
        </Link>
      </div>

      <div className="metric-grid">
        {[
          [
            Users,
            "Clientes atendidos",
            servedClients.length,
            `${data.clients.length} cadastrados na base ativa`,
          ],
          [
            CalendarDays,
            "Atendimentos concluídos",
            completedCount,
            `Ticket médio de ${money(averageTicket)} · ${pending} pend. / ${confirmed} conf.`,
          ],
          [
            Wallet,
            "Receita acumulada",
            money(allTotals.revenue),
            `${money(monthTotals.revenue)} no mês atual`,
          ],
          [
            TrendingUp,
            "Resultado líquido",
            money(allTotals.result),
            `${money(allTotals.expense)} em despesas no período`,
          ],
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

      <section className="admin-card dashboard-section-card">
        <div className="card-heading">
          <h2>Série histórica financeira</h2>
          <span>Evolução de faturamento e resultado nos últimos 6 meses</span>
        </div>
        <HistoricalTimeSeriesChart series={monthlySeries} />
      </section>

      <div className="dashboard-charts-grid">
        <section className="admin-card">
          <div className="card-heading">
            <h2>Receitas × Despesas</h2>
            <span>Gráfico de barras mensal</span>
          </div>
          <MonthlyBarChart series={monthlySeries} />
        </section>

        <section className="admin-card">
          <div className="card-heading">
            <h2>Atendimentos por especialidade</h2>
            <span>Gráfico de pizza · distribuição clínica</span>
          </div>
          <SpecialtyPieChart slices={specialtySlices} />
        </section>
      </div>

      <div className="dashboard-grid">
        <section className="admin-card">
          <div className="card-heading">
            <h2>Clientes atendidos ({servedClients.length})</h2>
            <span>Média de {money(averageTicket)} por atendimento</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Especialidade</th>
                  <th>Sessões</th>
                  <th>Média</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {servedClients.map((client) => (
                  <tr key={client.id}>
                    <td>
                      <strong>{client.name}</strong>
                      <small>Último em {dateLabel(client.lastDate)}</small>
                    </td>
                    <td>{client.specialty}</td>
                    <td>
                      <span className="status-badge positive">{client.sessions}x</span>
                    </td>
                    <td>{money(client.averageTicket)}</td>
                    <td className="revenue-text">{money(client.totalRevenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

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
  const { data: sourceData } = useSuspenseQuery(demoQuery());
  const { data, averageTicket } = resolveDashboardData(sourceData);
  const search = useSearch({ from: "/painel" });
  const navigate = useNavigate({ from: "/painel" });
  const rows = data.finances.filter(
    (r) => (!search.start || r.date >= search.start) && (!search.end || r.date <= search.end),
  );
  const filteredAppointments = data.appointments.filter(
    (a) => (!search.start || a.date >= search.start) && (!search.end || a.date <= search.end),
  );
  const t = totals(rows);
  const completedInPeriod = filteredAppointments.filter((a) => a.status === "Concluído").length;
  const periodAverage =
    completedInPeriod > 0 ? Math.round((t.revenue / completedInPeriod) * 100) / 100 : averageTicket;

  const monthlySeries = buildMonthlySeries(rows, filteredAppointments);
  const specialtySlices = buildSpecialtyDistribution(filteredAppointments, data.services, rows);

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
          <span>Atendimentos concluídos</span>
          <strong>{completedInPeriod}</strong>
          <small>Ticket médio de {money(periodAverage)}</small>
        </div>
      </div>

      <section className="admin-card dashboard-section-card">
        <div className="card-heading">
          <h2>Série histórica financeira</h2>
          <span>Resultado = Receitas − Despesas</span>
        </div>
        <HistoricalTimeSeriesChart series={monthlySeries} />
      </section>

      <div className="dashboard-charts-grid">
        <section className="admin-card">
          <div className="card-heading">
            <h2>Receitas × Despesas</h2>
            <span>Gráfico de barras mensal</span>
          </div>
          <MonthlyBarChart series={monthlySeries} />
        </section>

        <section className="admin-card">
          <div className="card-heading">
            <h2>Distribuição por especialidade</h2>
            <span>Gráfico de pizza</span>
          </div>
          <SpecialtyPieChart slices={specialtySlices} />
        </section>
      </div>
    </>
  );
}
