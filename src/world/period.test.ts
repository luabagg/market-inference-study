import { expect, test } from "vitest";
import { periodDate, ANALYSIS_PERIOD, ANALYSIS_PERIOD_LABEL } from "./period";

test("o período inclui o primeiro dia e termina após a quantidade configurada de dias", () => {
  expect(periodDate(0).toISOString()).toBe("2026-08-01T00:00:00.000Z");
  expect(periodDate(ANALYSIS_PERIOD.dias - 1).toISOString()).toBe("2026-10-29T00:00:00.000Z");
  expect(ANALYSIS_PERIOD_LABEL).toBe("01/08/2026 a 29/10/2026");
});

test("as datas usam UTC sem depender do fuso horário do navegador", () => {
  expect(periodDate(31).toISOString()).toBe("2026-09-01T00:00:00.000Z");
  expect(periodDate(0).getUTCHours()).toBe(0);
});
