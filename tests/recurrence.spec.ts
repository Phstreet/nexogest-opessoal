import { test, expect } from "@playwright/test";
import type { Transaction } from "../lib/finance/types";
import { deleteFutureRecurrences, generateRecurrences } from "../lib/finance/recurrence";

function transaction(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 10,
    description: "Aluguel",
    type: "Despesa",
    amount: 1500,
    date: "2026-01-01",
    recurrence: "semanal",
    account: "Conta principal",
    status: "Pendente",
    ...overrides,
  };
}

test.describe("NEXO - identidade e exclusão segura de recorrências", () => {
  test("não confunde séries com a mesma descrição em contas diferentes", () => {
    const original = transaction({ id: 10, account: "Conta A" });
    const otherSeries = transaction({
      id: 20,
      account: "Conta B",
      date: "2026-01-08",
      recurrenceGroupId: "recorrencia-20",
    });

    const generated = generateRecurrences(original, "semanal", 1, [original, otherSeries]);

    expect(generated).toHaveLength(1);
    expect(generated[0].date).toBe("2026-01-08");
    expect(generated[0].recurrenceGroupId).toBe("recorrencia-10");
  });

  test("não duplica ocorrência já vinculada ao mesmo grupo", () => {
    const original = transaction({ id: 10, recurrenceGroupId: "serie-aluguel-10" });
    const existing = transaction({
      id: 11,
      date: "2026-01-08",
      recurrenceGroupId: "serie-aluguel-10",
    });

    expect(generateRecurrences(original, "semanal", 1, [original, existing])).toHaveLength(0);
  });

  test("exclui somente ocorrências futuras do grupo solicitado", () => {
    const root = transaction({ id: 10, date: "2026-01-01", recurrenceGroupId: "serie-a" });
    const futureA = transaction({ id: 11, date: "2026-02-01", recurrenceGroupId: "serie-a" });
    const futureB = transaction({ id: 21, date: "2026-02-01", recurrenceGroupId: "serie-b" });

    const result = deleteFutureRecurrences([root, futureA, futureB], "serie-a", "2026-02-01");

    expect(result.map((item) => item.id)).toEqual([10, 21]);
  });

  test("não exclui registros quando o identificador do grupo está ausente", () => {
    const items = [transaction({ id: 10 }), transaction({ id: 11, date: "2026-02-01" })];

    expect(deleteFutureRecurrences(items, "", "2026-02-01")).toEqual(items);
  });
});
