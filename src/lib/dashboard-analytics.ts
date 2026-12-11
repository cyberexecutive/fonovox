import { localDate, totals, type DemoData } from "./demo";

export const DEFAULT_SESSION_AVERAGE = 200;

export const CHART_PALETTE = [
  "#173D31", // Verde esmeralda
  "#B88A3D", // Dourado
  "#651D2B", // Bordeaux
  "#80501F", // Bronze
  "#D9B66F", // Champagne
  "#39271F", // Café
] as const;

export interface MonthlyMetricPoint {
  monthKey: string;
  label: string;
  revenue: number;
  expense: number;
  result: number;
  appointments: number;
  averageTicket: number;
}

export interface MonthlySpecialtyBarPoint {
  monthKey: string;
  label: string;
  total: number;
  [specialty: string]: string | number;
}

export interface SpecialtySlice {
  name: string;
  count: number;
  revenue: number;
  percentage: number;
  color: string;
}

export interface ServedClientSummary {
  id: string;
  name: string;
  specialty: string;
  sessions: number;
  totalRevenue: number;
  averageTicket: number;
  lastDate: string;
}

export interface UnifiedAppointmentRow {
  id: string;
  clientName: string;
  specialty: string;
  date: string;
  time: string;
  amount: number;
  status: string;
  isUpcoming: boolean;
}

export interface ResolvedDashboardData {
  data: DemoData;
  usingDemoClients: boolean;
  servedClients: ServedClientSummary[];
  completedCount: number;
  averageTicket: number;
}

function shiftMonthDate(referenceDate: string, monthOffset: number, day: number): string {
  const [yearStr, monthStr, dayStr] = referenceDate.split("-");
  const baseYear = Number(yearStr) || 2026;
  const baseMonth = (Number(monthStr) || 1) - 1;
  const baseDay = Number(dayStr) || 10;

  const target = new Date(baseYear, baseMonth + monthOffset, 1);
  const lastDayOfMonth = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  const maxAllowedDay = monthOffset === 0 ? Math.min(day, Math.max(1, baseDay)) : day;
  const safeDay = Math.min(maxAllowedDay, lastDayOfMonth);

  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, "0");
  const d = String(safeDay).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function futureDateInCurrentMonth(referenceDate: string, daysAhead: number): string {
  const [yearStr, monthStr, dayStr] = referenceDate.split("-");
  const target = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr) + daysAhead);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, "0");
  const d = String(target.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatMonthLabel(monthKey: string): string {
  const rawLabel = new Intl.DateTimeFormat("pt-BR", {
    month: "short",
    year: "2-digit",
  })
    .format(new Date(`${monthKey}-15T12:00:00`))
    .replace(".", "");
  return rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);
}

const DEMO_SERVICES: DemoData["services"] = [
  {
    id: "f1000000-0000-4000-8000-000000000001",
    name: "Terapia Vocal",
    description: "Reabilitação, condicionamento e aperfeiçoamento vocal.",
    duration: 50,
    price: 200,
    active: true,
    audience: "Adultos e profissionais da voz",
    available_days: "1,2,3,4,5",
  },
  {
    id: "f1000000-0000-4000-8000-000000000002",
    name: "Linguagem Infantil",
    description: "Acompanhamento do desenvolvimento de fala e linguagem infantil.",
    duration: 50,
    price: 200,
    active: true,
    audience: "Crianças e famílias",
    available_days: "1,2,3,4,5",
  },
  {
    id: "f1000000-0000-4000-8000-000000000003",
    name: "Fala e Dicção",
    description: "Aprimoramento articulatório, fluência e clareza comunicativa.",
    duration: 50,
    price: 200,
    active: true,
    audience: "Jovens e adultos",
    available_days: "1,2,3,4,5",
  },
  {
    id: "f1000000-0000-4000-8000-000000000004",
    name: "Motricidade Orofacial",
    description: "Avaliação e terapia das funções orofaciais e deglutição.",
    duration: 50,
    price: 200,
    active: true,
    audience: "Todas as idades",
    available_days: "1,2,3,4,5",
  },
  {
    id: "f1000000-0000-4000-8000-000000000005",
    name: "Avaliação Fonoaudiológica",
    description: "Avaliação clínica integrada da comunicação humana.",
    duration: 60,
    price: 200,
    active: true,
    audience: "Todas as idades",
    available_days: "1,2,3,4,5",
  },
  {
    id: "f1000000-0000-4000-8000-000000000006",
    name: "Reabilitação Auditiva",
    description: "Acompanhamento funcional e treino de habilidades auditivas.",
    duration: 50,
    price: 220,
    active: true,
    audience: "Adultos e idosos",
    available_days: "1,2,3,4,5",
  },
];

interface FictionalClientSpec {
  id: string;
  name: string;
  phone: string;
  email: string;
  serviceId: string;
}

const DEMO_CLIENT_SPECS: readonly FictionalClientSpec[] = [
  {
    id: "f2000000-0000-4000-8000-000000000001",
    name: "Mariana Silva",
    phone: "(11) 98101-1001",
    email: "mariana.silva@demo.fonovox.local",
    serviceId: "f1000000-0000-4000-8000-000000000001",
  },
  {
    id: "f2000000-0000-4000-8000-000000000002",
    name: "Carlos Eduardo Mendes",
    phone: "(11) 98102-1002",
    email: "carlos.mendes@demo.fonovox.local",
    serviceId: "f1000000-0000-4000-8000-000000000003",
  },
  {
    id: "f2000000-0000-4000-8000-000000000003",
    name: "Beatriz Oliveira",
    phone: "(11) 98103-1003",
    email: "beatriz.oliveira@demo.fonovox.local",
    serviceId: "f1000000-0000-4000-8000-000000000002",
  },
  {
    id: "f2000000-0000-4000-8000-000000000004",
    name: "Rafael Santos",
    phone: "(11) 98104-1004",
    email: "rafael.santos@demo.fonovox.local",
    serviceId: "f1000000-0000-4000-8000-000000000005",
  },
  {
    id: "f2000000-0000-4000-8000-000000000005",
    name: "Fernanda Costa",
    phone: "(11) 98105-1005",
    email: "fernanda.costa@demo.fonovox.local",
    serviceId: "f1000000-0000-4000-8000-000000000004",
  },
  {
    id: "f2000000-0000-4000-8000-000000000006",
    name: "Lucas Almeida",
    phone: "(11) 98106-1006",
    email: "lucas.almeida@demo.fonovox.local",
    serviceId: "f1000000-0000-4000-8000-000000000001",
  },
  {
    id: "f2000000-0000-4000-8000-000000000007",
    name: "Patrícia Nogueira",
    phone: "(11) 98107-1007",
    email: "patricia.nogueira@demo.fonovox.local",
    serviceId: "f1000000-0000-4000-8000-000000000006",
  },
  {
    id: "f2000000-0000-4000-8000-000000000008",
    name: "Gabriel Ferreira",
    phone: "(11) 98108-1008",
    email: "gabriel.ferreira@demo.fonovox.local",
    serviceId: "f1000000-0000-4000-8000-000000000003",
  },
  {
    id: "f2000000-0000-4000-8000-000000000009",
    name: "Juliana Rocha",
    phone: "(11) 98109-1009",
    email: "juliana.rocha@demo.fonovox.local",
    serviceId: "f1000000-0000-4000-8000-000000000002",
  },
  {
    id: "f2000000-0000-4000-8000-000000000010",
    name: "Roberto Azevedo",
    phone: "(11) 98110-1010",
    email: "roberto.azevedo@demo.fonovox.local",
    serviceId: "f1000000-0000-4000-8000-000000000004",
  },
];

interface FictionalSessionSpec {
  index: number;
  clientIdx: number;
  monthOffset: number;
  day: number;
  time: string;
  amount: number;
  method: string;
}

// 20 completed sessions across 10 clients and 6 months = R$ 4.000,00 total -> exact R$ 200,00 average
const DEMO_SESSIONS: readonly FictionalSessionSpec[] = [
  // M-5 (2 sessions, R$ 400)
  { index: 1, clientIdx: 0, monthOffset: -5, day: 8, time: "09:00:00", amount: 200, method: "Pix" },
  {
    index: 2,
    clientIdx: 2,
    monthOffset: -5,
    day: 18,
    time: "14:00:00",
    amount: 200,
    method: "Pix",
  },
  // M-4 (3 sessions, R$ 600)
  {
    index: 3,
    clientIdx: 1,
    monthOffset: -4,
    day: 6,
    time: "10:00:00",
    amount: 190,
    method: "Cartão",
  },
  {
    index: 4,
    clientIdx: 3,
    monthOffset: -4,
    day: 14,
    time: "11:00:00",
    amount: 220,
    method: "Pix",
  },
  {
    index: 5,
    clientIdx: 4,
    monthOffset: -4,
    day: 22,
    time: "15:00:00",
    amount: 190,
    method: "Pix",
  },
  // M-3 (3 sessions, R$ 580)
  { index: 6, clientIdx: 2, monthOffset: -3, day: 5, time: "09:00:00", amount: 180, method: "Pix" },
  {
    index: 7,
    clientIdx: 5,
    monthOffset: -3,
    day: 12,
    time: "16:00:00",
    amount: 200,
    method: "Cartão",
  },
  {
    index: 8,
    clientIdx: 0,
    monthOffset: -3,
    day: 21,
    time: "10:00:00",
    amount: 200,
    method: "Pix",
  },
  // M-2 (4 sessions, R$ 820)
  { index: 9, clientIdx: 6, monthOffset: -2, day: 4, time: "09:00:00", amount: 220, method: "Pix" },
  {
    index: 10,
    clientIdx: 1,
    monthOffset: -2,
    day: 10,
    time: "11:00:00",
    amount: 210,
    method: "Cartão",
  },
  {
    index: 11,
    clientIdx: 7,
    monthOffset: -2,
    day: 17,
    time: "14:00:00",
    amount: 180,
    method: "Pix",
  },
  {
    index: 12,
    clientIdx: 4,
    monthOffset: -2,
    day: 24,
    time: "16:00:00",
    amount: 210,
    method: "Pix",
  },
  // M-1 (4 sessions, R$ 800)
  {
    index: 13,
    clientIdx: 8,
    monthOffset: -1,
    day: 6,
    time: "09:00:00",
    amount: 200,
    method: "Pix",
  },
  {
    index: 14,
    clientIdx: 5,
    monthOffset: -1,
    day: 11,
    time: "15:00:00",
    amount: 200,
    method: "Cartão",
  },
  {
    index: 15,
    clientIdx: 3,
    monthOffset: -1,
    day: 19,
    time: "10:00:00",
    amount: 180,
    method: "Pix",
  },
  {
    index: 16,
    clientIdx: 0,
    monthOffset: -1,
    day: 25,
    time: "11:00:00",
    amount: 220,
    method: "Pix",
  },
  // Current month M (4 sessions, R$ 800)
  { index: 17, clientIdx: 2, monthOffset: 0, day: 2, time: "09:00:00", amount: 200, method: "Pix" },
  {
    index: 18,
    clientIdx: 7,
    monthOffset: 0,
    day: 4,
    time: "14:00:00",
    amount: 200,
    method: "Cartão",
  },
  { index: 19, clientIdx: 8, monthOffset: 0, day: 6, time: "10:00:00", amount: 220, method: "Pix" },
  { index: 20, clientIdx: 9, monthOffset: 0, day: 8, time: "16:00:00", amount: 180, method: "Pix" },
];

const DEMO_MONTHLY_EXPENSES = [
  { monthOffset: -5, amount: 180, description: "Insumos clínicos e higienização" },
  { monthOffset: -4, amount: 210, description: "Materiais terapêuticos e apoio" },
  { monthOffset: -3, amount: 220, description: "Manutenção de consultório" },
  { monthOffset: -2, amount: 260, description: "Insumos e gestão administrativa" },
  { monthOffset: -1, amount: 250, description: "Materiais clínicos e utilidades" },
  { monthOffset: 0, amount: 240, description: "Operação clínica mensal" },
] as const;

export function buildFictionalDashboardRecords(referenceDate = localDate()) {
  const clients: DemoData["clients"] = DEMO_CLIENT_SPECS.map((spec, idx) => ({
    id: spec.id,
    name: spec.name,
    phone: spec.phone,
    email: spec.email,
    birth_date: null,
    created_at: `${shiftMonthDate(referenceDate, -5 + Math.floor(idx / 2), 3 + idx)}T12:00:00Z`,
  }));

  const appointments: DemoData["appointments"] = DEMO_SESSIONS.map((session) => {
    const client = DEMO_CLIENT_SPECS[session.clientIdx]!;
    const date = shiftMonthDate(referenceDate, session.monthOffset, session.day);
    return {
      id: `f3000000-0000-4000-8000-${String(session.index).padStart(12, "0")}`,
      client_id: client.id,
      service_id: client.serviceId,
      date,
      time: session.time,
      duration: 50,
      status: "Concluído",
      created_at: `${date}T08:00:00Z`,
    };
  });

  // Two upcoming appointments so Atendimentos shows both completed and scheduled sessions
  appointments.push(
    {
      id: "f3000000-0000-4000-8000-000000000101",
      client_id: DEMO_CLIENT_SPECS[0]!.id,
      service_id: DEMO_CLIENT_SPECS[0]!.serviceId,
      date: futureDateInCurrentMonth(referenceDate, 1),
      time: "10:00:00",
      duration: 50,
      status: "Confirmado",
      created_at: `${referenceDate}T08:00:00Z`,
    },
    {
      id: "f3000000-0000-4000-8000-000000000102",
      client_id: DEMO_CLIENT_SPECS[9]!.id,
      service_id: DEMO_CLIENT_SPECS[9]!.serviceId,
      date: futureDateInCurrentMonth(referenceDate, 2),
      time: "15:00:00",
      duration: 50,
      status: "Pendente",
      created_at: `${referenceDate}T08:00:00Z`,
    },
  );

  const revenueEntries: DemoData["finances"] = DEMO_SESSIONS.map((session) => {
    const client = DEMO_CLIENT_SPECS[session.clientIdx]!;
    const service = DEMO_SERVICES.find((s) => s.id === client.serviceId)!;
    const date = shiftMonthDate(referenceDate, session.monthOffset, session.day);
    return {
      id: `f4000000-0000-4000-8000-${String(session.index).padStart(12, "0")}`,
      description: `Atendimento · ${client.name}`,
      category: service.name,
      type: "Receita",
      amount: session.amount,
      date,
      status: "Pago",
      method: session.method,
    };
  });

  const expenseEntries: DemoData["finances"] = DEMO_MONTHLY_EXPENSES.map((exp, idx) => ({
    id: `f4000000-0000-4000-8000-${String(100 + idx).padStart(12, "0")}`,
    description: exp.description,
    category: "Operacional",
    type: "Despesa",
    amount: exp.amount,
    date: shiftMonthDate(referenceDate, exp.monthOffset, 5),
    status: "Pago",
    method: "Pix",
  }));

  return {
    services: DEMO_SERVICES,
    clients,
    appointments,
    finances: [...revenueEntries, ...expenseEntries],
  };
}

export function resolveDashboardData(
  source: DemoData,
  referenceDate = localDate(),
): ResolvedDashboardData {
  const realCompletedCount = source.appointments.filter((a) => a.status === "Concluído").length;
  const needsDemoData = source.clients.length < 10 || realCompletedCount < 10;

  let merged: DemoData = source;
  if (needsDemoData) {
    const sample = buildFictionalDashboardRecords(referenceDate);
    const existingServiceIds = new Set(source.services.map((s) => s.id));
    const existingClientIds = new Set(source.clients.map((c) => c.id));
    const existingAppointmentIds = new Set(source.appointments.map((a) => a.id));
    const existingFinanceIds = new Set(source.finances.map((f) => f.id));

    merged = {
      ...source,
      services: [
        ...source.services,
        ...sample.services.filter((s) => !existingServiceIds.has(s.id)),
      ],
      clients: [...source.clients, ...sample.clients.filter((c) => !existingClientIds.has(c.id))],
      appointments: [
        ...source.appointments,
        ...sample.appointments.filter((a) => !existingAppointmentIds.has(a.id)),
      ],
      finances: [
        ...source.finances,
        ...sample.finances.filter((f) => !existingFinanceIds.has(f.id)),
      ],
    };
  }

  const servedClients = buildServedClientsSummary(merged);
  const completedCount = merged.appointments.filter((a) => a.status === "Concluído").length;
  const totalRevenue = totals(merged.finances).revenue;
  const averageTicket =
    completedCount > 0
      ? Math.round((totalRevenue / completedCount) * 100) / 100
      : DEFAULT_SESSION_AVERAGE;

  return {
    data: merged,
    usingDemoClients: needsDemoData,
    servedClients,
    completedCount,
    averageTicket,
  };
}

export function filterDataBySpecialty(
  data: DemoData,
  specialty: string | null,
): {
  appointments: DemoData["appointments"];
  finances: DemoData["finances"];
} {
  if (!specialty) {
    return { appointments: data.appointments, finances: data.finances };
  }

  const serviceNameById = new Map(data.services.map((s) => [s.id, s.name]));
  const appointments = data.appointments.filter((a) => {
    const name = a.service_id
      ? (serviceNameById.get(a.service_id) ?? "Atendimento clínico")
      : "Bloqueio";
    return name === specialty;
  });

  const finances = data.finances.filter(
    (f) => f.type === "Receita" && f.category.trim() === specialty,
  );

  return { appointments, finances };
}

export function buildMonthlySeries(
  finances: DemoData["finances"],
  appointments: DemoData["appointments"],
  allMonthKeys?: string[],
): MonthlyMetricPoint[] {
  const monthKeys =
    allMonthKeys && allMonthKeys.length > 0
      ? allMonthKeys
      : Array.from(
          new Set([
            ...finances.map((f) => f.date.slice(0, 7)),
            ...appointments.filter((a) => a.status === "Concluído").map((a) => a.date.slice(0, 7)),
          ]),
        )
          .sort()
          .slice(-6);

  return monthKeys.map((monthKey) => {
    const monthFinances = finances.filter((f) => f.date.startsWith(monthKey));
    const t = totals(monthFinances);
    const monthCompleted = appointments.filter(
      (a) => a.date.startsWith(monthKey) && a.status === "Concluído",
    ).length;

    return {
      monthKey,
      label: formatMonthLabel(monthKey),
      revenue: t.revenue,
      expense: t.expense,
      result: t.result,
      appointments: monthCompleted,
      averageTicket: monthCompleted > 0 ? Math.round((t.revenue / monthCompleted) * 100) / 100 : 0,
    };
  });
}

export function buildMonthlySpecialtySeries(
  appointments: DemoData["appointments"],
  services: DemoData["services"],
  specialtyNames: string[],
  allMonthKeys?: string[],
): MonthlySpecialtyBarPoint[] {
  const completed = appointments.filter((a) => a.status === "Concluído");
  const serviceNameById = new Map(services.map((s) => [s.id, s.name]));

  const monthKeys =
    allMonthKeys && allMonthKeys.length > 0
      ? allMonthKeys
      : Array.from(new Set(completed.map((a) => a.date.slice(0, 7))))
          .sort()
          .slice(-6);

  return monthKeys.map((monthKey) => {
    const point: MonthlySpecialtyBarPoint = {
      monthKey,
      label: formatMonthLabel(monthKey),
      total: 0,
    };

    for (const name of specialtyNames) {
      point[name] = 0;
    }

    for (const appt of completed) {
      if (!appt.date.startsWith(monthKey)) continue;
      const name = appt.service_id
        ? (serviceNameById.get(appt.service_id) ?? "Atendimento clínico")
        : "Atendimento clínico";
      if (name in point) {
        point[name] = Number(point[name]) + 1;
        point.total += 1;
      }
    }

    return point;
  });
}

export function buildSpecialtyDistribution(
  appointments: DemoData["appointments"],
  services: DemoData["services"],
  finances: DemoData["finances"],
): SpecialtySlice[] {
  const completed = appointments.filter((a) => a.status === "Concluído");
  const serviceMap = new Map(services.map((s) => [s.id, s]));

  const revenueByCategory = new Map<string, number>();
  for (const entry of finances) {
    if (entry.type !== "Receita") continue;
    const cat = entry.category.trim() || "Atendimentos";
    revenueByCategory.set(cat, (revenueByCategory.get(cat) ?? 0) + Number(entry.amount));
  }

  const counts = new Map<string, { count: number; estimatedRevenue: number }>();
  for (const appt of completed) {
    const svc = appt.service_id ? serviceMap.get(appt.service_id) : undefined;
    const name = svc?.name ?? "Atendimento clínico";
    const prev = counts.get(name) ?? { count: 0, estimatedRevenue: 0 };
    counts.set(name, {
      count: prev.count + 1,
      estimatedRevenue: prev.estimatedRevenue + (svc?.price || DEFAULT_SESSION_AVERAGE),
    });
  }

  const totalCount = Array.from(counts.values()).reduce((sum, item) => sum + item.count, 0);
  if (totalCount === 0) return [];

  return Array.from(counts.entries())
    .sort((a, b) => b[1].count - a[1].count)
    .map(([name, info], index) => ({
      name,
      count: info.count,
      revenue: revenueByCategory.get(name) ?? info.estimatedRevenue,
      percentage: Math.round((info.count / totalCount) * 100),
      color: CHART_PALETTE[index % CHART_PALETTE.length] ?? CHART_PALETTE[0],
    }));
}

export function buildUnifiedAppointments(
  data: DemoData,
  specialtyFilter: string | null,
  referenceDate = localDate(),
): UnifiedAppointmentRow[] {
  const serviceMap = new Map(data.services.map((s) => [s.id, s]));
  const clientMap = new Map(data.clients.map((c) => [c.id, c]));

  const revenueByDateClient = new Map<string, number>();
  for (const f of data.finances) {
    if (f.type !== "Receita") continue;
    revenueByDateClient.set(`${f.date}|${f.description.toLowerCase()}`, Number(f.amount));
  }

  return data.appointments
    .map((appt) => {
      const client = appt.client_id ? clientMap.get(appt.client_id) : undefined;
      const service = appt.service_id ? serviceMap.get(appt.service_id) : undefined;
      const clientName = client?.name ?? "Horário bloqueado";
      const specialty = service?.name ?? "Bloqueio";

      let amount = service?.price || DEFAULT_SESSION_AVERAGE;
      for (const [key, val] of revenueByDateClient.entries()) {
        if (key.startsWith(`${appt.date}|`) && key.includes(clientName.toLowerCase())) {
          amount = val;
          break;
        }
      }

      const isUpcoming =
        appt.date >= referenceDate && ["Pendente", "Confirmado"].includes(appt.status);

      return {
        id: appt.id,
        clientName,
        specialty,
        date: appt.date,
        time: appt.time,
        amount,
        status: appt.status,
        isUpcoming,
      };
    })
    .filter((row) => (!specialtyFilter ? true : row.specialty === specialtyFilter))
    .sort((a, b) => {
      if (a.isUpcoming !== b.isUpcoming) return a.isUpcoming ? -1 : 1;
      const dateCmp = b.date.localeCompare(a.date);
      return dateCmp !== 0 ? dateCmp : b.time.localeCompare(a.time);
    });
}

export function buildServedClientsSummary(data: DemoData): ServedClientSummary[] {
  const serviceMap = new Map(data.services.map((s) => [s.id, s]));
  const clientMap = new Map(data.clients.map((c) => [c.id, c]));

  const revenueByClientName = new Map<string, number>();
  for (const f of data.finances) {
    if (f.type !== "Receita") continue;
    for (const c of data.clients) {
      if (f.description.toLowerCase().includes(c.name.toLowerCase())) {
        revenueByClientName.set(c.id, (revenueByClientName.get(c.id) ?? 0) + Number(f.amount));
      }
    }
  }

  const grouped = new Map<
    string,
    { sessions: number; lastDate: string; specialty: string; estimatedRevenue: number }
  >();

  for (const appt of data.appointments) {
    if (appt.status !== "Concluído" || !appt.client_id) continue;
    const svc = appt.service_id ? serviceMap.get(appt.service_id) : undefined;
    const prev = grouped.get(appt.client_id);
    if (!prev) {
      grouped.set(appt.client_id, {
        sessions: 1,
        lastDate: appt.date,
        specialty: svc?.name ?? "Atendimento clínico",
        estimatedRevenue: svc?.price || DEFAULT_SESSION_AVERAGE,
      });
    } else {
      grouped.set(appt.client_id, {
        sessions: prev.sessions + 1,
        lastDate: appt.date > prev.lastDate ? appt.date : prev.lastDate,
        specialty: prev.specialty,
        estimatedRevenue: prev.estimatedRevenue + (svc?.price || DEFAULT_SESSION_AVERAGE),
      });
    }
  }

  return Array.from(grouped.entries())
    .map(([clientId, stats]) => {
      const client = clientMap.get(clientId);
      const totalRevenue = revenueByClientName.get(clientId) ?? stats.estimatedRevenue;
      return {
        id: clientId,
        name: client?.name ?? "Cliente",
        specialty: stats.specialty,
        sessions: stats.sessions,
        totalRevenue,
        averageTicket: Math.round((totalRevenue / stats.sessions) * 100) / 100,
        lastDate: stats.lastDate,
      };
    })
    .sort((a, b) => b.lastDate.localeCompare(a.lastDate));
}
