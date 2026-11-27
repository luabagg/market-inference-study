import { expect, test } from "vitest";
import type { Consumer } from "@/world/population";
import { getStatePopulation } from "@/world/population-data";
import { buildDestinationProfiles, buildSourceProfiles } from "./expansion-profiles";
import { projectProfile } from "./expansion";
import { buildDashboardData } from "./dashboard-data";
import { MUNICIPALITIES } from "@/world/geography";

const household = (overrides: Partial<Consumer> = {}): Consumer => ({
  ...getStatePopulation()[0], zone: "urbana", income: "baixa", age: "25-34",
  ...overrides,
});

test("pooled reference weights households, retains zero-interest cities and publishes only after pooling", () => {
  const member = household();
  const interested = { ...member.listed, cafe: { premium: true, popular: false, outra: false } };
  const uninterested = { ...member.listed, cafe: { premium: false, popular: false, outra: false } };
  const users = [
    ...Array.from({ length: 5 }, () => household({ municipality: 1, listed: interested })),
    ...Array.from({ length: 95 }, () => household({ municipality: 2, listed: uninterested })),
  ];
  const group = buildSourceProfiles(users).zone["Zona urbana"];
  expect(group.users).toBe(100);
  expect(group.products.cafe.premium).toBe(0.05);
  expect(buildSourceProfiles(users.slice(0, 5)).zone["Zona urbana"].products.cafe.premium).toBeNull();
});

test("demographic composition uses joint groups and preserves each census zone total", () => {
  const population = [
    household(),
    household({ income: "alta", age: "60+" }),
    household({ zone: "rural", income: "media", age: "45-59" }),
  ];
  const profiles = buildDestinationProfiles(population, { urbana: 101, rural: 13 });
  for (const groups of Object.values(profiles)) {
    expect(Object.values(groups!).reduce((sum, count) => sum + count, 0)).toBe(114);
    expect(Object.entries(groups!).filter(([key]) => key.startsWith("Zona urbana")).reduce((sum, [, count]) => sum + count, 0)).toBe(101);
  }
  expect(Object.keys(profiles.incomeAge!)).toHaveLength(3);
  expect(profiles.incomeAge).not.toHaveProperty("Zona urbana · Renda baixa · 60 anos ou mais");
});

test("destination profiles use non-users and never their brand outcomes", () => {
  const member = household({ usesApp: false });
  const first = buildDestinationProfiles([member], { urbana: 100, rural: 0 });
  const changed = { ...member, listed: { ...member.listed, cafe: { premium: !member.listed.cafe.premium, popular: true, outra: true } } };
  expect(buildDestinationProfiles([changed], { urbana: 100, rural: 0 })).toEqual(first);
  expect(first.income).toEqual({ "Zona urbana · Renda baixa": 100 });
});

test("missing composition or unsupported populated groups block estimates rather than becoming zero", () => {
  expect(buildDestinationProfiles([household()], { urbana: 100, rural: 1 }).income).toBeNull();
  expect(projectProfile({}, { "Zona urbana · Renda alta": 100 })).toBeNull();
  expect(projectProfile({ known: 0 }, { known: 100, absent: 0 })).toEqual({ rate: 0, households: 100, listed: 0 });
  expect(projectProfile({ known: null }, { known: 100 })).toBeNull();
  expect(projectProfile({}, null)).toBeNull();
});

test("demographic projection applies different source rates to the matching destination groups", () => {
  expect(projectProfile({ low: 0.1, high: 0.8 }, { low: 800, high: 200 })).toEqual({
    households: 1000, listed: 240, rate: 0.24,
  });
});

test("dashboard reference includes only served households while destination profiles use the whole population", () => {
  const served = MUNICIPALITIES.findIndex((city) => city.region === "4307");
  const outside = MUNICIPALITIES.findIndex((city) => city.region !== "4307");
  const users = [
    ...Array.from({ length: 10 }, () => household({ municipality: served, region: "4307" })),
    household({ municipality: outside, region: MUNICIPALITIES[outside].region }),
  ];
  const dashboard = buildDashboardData(users, ["4307"], "test", users);
  expect(dashboard.expansionSource.cities).toBe(1);
  expect(dashboard.expansionSource.profiles.zone["Zona urbana"].users).toBe(10);
});
