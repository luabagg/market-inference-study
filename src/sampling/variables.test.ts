import { expect, test } from "vitest";
import { engine } from "@/statistics";
import { getPopulation } from "@/world/population-data";
import { prepareSimulation } from "./simulation";
import { variable } from "./variables";

const household = getPopulation()[0];

test("brand listing measures one yes/no response per household, not the number of its lists", () => {
  const v = variable("premium:cafe");
  const yes = { ...household, lists: 9, listed: { ...household.listed, cafe: { ...household.listed.cafe, premium: true } } };
  const no = { ...household, lists: 1, listed: { ...household.listed, cafe: { ...household.listed.cafe, premium: false } } };
  expect(v.value(yes)).toBe(1);
  expect(v.value(no)).toBe(0);
  const prepared = prepareSimulation(engine, [yes, no], {
    variable: v.id, design: "aas", n: 2, stratifyBy: "region", confidence: 0.95,
  });
  expect(prepared.truth).toBe(0.5);
  expect(v.question).toContain("domicílios do Cestinha que listaram Café Reserva");
  expect(v.estimateLabel).toContain("Proporção");
  expect(v.kind).toBe("proportion");
});

test("ticket estimates the mean of household averages, not a list-weighted average or monthly spending", () => {
  const units = [
    { ...household, ticket: 100, lists: 1, monthlySpend: 40 },
    { ...household, ticket: 300, lists: 9, monthlySpend: 900 },
  ];
  const v = variable("ticket");
  const prepared = prepareSimulation(engine, units, {
    variable: v.id, design: "aas", n: 2, stratifyBy: "region", confidence: 0.95,
  });
  expect(prepared.truth).toBe(200);
  expect(v.kind).toBe("mean");
  expect(v.estimateLabel).toContain("por lista, por domicílio");
  expect(v.measurement).toContain("não a média de todas as listas juntas");
  expect(v.measurement).toContain("não compras realizadas");
});

test("monthly planned value and income retain distinct monetary questions", () => {
  const unit = { ...household, salary: 4200, monthlySpend: 850, ticket: 200 };
  expect(variable("salary").value(unit)).toBe(4200);
  expect(variable("monthlySpend").value(unit)).toBe(850);
  expect(variable("salary").estimateLabel).toContain("Renda");
  expect(variable("monthlySpend").estimateLabel).toContain("mensal");
  expect(variable("monthlySpend").measurement).toContain("não o gasto realizado");
});
