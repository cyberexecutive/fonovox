import { describe, expect, it } from "vitest";
import { isManagerClaims, sanitizePublicDemoData } from "@/lib/demo.server";
import type { DemoData } from "@/lib/demo";

describe("Segurança de autorização de gestor e sanitização pública", () => {
  it("aceita claims com role administrativa em app_metadata ou e-mail de gestor autorizado", () => {
    expect(
      isManagerClaims({ email: "klaw.com@gmail.com", app_metadata: { provider: "google" } }),
    ).toBe(true);
    expect(
      isManagerClaims({ email: "klaw.com@gmail.com", app_metadata: { provider: "email" } }),
    ).toBe(false);
    expect(
      isManagerClaims({ email: "gestor@fonovox.com.br", app_metadata: { role: "admin" } }),
    ).toBe(true);
    expect(
      isManagerClaims({ email: "gestor@fonovox.com.br", app_metadata: { role: "manager" } }),
    ).toBe(true);
    expect(
      isManagerClaims({ email: "gestor@fonovox.com.br", app_metadata: { role: "gestor" } }),
    ).toBe(true);
  });

  it("rejeita tentativa de escalada de privilégio via user_metadata ou usuários comuns", () => {
    expect(isManagerClaims(null)).toBe(false);
    expect(isManagerClaims({})).toBe(false);
    expect(isManagerClaims({ email: "cliente@gmail.com" })).toBe(false);
    expect(
      isManagerClaims({
        email: "atacante@gmail.com",
        user_metadata: { role: "admin" },
        app_metadata: {},
      }),
    ).toBe(false);
  });

  it("remove clientes, finanças, rascunhos e client_id na resposta pública", () => {
    const sample: DemoData = {
      services: [
        {
          id: "s1",
          name: "Terapia Vocal",
          description: "Ativa",
          duration: 50,
          price: 200,
          active: true,
          audience: "Adultos",
          available_days: "1,2,3,4,5",
        },
        {
          id: "s2",
          name: "Serviço Inativo",
          description: "Oculto",
          duration: 50,
          price: 200,
          active: false,
          audience: "",
          available_days: "1,2,3,4,5",
        },
      ],
      clients: [
        {
          id: "c1",
          name: "Cliente Privado",
          phone: "11999990000",
          email: "privado@teste.com",
          birth_date: null,
          created_at: "2026-12-01T00:00:00Z",
        },
      ],
      appointments: [
        {
          id: "a1",
          client_id: "c1",
          service_id: "s1",
          date: "2026-12-12",
          time: "10:00:00",
          duration: 50,
          status: "Confirmado",
          created_at: "2026-12-01T00:00:00Z",
        },
      ],
      finances: [
        {
          id: "f1",
          description: "Sessão privada",
          category: "Terapia Vocal",
          type: "Receita",
          amount: 200,
          date: "2026-12-10",
          status: "Pago",
          method: "Pix",
        },
      ],
      posts: [
        {
          id: "p1",
          title: "Publicado",
          slug: "publicado",
          summary: "Resumo",
          content: "Conteúdo",
          category: "Voz",
          cover_url: "",
          cover_path: "",
          status: "Publicado",
          published_at: "2026-12-01T00:00:00Z",
        },
        {
          id: "p2",
          title: "Rascunho interno",
          slug: "rascunho",
          summary: "Resumo",
          content: "Conteúdo",
          category: "Voz",
          cover_url: "",
          cover_path: "",
          status: "Rascunho",
          published_at: "2026-12-01T00:00:00Z",
        },
      ],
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

    const sanitized = sanitizePublicDemoData(sample);
    expect(sanitized.clients).toEqual([]);
    expect(sanitized.finances).toEqual([]);
    expect(sanitized.services).toHaveLength(1);
    expect(sanitized.posts).toHaveLength(1);
    expect(sanitized.posts[0]?.status).toBe("Publicado");
    expect(sanitized.appointments).toHaveLength(1);
    expect(sanitized.appointments[0]?.client_id).toBeNull();
  });
});
