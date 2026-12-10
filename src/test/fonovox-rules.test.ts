import { describe, expect, it } from "vitest";
import { overlaps, totals } from "@/lib/demo";
describe("Regras demonstrativas Fonovox", () => {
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
