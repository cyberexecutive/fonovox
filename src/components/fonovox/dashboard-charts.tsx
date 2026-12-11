import { useState } from "react";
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
import type {
  MonthlyMetricPoint,
  MonthlySpecialtyBarPoint,
  SpecialtySlice,
} from "@/lib/dashboard-analytics";

interface TooltipEntry {
  name?: string;
  value?: number;
  color?: string;
  payload?: MonthlyMetricPoint;
}

interface SpecialtyBarTooltipEntry {
  name?: string;
  value?: number;
  color?: string;
}

function formatAxisCurrency(value: number): string {
  if (value >= 1000) return `R$ ${(value / 1000).toFixed(1).replace(".", ",")}k`;
  return `R$ ${value}`;
}

function CurrencyTooltip({
  active,
  payload,
  label,
  valueKind = "currency",
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  valueKind?: "currency" | "count";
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
            <strong>
              {valueKind === "count"
                ? `${Number(entry.value ?? 0)} ${Number(entry.value ?? 0) === 1 ? "sessão" : "sessões"}`
                : money(Number(entry.value ?? 0))}
            </strong>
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

function SpecialtyBarTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: SpecialtyBarTooltipEntry[];
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const nonZero = payload.filter((entry) => Number(entry.value ?? 0) > 0);
  if (nonZero.length === 0) return null;
  const total = nonZero.reduce((sum, entry) => sum + Number(entry.value ?? 0), 0);

  return (
    <div className="chart-glass-tooltip">
      <strong>{label}</strong>
      <div className="chart-glass-tooltip-rows">
        {nonZero.map((entry) => (
          <div className="chart-glass-tooltip-row" key={String(entry.name)}>
            <span className="chart-tooltip-dot" style={{ backgroundColor: entry.color }} />
            <span>{entry.name}</span>
            <strong>{Number(entry.value ?? 0)}x</strong>
          </div>
        ))}
        <div className="chart-glass-tooltip-meta">
          <span>Total no mês</span>
          <span>
            {total} {total === 1 ? "atendimento" : "atendimentos"}
          </span>
        </div>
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

export function MonthlyBarChart({
  series,
  specialtySeries,
  slices,
  selectedSpecialty,
  onSelectSpecialty,
}: {
  series: MonthlyMetricPoint[];
  specialtySeries?: MonthlySpecialtyBarPoint[];
  slices?: SpecialtySlice[];
  selectedSpecialty?: string | null;
  onSelectSpecialty?: (specialty: string | null) => void;
}) {
  const hydrated = useHydrated();
  const [mode, setMode] = useState<"financial" | "specialty">("financial");

  const hasSpecialtyBreakdown = Boolean(
    specialtySeries && specialtySeries.length > 0 && slices && slices.length > 0,
  );
  const activeMode = hasSpecialtyBreakdown ? mode : "financial";
  const selectedColor = slices?.find((s) => s.name === selectedSpecialty)?.color ?? "#173D31";

  if (series.length === 0) {
    return <p className="empty-state">Nenhum lançamento disponível para o gráfico de barras.</p>;
  }

  return (
    <div className="analytics-chart-wrap" data-testid="chart-bars">
      <div className="chart-toolbar">
        <div className="chart-legend">
          {activeMode === "financial" ? (
            selectedSpecialty ? (
              <>
                <span className="chart-key-dot" style={{ backgroundColor: selectedColor }} />
                Faturamento · {selectedSpecialty}
              </>
            ) : (
              <>
                <span className="revenue-key" />
                Receitas <span className="expense-key" />
                Despesas
              </>
            )
          ) : (
            <span className="chart-hint">Clique em uma barra para filtrar por tipo</span>
          )}
        </div>

        {hasSpecialtyBreakdown && (
          <div className="chart-mode-toggle" role="group" aria-label="Modo do gráfico de barras">
            <button
              type="button"
              className={activeMode === "financial" ? "is-active" : ""}
              onClick={() => setMode("financial")}
            >
              Financeiro
            </button>
            <button
              type="button"
              className={activeMode === "specialty" ? "is-active" : ""}
              onClick={() => setMode("specialty")}
            >
              Por tipo
            </button>
          </div>
        )}
      </div>

      <div className="chart-canvas" style={{ height: 280 }}>
        {hydrated ? (
          activeMode === "specialty" && specialtySeries && slices ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart data={specialtySeries} margin={{ top: 14, right: 16, left: 0, bottom: 6 }}>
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
                  tickMargin={8}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#6e5549", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip
                  content={<SpecialtyBarTooltip />}
                  cursor={{ fill: "rgba(217, 182, 111, 0.14)" }}
                />
                {slices.map((slice) => {
                  const dimmed = Boolean(selectedSpecialty && selectedSpecialty !== slice.name);
                  return (
                    <Bar
                      key={slice.name}
                      dataKey={slice.name}
                      name={slice.name}
                      stackId="types"
                      fill={slice.color}
                      fillOpacity={dimmed ? 0.25 : 1}
                      maxBarSize={36}
                      style={{ cursor: onSelectSpecialty ? "pointer" : "default" }}
                      onClick={() => {
                        if (!onSelectSpecialty) return;
                        onSelectSpecialty(selectedSpecialty === slice.name ? null : slice.name);
                      }}
                    />
                  );
                })}
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={series}
                margin={{ top: 14, right: 16, left: 4, bottom: 6 }}
                barGap={6}
              >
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
                  tickMargin={8}
                />
                <YAxis
                  domain={[
                    0,
                    (dataMax: number) => Math.max(200, Math.ceil((dataMax * 1.18) / 100) * 100),
                  ]}
                  tickFormatter={formatAxisCurrency}
                  tick={{ fill: "#6e5549", fontSize: 11.5 }}
                  axisLine={false}
                  tickLine={false}
                  width={74}
                />
                <Tooltip
                  content={<CurrencyTooltip />}
                  cursor={{ fill: "rgba(217, 182, 111, 0.14)" }}
                />
                <Bar
                  dataKey="revenue"
                  name={selectedSpecialty ? `Receita (${selectedSpecialty})` : "Receitas"}
                  fill={selectedColor}
                  radius={[8, 8, 2, 2]}
                  maxBarSize={30}
                />
                {!selectedSpecialty && (
                  <Bar
                    dataKey="expense"
                    name="Despesas"
                    fill="#B88A3D"
                    radius={[8, 8, 2, 2]}
                    maxBarSize={30}
                  />
                )}
              </BarChart>
            </ResponsiveContainer>
          )
        ) : (
          <div className="chart-placeholder" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}

export function SpecialtyPieChart({
  slices,
  selectedSpecialty,
  onSelectSpecialty,
}: {
  slices: SpecialtySlice[];
  selectedSpecialty?: string | null;
  onSelectSpecialty?: (specialty: string | null) => void;
}) {
  const hydrated = useHydrated();
  const totalSessions = slices.reduce((sum, s) => sum + s.count, 0);
  const activeSlice = selectedSpecialty
    ? (slices.find((s) => s.name === selectedSpecialty) ?? null)
    : null;

  if (slices.length === 0) {
    return <p className="empty-state">Nenhum atendimento concluído para o gráfico de pizza.</p>;
  }

  return (
    <div className="analytics-chart-wrap" data-testid="chart-pie">
      <div className="pie-layout">
        <div className="pie-canvas" style={{ height: 224 }}>
          {hydrated ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <PieChart>
                <Pie
                  data={slices}
                  dataKey="count"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={90}
                  paddingAngle={3}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                  onClick={(entry: SpecialtySlice) => {
                    if (!onSelectSpecialty || !entry?.name) return;
                    onSelectSpecialty(selectedSpecialty === entry.name ? null : entry.name);
                  }}
                >
                  {slices.map((slice) => {
                    const dimmed = Boolean(selectedSpecialty && selectedSpecialty !== slice.name);
                    return (
                      <Cell
                        key={slice.name}
                        fill={slice.color}
                        fillOpacity={dimmed ? 0.28 : 1}
                        style={{ cursor: onSelectSpecialty ? "pointer" : "default" }}
                      />
                    );
                  })}
                </Pie>
                <Tooltip content={<SpecialtyTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="chart-placeholder" aria-hidden="true" />
          )}
          <div className="pie-center-label" aria-hidden="true">
            <strong>{activeSlice ? `${activeSlice.percentage}%` : totalSessions}</strong>
            <span>{activeSlice ? `${activeSlice.count} sessões` : "sessões"}</span>
          </div>
        </div>

        <div className="pie-legend-list" role="list">
          {slices.map((slice) => {
            const isActive = selectedSpecialty === slice.name;
            const isDimmed = Boolean(selectedSpecialty && !isActive);
            return (
              <button
                key={slice.name}
                type="button"
                role="listitem"
                className={`pie-legend-item ${isActive ? "is-active" : ""} ${isDimmed ? "is-dimmed" : ""}`}
                aria-pressed={isActive}
                onClick={() => {
                  if (!onSelectSpecialty) return;
                  onSelectSpecialty(isActive ? null : slice.name);
                }}
              >
                <span className="pie-legend-main">
                  <span className="pie-legend-swatch" style={{ backgroundColor: slice.color }} />
                  <span className="pie-legend-name">{slice.name}</span>
                </span>
                <span className="pie-legend-meta">
                  <strong>{slice.percentage}%</strong> · {slice.count}x · {money(slice.revenue)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function HistoricalTimeSeriesChart({
  series,
  selectedSpecialty,
  accentColor = "#173D31",
}: {
  series: MonthlyMetricPoint[];
  selectedSpecialty?: string | null;
  accentColor?: string;
}) {
  const hydrated = useHydrated();
  const [metric, setMetric] = useState<"financial" | "volume">("financial");

  if (series.length === 0) {
    return <p className="empty-state">Nenhum dado histórico disponível neste período.</p>;
  }

  return (
    <div className="analytics-chart-wrap" data-testid="chart-timeseries">
      <div className="chart-toolbar">
        <div className="chart-legend">
          {metric === "volume" ? (
            <>
              <span className="chart-key-dot" style={{ backgroundColor: accentColor }} />
              {selectedSpecialty
                ? `Atendimentos · ${selectedSpecialty}`
                : "Volume mensal de atendimentos"}
            </>
          ) : selectedSpecialty ? (
            <>
              <span className="chart-key-dot" style={{ backgroundColor: accentColor }} />
              Faturamento histórico · {selectedSpecialty}
            </>
          ) : (
            <>
              <span className="revenue-key" />
              Faturamento (Receita)
              <span className="result-key" />
              Resultado líquido
            </>
          )}
        </div>

        <div className="chart-mode-toggle" role="group" aria-label="Métrica da série histórica">
          <button
            type="button"
            className={metric === "financial" ? "is-active" : ""}
            onClick={() => setMetric("financial")}
          >
            Faturamento
          </button>
          <button
            type="button"
            className={metric === "volume" ? "is-active" : ""}
            onClick={() => setMetric("volume")}
          >
            Atendimentos
          </button>
        </div>
      </div>

      <div className="chart-canvas" style={{ height: 290 }}>
        {hydrated ? (
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <AreaChart data={series} margin={{ top: 16, right: 20, left: 6, bottom: 8 }}>
              <defs>
                <linearGradient id="fonovoxRevenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentColor} stopOpacity={0.28} />
                  <stop offset="95%" stopColor={accentColor} stopOpacity={0.02} />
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
                tickMargin={8}
              />
              <YAxis
                allowDecimals={metric === "financial"}
                domain={
                  metric === "financial"
                    ? [
                        0,
                        (dataMax: number) => Math.max(200, Math.ceil((dataMax * 1.18) / 100) * 100),
                      ]
                    : [0, "auto"]
                }
                tickFormatter={(value: number) =>
                  metric === "financial" ? formatAxisCurrency(value) : String(value)
                }
                tick={{ fill: "#6e5549", fontSize: 11.5 }}
                axisLine={false}
                tickLine={false}
                width={metric === "financial" ? 74 : 42}
              />
              <Tooltip
                content={<CurrencyTooltip valueKind={metric === "volume" ? "count" : "currency"} />}
              />
              {metric === "volume" ? (
                <Area
                  type="monotone"
                  dataKey="appointments"
                  name={selectedSpecialty ? `Atendimentos (${selectedSpecialty})` : "Atendimentos"}
                  stroke={accentColor}
                  strokeWidth={2.5}
                  fill="url(#fonovoxRevenueFill)"
                  dot={{ r: 4, fill: accentColor, stroke: "#FFFFFF", strokeWidth: 2 }}
                  activeDot={{ r: 6 }}
                />
              ) : (
                <>
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    name={selectedSpecialty ? `Faturamento (${selectedSpecialty})` : "Faturamento"}
                    stroke={accentColor}
                    strokeWidth={2.5}
                    fill="url(#fonovoxRevenueFill)"
                    dot={{ r: 4, fill: accentColor, stroke: "#FFFFFF", strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                  {!selectedSpecialty && (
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
                  )}
                </>
              )}
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="chart-placeholder" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
