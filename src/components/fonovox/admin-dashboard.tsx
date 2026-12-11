import { useState } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  CalendarDays,
  ClipboardList,
  Clock,
  Filter,
  Search,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { demoQuery } from "@/lib/demo-query";
import { dateLabel, localDate, money, totals, type DemoData } from "@/lib/demo";
import {
  buildMonthlySeries,
  buildMonthlySpecialtySeries,
  buildSpecialtyDistribution,
  buildUnifiedAppointments,
  filterDataBySpecialty,
  resolveDashboardData,
  type SpecialtySlice,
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

function SpecialtyFilterBar({
  slices,
  selectedSpecialty,
  onSelect,
}: {
  slices: SpecialtySlice[];
  selectedSpecialty: string | null;
  onSelect: (specialty: string | null) => void;
}) {
  if (slices.length === 0) return null;

  return (
    <div className="specialty-filter-bar" role="group" aria-label="Filtrar por tipo de atendimento">
      <span className="specialty-filter-label">
        <Filter size={13} aria-hidden="true" />
        Tipo de atendimento:
      </span>
      <div className="specialty-filter-chips">
        <button
          type="button"
          className={`specialty-chip ${selectedSpecialty === null ? "is-active" : ""}`}
          aria-pressed={selectedSpecialty === null}
          onClick={() => onSelect(null)}
        >
          Todos os tipos
        </button>
        {slices.map((slice) => {
          const isActive = selectedSpecialty === slice.name;
          return (
            <button
              key={slice.name}
              type="button"
              className={`specialty-chip ${isActive ? "is-active" : ""}`}
              aria-pressed={isActive}
              onClick={() => onSelect(isActive ? null : slice.name)}
            >
              <span className="specialty-chip-dot" style={{ backgroundColor: slice.color }} />
              <span>{slice.name}</span>
              <small>{slice.count}</small>
            </button>
          );
        })}
        {selectedSpecialty && (
          <button
            type="button"
            className="specialty-chip specialty-chip-clear"
            onClick={() => onSelect(null)}
          >
            <X size={12} aria-hidden="true" />
            Limpar
          </button>
        )}
      </div>
    </div>
  );
}

export function Dashboard() {
  const { data: sourceData } = useSuspenseQuery(demoQuery());
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);

  const today = localDate();
  const { data, usingDemoClients, servedClients, averageTicket } = resolveDashboardData(
    sourceData,
    today,
  );

  // Full slices & full 6-month timeline anchor (so filtered series keep the same 6-month x-axis)
  const specialtySlices = buildSpecialtyDistribution(
    data.appointments,
    data.services,
    data.finances,
  );
  const fullMonthlySeries = buildMonthlySeries(data.finances, data.appointments);
  const allMonthKeys = fullMonthlySeries.map((point) => point.monthKey);

  // Filtered view according to interactive specialty selection
  const filtered = filterDataBySpecialty(data, selectedSpecialty);
  const activeSeries = buildMonthlySeries(filtered.finances, filtered.appointments, allMonthKeys);
  const specialtyBarSeries = buildMonthlySpecialtySeries(
    data.appointments,
    data.services,
    specialtySlices.map((s) => s.name),
    allMonthKeys,
  );

  const selectedSlice = selectedSpecialty
    ? (specialtySlices.find((s) => s.name === selectedSpecialty) ?? null)
    : null;
  const activeAccentColor = selectedSlice?.color ?? "#173D31";

  const filteredCompletedCount = filtered.appointments.filter(
    (a) => a.status === "Concluído",
  ).length;
  const filteredUpcomingCount = filtered.appointments.filter(
    (a) => a.date >= today && ["Pendente", "Confirmado"].includes(a.status),
  ).length;
  const filteredTotals = totals(filtered.finances);
  const monthTotals = totals(filtered.finances.filter((r) => r.date.startsWith(today.slice(0, 7))));
  const activeAverageTicket =
    filteredCompletedCount > 0
      ? Math.round((filteredTotals.revenue / filteredCompletedCount) * 100) / 100
      : averageTicket;

  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-dot" /> VISÃO GERAL
          </span>
          <h1>Bem-vinda, Inês.</h1>
          <p>Acompanhe indicadores, tipos de atendimento, agenda e evolução financeira.</p>
          {usingDemoClients && (
            <span className="dashboard-demo-badge">
              <Sparkles size={13} aria-hidden="true" />
              Base demonstrativa · {servedClients.length} clientes · média {money(averageTicket)}
              /atendimento
            </span>
          )}
        </div>
        <div className="admin-title-actions">
          <Link to="/painel/atendimentos" className="button outline small">
            <ClipboardList size={16} /> Ver atendimentos
          </Link>
          <Link to="/painel/agenda" className="button small">
            <CalendarDays size={16} /> Ver agenda <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>

      {/* 1. Indicadores principais */}
      <div className="metric-grid">
        {[
          [
            CalendarDays,
            selectedSpecialty ? `Atendimentos · ${selectedSpecialty}` : "Atendimentos",
            filteredCompletedCount,
            `${filteredUpcomingCount} agendados · ${servedClients.length} clientes na base`,
          ],
          [
            Users,
            "Ticket médio",
            money(activeAverageTicket),
            selectedSpecialty
              ? `Média em ${selectedSpecialty}`
              : "Média geral por atendimento concluído",
          ],
          [
            Wallet,
            "Receita acumulada",
            money(filteredTotals.revenue),
            `${money(monthTotals.revenue)} no mês atual`,
          ],
          selectedSlice
            ? [
                TrendingUp,
                "Participação do tipo",
                `${selectedSlice.percentage}%`,
                `${selectedSlice.count} sessões concluídas no período`,
              ]
            : [
                TrendingUp,
                "Resultado líquido",
                money(filteredTotals.result),
                `${money(filteredTotals.expense)} em despesas no período`,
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

      {/* 2. Filtro interativo por tipo de atendimento */}
      <SpecialtyFilterBar
        slices={specialtySlices}
        selectedSpecialty={selectedSpecialty}
        onSelect={setSelectedSpecialty}
      />

      {/* 3. Gráficos de Pizza e Barras */}
      <div className="dashboard-charts-grid">
        <section className="admin-card">
          <div className="card-heading">
            <div>
              <h2>Tipos de atendimento</h2>
              <span className="card-heading-sub">Clique em uma fatia ou item para filtrar</span>
            </div>
          </div>
          <SpecialtyPieChart
            slices={specialtySlices}
            selectedSpecialty={selectedSpecialty}
            onSelectSpecialty={setSelectedSpecialty}
          />
        </section>

        <section className="admin-card">
          <div className="card-heading">
            <div>
              <h2>Desempenho mensal</h2>
              <span className="card-heading-sub">
                {selectedSpecialty
                  ? `Faturamento mensal · ${selectedSpecialty}`
                  : "Barras interativas por financeiro ou tipo"}
              </span>
            </div>
          </div>
          <MonthlyBarChart
            series={activeSeries}
            specialtySeries={specialtyBarSeries}
            slices={specialtySlices}
            selectedSpecialty={selectedSpecialty}
            onSelectSpecialty={setSelectedSpecialty}
          />
        </section>
      </div>

      {/* 4. Série histórica no final do dashboard */}
      <section className="admin-card dashboard-section-card">
        <div className="card-heading">
          <div>
            <h2>Série histórica{selectedSpecialty ? ` · ${selectedSpecialty}` : ""}</h2>
            <span className="card-heading-sub">
              Evolução de faturamento, resultado e volume nos últimos 6 meses
            </span>
          </div>
        </div>
        <HistoricalTimeSeriesChart
          series={activeSeries}
          selectedSpecialty={selectedSpecialty}
          accentColor={activeAccentColor}
        />
      </section>
    </>
  );
}

export function AttendancesPage() {
  const { data: sourceData } = useSuspenseQuery(demoQuery());
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);
  const [statusTab, setStatusTab] = useState<"all" | "completed" | "upcoming">("all");
  const [query, setQuery] = useState("");

  const today = localDate();
  const { data, usingDemoClients, servedClients, averageTicket } = resolveDashboardData(
    sourceData,
    today,
  );

  const specialtySlices = buildSpecialtyDistribution(
    data.appointments,
    data.services,
    data.finances,
  );
  const unifiedAppointments = buildUnifiedAppointments(data, selectedSpecialty, today);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleAppointments = unifiedAppointments.filter((row) => {
    if (statusTab === "completed" && row.status !== "Concluído") return false;
    if (statusTab === "upcoming" && !row.isUpcoming) return false;
    if (!normalizedQuery) return true;
    return (
      row.clientName.toLowerCase().includes(normalizedQuery) ||
      row.specialty.toLowerCase().includes(normalizedQuery) ||
      row.status.toLowerCase().includes(normalizedQuery) ||
      dateLabel(row.date).toLowerCase().includes(normalizedQuery)
    );
  });

  const completedRows = unifiedAppointments.filter((r) => r.status === "Concluído");
  const upcomingRows = unifiedAppointments.filter((r) => r.isUpcoming);
  const totalRevenue = completedRows.reduce((sum, r) => sum + r.amount, 0);
  const activeAverage =
    completedRows.length > 0
      ? Math.round((totalRevenue / completedRows.length) * 100) / 100
      : averageTicket;

  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-dot" /> GESTÃO FONOVOX
          </span>
          <h1>Atendimentos</h1>
          <p>Consulte, filtre por especialidade e acompanhe todos os atendimentos da clínica.</p>
          {usingDemoClients && (
            <span className="dashboard-demo-badge">
              <Sparkles size={13} aria-hidden="true" />
              Base demonstrativa · {servedClients.length} clientes · média {money(averageTicket)}
              /atendimento
            </span>
          )}
        </div>
        <div className="admin-title-actions">
          <Link to="/painel" className="button outline small">
            Ver dashboard
          </Link>
          <Link to="/painel/agenda" className="button small">
            <CalendarDays size={16} /> Abrir agenda <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>

      <div className="metric-grid">
        {[
          [
            ClipboardList,
            "Total exibido",
            unifiedAppointments.length,
            selectedSpecialty ? `Em ${selectedSpecialty}` : "Concluídos e agendados",
          ],
          [
            CalendarDays,
            "Concluídos",
            completedRows.length,
            `${upcomingRows.length} próximos agendados`,
          ],
          [Wallet, "Valor realizado", money(totalRevenue), "Soma dos atendimentos concluídos"],
          [TrendingUp, "Ticket médio", money(activeAverage), "Média por atendimento concluído"],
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

      <SpecialtyFilterBar
        slices={specialtySlices}
        selectedSpecialty={selectedSpecialty}
        onSelect={setSelectedSpecialty}
      />

      <section
        className="admin-card dashboard-section-card"
        aria-labelledby="pagina-atendimentos-heading"
      >
        <div className="card-heading card-heading-wrap">
          <div>
            <h2 id="pagina-atendimentos-heading">
              Lista de atendimentos{selectedSpecialty ? ` · ${selectedSpecialty}` : ""}
            </h2>
            <span className="card-heading-sub">
              {visibleAppointments.length}{" "}
              {visibleAppointments.length === 1 ? "registro exibido" : "registros exibidos"}
            </span>
          </div>

          <div className="card-heading-controls">
            <label className="search-field attendances-search">
              <Search size={15} aria-hidden="true" />
              <input
                type="search"
                aria-label="Buscar atendimentos"
                placeholder="Buscar cliente, tipo ou status…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>

            <div
              className="chart-mode-toggle"
              role="tablist"
              aria-label="Filtrar status de atendimentos"
            >
              <button
                type="button"
                role="tab"
                aria-selected={statusTab === "all"}
                className={statusTab === "all" ? "is-active" : ""}
                onClick={() => setStatusTab("all")}
              >
                Todos ({unifiedAppointments.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={statusTab === "completed"}
                className={statusTab === "completed" ? "is-active" : ""}
                onClick={() => setStatusTab("completed")}
              >
                Concluídos ({completedRows.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={statusTab === "upcoming"}
                className={statusTab === "upcoming" ? "is-active" : ""}
                onClick={() => setStatusTab("upcoming")}
              >
                Próximos ({upcomingRows.length})
              </button>
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Tipo de atendimento</th>
                <th>Data e horário</th>
                <th>Valor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visibleAppointments.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.clientName}</strong>
                  </td>
                  <td>{row.specialty}</td>
                  <td>
                    {dateLabel(row.date)} · {row.time.slice(0, 5)}
                  </td>
                  <td className="revenue-text">{money(row.amount)}</td>
                  <td>
                    <span
                      className={`status-badge ${row.status === "Confirmado" || row.status === "Concluído" ? "positive" : ""}`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {visibleAppointments.length === 0 && (
            <p className="empty-state">Nenhum atendimento encontrado para este filtro.</p>
          )}
        </div>
      </section>
    </>
  );
}

export function Reports() {
  const { data: sourceData } = useSuspenseQuery(demoQuery());
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(null);
  const { data, averageTicket } = resolveDashboardData(sourceData);
  const search = useSearch({ from: "/painel" });
  const navigate = useNavigate({ from: "/painel" });

  const dateFilteredFinances = data.finances.filter(
    (r) => (!search.start || r.date >= search.start) && (!search.end || r.date <= search.end),
  );
  const dateFilteredAppointments = data.appointments.filter(
    (a) => (!search.start || a.date >= search.start) && (!search.end || a.date <= search.end),
  );

  const dateScopedData: DemoData = {
    ...data,
    finances: dateFilteredFinances,
    appointments: dateFilteredAppointments,
  };

  const specialtySlices = buildSpecialtyDistribution(
    dateFilteredAppointments,
    data.services,
    dateFilteredFinances,
  );
  const fullMonthKeys = buildMonthlySeries(dateFilteredFinances, dateFilteredAppointments).map(
    (p) => p.monthKey,
  );

  const filtered = filterDataBySpecialty(dateScopedData, selectedSpecialty);
  const t = totals(filtered.finances);
  const completedInPeriod = filtered.appointments.filter((a) => a.status === "Concluído").length;
  const periodAverage =
    completedInPeriod > 0 ? Math.round((t.revenue / completedInPeriod) * 100) / 100 : averageTicket;

  const monthlySeries = buildMonthlySeries(filtered.finances, filtered.appointments, fullMonthKeys);
  const specialtyBarSeries = buildMonthlySpecialtySeries(
    dateFilteredAppointments,
    data.services,
    specialtySlices.map((s) => s.name),
    fullMonthKeys,
  );
  const activeAccentColor =
    specialtySlices.find((s) => s.name === selectedSpecialty)?.color ?? "#173D31";

  return (
    <>
      <div className="admin-title">
        <div>
          <span className="eyebrow">
            <span className="eyebrow-dot" /> INDICADORES
          </span>
          <h1>Relatórios</h1>
          <p>Acompanhe a evolução financeira e o volume de atendimentos por período e tipo.</p>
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

      <SpecialtyFilterBar
        slices={specialtySlices}
        selectedSpecialty={selectedSpecialty}
        onSelect={setSelectedSpecialty}
      />

      <div className="dashboard-charts-grid">
        <section className="admin-card">
          <div className="card-heading">
            <div>
              <h2>Tipos de atendimento</h2>
              <span className="card-heading-sub">Clique para filtrar os indicadores</span>
            </div>
          </div>
          <SpecialtyPieChart
            slices={specialtySlices}
            selectedSpecialty={selectedSpecialty}
            onSelectSpecialty={setSelectedSpecialty}
          />
        </section>

        <section className="admin-card">
          <div className="card-heading">
            <div>
              <h2>Desempenho mensal</h2>
              <span className="card-heading-sub">Barras interativas por período</span>
            </div>
          </div>
          <MonthlyBarChart
            series={monthlySeries}
            specialtySeries={specialtyBarSeries}
            slices={specialtySlices}
            selectedSpecialty={selectedSpecialty}
            onSelectSpecialty={setSelectedSpecialty}
          />
        </section>
      </div>

      <section className="admin-card dashboard-section-card">
        <div className="card-heading">
          <div>
            <h2>Série histórica financeira</h2>
            <span className="card-heading-sub">Resultado = Receitas − Despesas</span>
          </div>
        </div>
        <HistoricalTimeSeriesChart
          series={monthlySeries}
          selectedSpecialty={selectedSpecialty}
          accentColor={activeAccentColor}
        />
      </section>
    </>
  );
}
