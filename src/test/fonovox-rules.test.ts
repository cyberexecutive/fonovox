import { describe, expect, it } from "vitest";
import { overlaps, totals, type DemoData } from "@/lib/demo";
import { filterConfirmedData, isConfirmedText } from "@/lib/fonovox-filters";
import { getAuthErrorMessage, isManagerEmail, isManagerUser } from "@/lib/auth";

describe("Regras de negócio da Fonovox", () => {
  it("resultado é receitas menos despesas", () => {
    expect(
      totals([
        { type: "Receita", amount: 200 },
        { type: "Receita", amount: 100 },
        { type: "Despesa", amount: 80 },
      ]),
    ).toEqual({ revenue: 300, expense: 80, result: 220 });
  });

  it("impede sobreposição, não apenas horários iguais", () => {
    expect(overlaps("09:30", 50, [{ time: "09:00", duration: 50, status: "Pendente" }])).toBe(true);
    expect(overlaps("08:30", 50, [{ time: "09:00", duration: 50, status: "Confirmado" }])).toBe(
      true,
    );
  });

  it("permite horários adjacentes", () => {
    expect(overlaps("09:50", 50, [{ time: "09:00", duration: 50, status: "Confirmado" }])).toBe(
      false,
    );
  });

  it("cancelados e faltas liberam o horário; concluídos continuam ocupados", () => {
    expect(
      overlaps("09:00", 50, [
        { time: "09:00", duration: 50, status: "Cancelado" },
        { time: "09:00", duration: 50, status: "Não compareceu" },
      ]),
    ).toBe(false);
    expect(overlaps("09:00", 50, [{ time: "09:00", duration: 50, status: "Concluído" }])).toBe(
      true,
    );
  });

  it("bloqueios impedem novos agendamentos", () => {
    expect(overlaps("10:00", 50, [{ time: "09:00", duration: 120, status: "Bloqueado" }])).toBe(
      true,
    );
  });
});

describe("Filtro de remoção de dados fictícios e provisórios", () => {
  it("identifica textos provisórios e aceita textos reais confirmados", () => {
    expect(isConfirmedText("Horários a confirmar")).toBe(false);
    expect(isConfirmedText("Biografia profissional a preencher.")).toBe(false);
    expect(isConfirmedText("Público a confirmar com a profissional")).toBe(false);
    expect(isConfirmedText("Segunda a sexta, das 8h às 18h")).toBe(true);
    expect(isConfirmedText("Fonoaudióloga clínica com foco em voz e linguagem.")).toBe(true);
  });

  it("remove registros fictícios do seed preservando registros reais", () => {
    const sample: DemoData = {
      services: [
        {
          id: "00000000-0000-0000-0000-000000000001",
          name: "Avaliação fonoaudiológica",
          description: "Serviço demonstrativo, sujeito à confirmação.",
          duration: 50,
          price: 180,
          active: true,
          audience: "Público a confirmar com a profissional",
          available_days: "1,2,3,4,5",
        },
        {
          id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
          name: "Terapia Vocal Clínica",
          description: "Atendimento individualizado para saúde vocal.",
          duration: 50,
          price: 220,
          active: true,
          audience: "Adultos e profissionais da voz",
          available_days: "1,2,3,4,5",
        },
      ],
      clients: [
        {
          id: "10000000-0000-0000-0000-000000000001",
          name: "Marina · cliente fictícia",
          phone: "00000000000",
          email: "marina@example.com",
          birth_date: null,
          created_at: "2026-01-01T00:00:00Z",
        },
        {
          id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
          name: "Ana Paula Souza",
          phone: "(11) 99999-0000",
          email: "ana@clinica.com.br",
          birth_date: null,
          created_at: "2026-01-02T00:00:00Z",
        },
      ],
      appointments: [
        {
          id: "11111111-1111-1111-1111-111111111111",
          client_id: "10000000-0000-0000-0000-000000000001",
          service_id: "00000000-0000-0000-0000-000000000001",
          date: "2026-12-10",
          time: "09:00:00",
          duration: 50,
          status: "Confirmado",
          created_at: "2026-01-01T00:00:00Z",
        },
        {
          id: "22222222-2222-2222-2222-222222222222",
          client_id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
          service_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
          date: "2026-12-11",
          time: "10:00:00",
          duration: 50,
          status: "Confirmado",
          created_at: "2026-01-02T00:00:00Z",
        },
      ],
      finances: [
        {
          id: "33333333-3333-3333-3333-333333333333",
          description: "Aluguel fictício",
          category: "Estrutura",
          type: "Despesa",
          amount: 1200,
          date: "2026-12-10",
          status: "Pago",
          method: "Pix",
        },
        {
          id: "44444444-4444-4444-4444-444444444444",
          description: "Sessão clínica confirmada",
          category: "Atendimentos",
          type: "Receita",
          amount: 220,
          date: "2026-12-11",
          status: "Pago",
          method: "Pix",
        },
      ],
      posts: [
        {
          id: "55555555-5555-5555-5555-555555555555",
          title: "Artigo seed",
          slug: "artigo-seed",
          summary: "Resumo",
          content: "Conteúdo demonstrativo para revisão da Inês.",
          category: "Voz",
          cover_url: "",
          cover_path: "",
          status: "Publicado",
          published_at: "2026-12-10T00:00:00Z",
        },
        {
          id: "66666666-6666-6666-6666-666666666666",
          title: "Cuidados com a voz no trabalho",
          slug: "cuidados-com-a-voz-no-trabalho",
          summary: "Orientações práticas para quem utiliza a voz diariamente.",
          content: "## Hidratação e pausas\nCuidar da voz é essencial.",
          category: "Voz",
          cover_url: "",
          cover_path: "",
          status: "Publicado",
          published_at: "2026-12-11T00:00:00Z",
        },
      ],
      settings: {
        id: 1,
        name: "Fonovox",
        whatsapp: "",
        phone: "",
        address: "",
        instagram: "",
        hours: "Horários a confirmar",
        bio: "Biografia profissional a preencher.",
        start_hour: 8,
        end_hour: 18,
        available_days: "1,2,3,4,5",
      },
    };

    const filtered = filterConfirmedData(sample);
    expect(filtered.services).toHaveLength(1);
    expect(filtered.services[0]?.name).toBe("Terapia Vocal Clínica");
    expect(filtered.clients).toHaveLength(1);
    expect(filtered.clients[0]?.name).toBe("Ana Paula Souza");
    expect(filtered.appointments).toHaveLength(1);
    expect(filtered.finances).toHaveLength(1);
    expect(filtered.posts).toHaveLength(1);
    expect(filtered.settings.hours).toBe("");
    expect(filtered.settings.bio).toBe("");
  });
});

describe("Controle de acesso de gestores e autenticação", () => {
  it("reconhece klaw.com@gmail.com como gestor independente de maiúsculas", () => {
    expect(isManagerEmail("klaw.com@gmail.com")).toBe(true);
    expect(isManagerEmail("  KLAW.COM@GMAIL.COM  ")).toBe(true);
    expect(isManagerEmail("cliente@gmail.com")).toBe(false);
    expect(isManagerEmail("")).toBe(false);
  });

  it("permite acesso ao painel apenas para gestor configurado ou role administrativa", () => {
    expect(isManagerUser({ email: "klaw.com@gmail.com", app_metadata: {} })).toBe(true);
    expect(isManagerUser({ email: "cliente@gmail.com", app_metadata: {} })).toBe(false);
    expect(isManagerUser({ email: "outro@fonovox.com.br", app_metadata: { role: "admin" } })).toBe(
      true,
    );
  });

  it("traduz erros de autenticação e provedores OAuth para mensagens claras em português", () => {
    expect(getAuthErrorMessage(new Error("Invalid login credentials"))).toContain(
      "E-mail ou senha incorretos",
    );
    expect(getAuthErrorMessage(new Error("Email logins are disabled"))).toContain(
      "autenticação por e-mail está desativada",
    );
    expect(
      getAuthErrorMessage(new Error("Unsupported provider: provider is not enabled")),
    ).toContain("login social");
    expect(getAuthErrorMessage(new Error("Popup was blocked"))).toContain("bloqueou a janela");
    expect(getAuthErrorMessage(new Error("Sign in was cancelled"))).toContain("cancelado");
  });
});
