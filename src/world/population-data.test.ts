import { expect, test, vi } from "vitest";
import { getPopulation, getStatePopulation } from "./population-data";
import { getProductCustomers } from "@/lib/consumption";
import { readGeneratedJson } from "@/lib/generated-data";
import { getDashboardData } from "@/lib/analysis";
import { getLandingFacts } from "@/lib/landing-facts";
import type { MapCustomer } from "./generated-types";

vi.mock("./generator/generator", () => ({
  PopulationGenerator: class { constructor() { throw new Error("O app não deve executar o gerador."); } },
}));

test("the stored population, dashboard, landing and category maps agree without invoking the generator", () => {
  const state = getStatePopulation();
  const users = getPopulation();
  expect(state).toHaveLength(100_000);
  expect(users.every((user) => user.usesApp)).toBe(true);
  expect(getDashboardData().appUsers).toBe(users.length);
  const company = getDashboardData().company;
  expect(getDashboardData().users).toBe(users.filter((user) => company.regions.includes(user.region)).length);
  expect(getLandingFacts().users).toBe(users.length);
  expect(getLandingFacts().lists).toBe(users.reduce((sum, user) => sum + user.lists, 0));
  const map = readGeneratedJson<MapCustomer[]>("public/data/maps/cafe.json.gz");
  const customers = getProductCustomers(users, "cafe");
  expect(customers.every((user) => company.regions.includes(user.region))).toBe(true);
  expect(map).toHaveLength(customers.length);
  const { municipality, lon, lat, lists } = customers[0];
  expect(map[0]).toEqual({ municipality, lon, lat, lists });
});

test("a missing generated file fails with the generation command rather than silently rebuilding", () => {
  expect(() => readGeneratedJson("data/generated/missing-test-snapshot.json")).toThrow("pnpm data:cestinha");
});
