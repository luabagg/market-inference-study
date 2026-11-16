import { expect, test } from "vitest";
import { dataDoPeriodo, PERIODO, PERIODO_LABEL } from "./periodo";

test("o período inclui o primeiro dia e termina após a quantidade configurada de dias", () => {
  expect(dataDoPeriodo(0).toISOString()).toBe("2026-08-01T00:00:00.000Z");
  expect(dataDoPeriodo(PERIODO.dias - 1).toISOString()).toBe("2026-10-29T00:00:00.000Z");
  expect(PERIODO_LABEL).toBe("01/08/2026 a 29/10/2026");
});

test("as datas usam UTC sem depender do fuso horário do navegador", () => {
  expect(dataDoPeriodo(31).toISOString()).toBe("2026-09-01T00:00:00.000Z");
  expect(dataDoPeriodo(0).getUTCHours()).toBe(0);
});
