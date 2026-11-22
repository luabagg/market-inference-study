import { expect, test } from "vitest";
import { getPopulation } from "@/world/population-data";
import { buildLandingFacts } from "./landing-facts";

test("landing statistics include every app household and do not invent results for an absent age group", () => {
  const base = getPopulation()[0];
  const facts = buildLandingFacts([
    { ...base, id: 1, age: "18-24", ticket: 100, lists: 1, frequency: "mensal", listed: { ...base.listed, cafe: { premium: true, popular: false, outra: false } } },
    { ...base, id: 2, age: "18-24", ticket: 200, lists: 2, frequency: "semanal", listed: { ...base.listed, cafe: { premium: false, popular: true, outra: false } } },
    { ...base, id: 3, age: "60+", ticket: 600, lists: 3, frequency: "mensal", listed: { ...base.listed, cafe: { premium: true, popular: false, outra: false } } },
  ]);

  expect(facts.users).toBe(3);
  expect(facts.lists).toBe(6);
  expect(facts.ticket).toBe(300);
  expect(facts.monthly).toBeCloseTo(2 / 3);
  expect(facts.premiumByAge).toEqual([
    { label: "18 a 24 anos", value: 0.5 },
    { label: "25 a 34 anos", value: null },
    { label: "35 a 44 anos", value: null },
    { label: "45 a 59 anos", value: null },
    { label: "60 anos ou mais", value: 1 },
  ]);
});
