import { useHydrated } from "@tanstack/react-router";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { money } from "@/lib/demo";
import type { MonthlyMetricPoint, SpecialtySlice } from "@/lib/dashboard-analytics";

interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
  payload?: MonthlyMetricPoint;
}

function formatAxisCurrency(value: number): string {
  if (value >= 1000) return `R$ ${(value / 1000).toFixed(1).replace(".", ",")}k`;
  return `R$ ${value}`;
}

function CurrencyTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;

  return (
    <div className="chart-glass-tooltip">
      <strong>{label}</strong>
      <div className="chart-glass-tooltip-rows">
        {payload.map((entry) => (
          <div className="chart-glass-tooltip-row" key={String(entry.name)}>
            <span className="chart-tooltip-dot" style={{ backgroundColor: entry.color }} />
            <span>{entry.name}</span>
            <strong>{money(Number(entry.value ?? 0))}</strong>
          </div>
        ))}
        {row && (
          <div className="chart-glass-tooltip-meta">
            <span>
              {row.appointments} {row.appointments === 1 ? "atendimento" : "atendimentos"}
            </span>
            {row.averageTicket > 0 && <span>Média {money(row.averageTicket)}</span>}
          </div>
        )}
      </div>
    </div>
  );
}

function SpecialtyTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload?: SpecialtySlice }[];
}) {
  const slice = payload?.[0]?.payload;
  if (!active || !slice) return null;

  return (
    <div className="chart-glass-tooltip">
      <strong>{slice.name}</strong>
      <div className="chart-glass-tooltip-rows">
        <div className="chart-glass-tooltip-row">
          <span className="chart-tooltip-dot" style={{ backgroundColor: slice.color }} />
          <span>Atendimentos</span>
          <strong>
            {slice.count} ({slice.percentage}%)
          </strong>
        </div>
        <div className="chart-glass-tooltip-row">
          <span className="chart-tooltip-dot" style={{ backgroundColor: "#B88A3D" }} />
          <span>Receita</span>
          <strong>{money(slice.revenue)}</strong>
        </div>
      </div>
    </div>
  );
}

export function MonthlyBarChart({ series }: { series: MonthlyMetricPoint[] }) {
  const hydrated = useHydrated();

  if (series.length === 0) {
    return <p className="empty-state">Nenhum lançamento disponível para o gráfico de barras.</p>;
  }

  return (
    <div className="analytics-chart-wrap" data-testid="chart-bars">
      <div className="chart-legend">
        <span className="revenue-key" />
        Receitas <span className="expense-key" />
        Despesas
      </div>
      <div className="chart-canvas" style={{ height: 260 }}>
        {hydrated ? (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart data={series} margin={{ top: 12, right: 10, left: -8, bottom: 2 }} barGap={6}>
              <CartesianGrid
                strokeDasharray="3 4"
                stroke="rgba(128, 80, 31, 0.14)"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "#6e5549", fontSize: 12 }}
                axisLine={{ stroke: "rgba(128, 80, 31, 0.2)" }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatAxisCurrency}
                tick={{ fill: "#6e5549", fontSize: 11.5 }}
                axisLine={false}
                tickLine={false}
                width={66}
              />
              <Tooltip
                content={<CurrencyTooltip />}
                cursor={{ fill: "rgba(217, 182, 111, 0.14)" }}
              />
              <Bar
                dataKey="revenue"
                name="Receitas"
                fill="#173D31"
                radius={[8, 8, 2, 2]}
                maxBarSize={28}
              />
              <Bar
                dataKey="expense"
                name="Despesas"
                fill="#B88A3D"
                radius={[8, 8, 2, 2]}
                maxBarSize={28}
              />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="chart-placeholder" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}

export function SpecialtyPieChart({ slices }: { slices: SpecialtySlice[] }) {
  const hydrated = useHydrated();
  const totalSessions = slices.reduce((sum, s) => sum + s.count, 0);

  if (slices.length === 0) {
    return <p className="empty-state">Nenhum atendimento concluído para o gráfico de pizza.</p>;
  }

  return (
    <div className="analytics-chart-wrap" data-testid="chart-pie">
      <div className="pie-layout">
        <div className="pie-canvas" style={{ height: 230 }}>
          {hydrated ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={54}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                >
                  {slices.map((slice) => (
                    <Cell key={slice.name} fill={slice.color} />
                  ))}
                </Pie>
                <Tooltip content={<SpecialtyTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="chart-placeholder" aria-hidden="true" />
          )}
          <div className="pie-center-label" aria-hidden="true">
            <strong>{totalSessions}</strong>
            <span>sessões</span>
          </div>
        </div>

        <ul className="pie-legend-list">
          {slices.map((slice) => (
            <li key={slice.name}>
              <span className="pie-legend-swatch" style={{ backgroundColor: slice.color }} />
              <span className="pie-legend-name">{slice.name}</span>
              <span className="pie-legend-meta">
                <strong>{slice.percentage}%</strong> · {slice.count}x ({money(slice.revenue)})
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function HistoricalTimeSeriesChart({ series }: { series: MonthlyMetricPoint[] }) {
  const hydrated = useHydrated();

  if (series.length === 0) {
    return <p className="empty-state">Nenhum dado histórico disponível neste período.</p>;
  }

  return (
    <div className="analytics-chart-wrap" data-testid="chart-timeseries">
      <div className="chart-legend">
        <span className="revenue-key" />
        Faturamento (Receita)
        <span className="result-key" />
        Resultado líquido
      </div>
      <div className="chart-canvas" style={{ height: 270 }}>
        {hydrated ? (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart data={series} margin={{ top: 14, right: 14, left: -6, bottom: 2 }}>
              <defs>
                <linearGradient id="fonovoxRevenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#173D31" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#173D31" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="fonovoxResultFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#651D2B" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#651D2B" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 4"
                stroke="rgba(128, 80, 31, 0.14)"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                tick={{ fill: "#6e5549", fontSize: 12 }}
                axisLine={{ stroke: "rgba(128, 80, 31, 0.2)" }}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatAxisCurrency}
                tick={{ fill: "#6e5549", fontSize: 11.5 }}
                axisLine={false}
                tickLine={false}
                width={66}
              />
              <Tooltip content={<CurrencyTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                name="Faturamento"
                stroke="#173D31"
                strokeWidth={2.5}
                fill="url(#fonovoxRevenueFill)"
                dot={{ r: 4, fill: "#173D31", stroke: "#FFFFFF", strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
              <Area
                type="monotone"
                dataKey="result"
                name="Resultado líquido"
                stroke="#651D2B"
                strokeWidth={2.2}
                fill="url(#fonovoxResultFill)"
                dot={{ r: 3.5, fill: "#651D2B", stroke: "#FFFFFF", strokeWidth: 1.8 }}
                activeDot={{ r: 5.5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="chart-placeholder" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
