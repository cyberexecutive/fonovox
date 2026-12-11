import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  HomeTestimonials,
  INITIAL_VISIBLE_TESTIMONIALS,
  TESTIMONIALS,
} from "@/components/fonovox/testimonials";
import {
  buildMonthlySeries,
  buildMonthlySpecialtySeries,
  buildSpecialtyDistribution,
  buildUnifiedAppointments,
  filterDataBySpecialty,
  resolveDashboardData,
} from "@/lib/dashboard-analytics";
import { totals, type DemoData } from "@/lib/demo";

function emptyDemoData(): DemoData {
  return {
    services: [],
    clients: [],
    appointments: [],
    finances: [],
    posts: [],
    settings: {
      id: 1,
      name: "Fonovox",
      whatsapp: "",
      phone: "",
      address: "",
      instagram: "",
      hours: "",
      bio: "",
      start_hour: 8,
      end_hour: 18,
      available_days: "1,2,3,4,5",
    },
  };
}

afterEach(() => {
  cleanup();
});

describe("HomeTestimonials (10 depoimentos, 4 visíveis inicialmente)", () => {
  it("renders 4 testimonial cards initially and toggles to reveal all 10", () => {
    expect(TESTIMONIALS).toHaveLength(10);
    expect(INITIAL_VISIBLE_TESTIMONIALS).toBe(4);

    render(<HomeTestimonials />);

    expect(screen.getAllByRole("article")).toHaveLength(4);
    const toggle = screen.getByRole("button", { name: /ver mais 6 depoimentos/i });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggle);
    expect(screen.getAllByRole("article")).toHaveLength(10);
    expect(screen.getByRole("button", { name: /mostrar menos depoimentos/i })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: /mostrar menos depoimentos/i }));
    expect(screen.getAllByRole("article")).toHaveLength(4);
  });
});

describe("Dashboard analytics (10 clientes fictícios, média R$ 200,00 e séries de gráficos)", () => {
  it("provides 10 served clients with exact R$ 200,00 average ticket across 6 months", () => {
    const resolved = resolveDashboardData(emptyDemoData(), "2026-12-10");

    expect(resolved.usingDemoClients).toBe(true);
    expect(resolved.servedClients).toHaveLength(10);
    expect(resolved.completedCount).toBe(20);
    expect(resolved.averageTicket).toBe(200);

    const financialTotals = totals(resolved.data.finances);
    expect(financialTotals.revenue).toBe(4000);
    expect(financialTotals.revenue / resolved.completedCount).toBe(200);
    expect(financialTotals.result).toBe(financialTotals.revenue - financialTotals.expense);
  });

  it("builds 6-month historical series for bar and time-series charts and specialty slices for pie chart", () => {
    const resolved = resolveDashboardData(emptyDemoData(), "2026-12-10");

    const series = buildMonthlySeries(resolved.data.finances, resolved.data.appointments);
    expect(series).toHaveLength(6);
    expect(series.reduce((sum, p) => sum + p.appointments, 0)).toBe(20);
    expect(series.reduce((sum, p) => sum + p.revenue, 0)).toBe(4000);
    for (const point of series) {
      expect(point.result).toBe(point.revenue - point.expense);
    }

    const slices = buildSpecialtyDistribution(
      resolved.data.appointments,
      resolved.data.services,
      resolved.data.finances,
    );
    expect(slices.length).toBeGreaterThanOrEqual(4);
    expect(slices.reduce((sum, s) => sum + s.count, 0)).toBe(20);
    expect(slices.reduce((sum, s) => sum + s.revenue, 0)).toBe(4000);

    const specialtyBarSeries = buildMonthlySpecialtySeries(
      resolved.data.appointments,
      resolved.data.services,
      slices.map((s) => s.name),
    );
    expect(specialtyBarSeries).toHaveLength(6);
    expect(specialtyBarSeries.reduce((sum, p) => sum + p.total, 0)).toBe(20);
  });

  it("filters dashboard metrics and unified Atendimentos by specialty interactively", () => {
    const resolved = resolveDashboardData(emptyDemoData(), "2026-12-10");

    const allUnified = buildUnifiedAppointments(resolved.data, null, "2026-12-10");
    expect(allUnified.length).toBe(22); // 20 concluídos + 2 próximos

    const vocalOnly = buildUnifiedAppointments(resolved.data, "Terapia Vocal", "2026-12-10");
    expect(vocalOnly.length).toBeGreaterThan(0);
    expect(vocalOnly.every((row) => row.specialty === "Terapia Vocal")).toBe(true);

    const filteredData = filterDataBySpecialty(resolved.data, "Terapia Vocal");
    expect(filteredData.appointments.filter((a) => a.status === "Concluído")).toHaveLength(5);
    expect(totals(filteredData.finances).revenue).toBe(1020);
  });
});
