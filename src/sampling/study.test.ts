import { expect, test } from "vitest";
import { engine } from "@/statistics";
import { REGIONS } from "@/world/geography";
import type { Consumer } from "@/world/population";
import { STUDY } from "./study-plan";
import { runStudy } from "./study";

const units = Array.from({ length: 10 }, (_, id) => ({
  id,
  region: Object.keys(REGIONS)[0],
  income: id < 2 ? "alta" : id < 8 ? "media" : "baixa",
  municipality: id < 8 ? 0 : 1,
  listed: { cafe: { premium: id < 2 || id >= 8, popular: false, outra: id >= 2 && id < 8 } },
}) as Consumer);

test("city comparisons retain sampling weights and exclude users in other cities", () => {
  const study = runStudy(engine, units, { ...STUDY, allocation: "igual", sampleSize: 6 });
  const city = (unit: Consumer) => unit.municipality === 0;
  const premium = study.estimateDomain("premium:cafe", city)!;
  const other = study.estimateDomain("outra:cafe", city)!;

  expect(premium.estimativa).toBeCloseTo(0.25);
  expect(other.estimativa).toBeCloseTo(0.75);
  expect(premium.variancia).toBeCloseTo(0);
  expect(study.estimateDomain("premium:cafe", (unit) => unit.municipality === 1)!.estimativa).toBe(1);
});

test("a city or income group with fewer than two sampled users has no estimate", () => {
  const study = runStudy(engine, units, { ...STUDY, allocation: "igual", sampleSize: 6 });
  const sampledId = units[study.sample[0].unit].id;
  expect(study.estimateDomain("premium:cafe", () => false)).toBeNull();
  expect(study.estimateDomain("premium:cafe", (unit) => unit.id === sampledId)).toBeNull();
});

test("a domain cutting across strata includes membership uncertainty in its margin", () => {
  const study = runStudy(engine, units, { ...STUDY, allocation: "igual", sampleSize: 6 });
  const middleIncomeId = study.sample.map((s) => units[s.unit]).find((unit) => unit.income === "media")!.id;
  const result = study.estimateDomain("premium:cafe", (unit) => unit.income === "alta" || unit.id === middleIncomeId)!;
  expect(result.estimativa).toBeCloseTo(0.4);
  expect(result.variancia).toBeCloseTo(0.0384);
  expect(result.margem).toBeCloseTo(1.96 * Math.sqrt(0.0384));
});

test("a domain covering the whole frame preserves the stratified mean and variance", () => {
  const varied = units.map((unit, id) => ({ ...unit, ticket: id ** 2 }));
  const study = runStudy(engine, varied, { ...STUDY, allocation: "igual", sampleSize: 6 });
  const stratified = study.estimate("ticket").overall.estimate;
  const domain = study.estimateDomain("ticket", () => true)!;
  expect(domain.estimativa).toBeCloseTo(stratified.estimativa);
  expect(domain.variancia).toBeCloseTo(stratified.variancia);
  expect(domain.margem).toBeCloseTo(stratified.margem);
});
