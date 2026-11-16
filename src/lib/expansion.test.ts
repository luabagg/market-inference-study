import { expect, test } from "vitest";
import { projectExpansion, rankExpansionCities, verifyExpansion } from "./expansion";

test("expansion applies source rates to target household counts, not the source group sizes", () => {
  expect(projectExpansion({ urbana: 0.2, rural: 0.8 }, { urbana: 900, rural: 100 })).toEqual({
    rate: 0.26, households: 1000, listed: 260,
  });
});

test("opportunity ranking compares all other cities and distinguishes market size from estimated affinity", () => {
  const cities = [
    { code: 1, name: "Origem", households: { urbana: 10000, rural: 10000 } },
    { code: 2, name: "Mercado maior", households: { urbana: 900, rural: 100 } },
    { code: 3, name: "Maior proporção", households: { urbana: 10, rural: 90 } },
    { code: 4, name: "Sem domicílios", households: { urbana: 0, rural: 0 } },
  ];
  const rates = { urbana: 0.2, rural: 0.8 };
  expect(rankExpansionCities(rates, cities, 1).map((city) => city.code)).toEqual([2, 3]);
  expect(rankExpansionCities(rates, cities, 1, "rate").map((city) => city.code)).toEqual([3, 2]);
  expect(rankExpansionCities(rates, cities, 1)[0].projection.listed).toBe(260);
  expect(cities[0].code).toBe(1);
});

test("ranking does not learn from destination outcomes and excludes destinations with unsupported zones", () => {
  const rates = { urbana: 0.5, rural: null };
  const cities = [
    { code: 2, name: "Urbana", households: { urbana: 100, rural: 0 }, observed: 0 },
    { code: 3, name: "Mista", households: { urbana: 100, rural: 1 }, observed: 1 },
  ];
  const first = rankExpansionCities(rates, cities, 1);
  const second = rankExpansionCities(rates, cities.map((city) => ({ ...city, observed: 1 - city.observed })), 1);
  expect(first.map((city) => city.code)).toEqual([2]);
  expect(first[0].projection).toEqual(second[0].projection);
});

test("destination verification uses the app population rather than comparing census-weighted rates to app rates", () => {
  const source = { urbana: 0.2, rural: 0.8 };
  expect(projectExpansion(source, { urbana: 900, rural: 100 })!.rate).toBe(0.26);
  const verification = verifyExpansion(source, { urbana: 100, rural: 900 }, 0.7)!;
  expect(verification.predicted).toBe(0.74);
  expect(verification.observed).toBe(0.7);
  expect(verification.difference).toBeCloseTo(0.04);
});

test("held-out behavior changes verification error without changing the source-based projection", () => {
  const source = { urbana: 0.2, rural: 0.8 };
  const users = { urbana: 900, rural: 100 };
  const first = verifyExpansion(source, users, 0.1)!;
  const second = verifyExpansion(source, users, 0.5)!;
  expect(first.predicted).toBe(second.predicted);
  expect(first.difference).not.toBe(second.difference);
  expect(verifyExpansion(source, users, 0)!.observed).toBe(0);
  expect(verifyExpansion(source, users, null)).toBeNull();
  expect(verifyExpansion({ urbana: 0.2, rural: null }, users, 0.3)).toBeNull();
});

test("an unsupported target zone blocks projection instead of silently contributing zero", () => {
  expect(projectExpansion({ urbana: 0.2, rural: null }, { urbana: 900, rural: 100 })).toBeNull();
  expect(projectExpansion({ urbana: null, rural: 0.8 }, { urbana: 900, rural: 100 })).toBeNull();
});

test("an absent target zone needs no source rate, and observed zero is a valid rate", () => {
  expect(projectExpansion({ urbana: 0, rural: null }, { urbana: 1000, rural: 0 })).toEqual({
    rate: 0, households: 1000, listed: 0,
  });
});

test("empty populations and invalid rates or counts cannot produce a market estimate", () => {
  expect(projectExpansion({ urbana: 0.2, rural: 0.8 }, { urbana: 0, rural: 0 })).toBeNull();
  expect(projectExpansion({ urbana: 1.1, rural: 0.8 }, { urbana: 900, rural: 100 })).toBeNull();
  expect(projectExpansion({ urbana: Number.NaN, rural: 0.8 }, { urbana: 900, rural: 100 })).toBeNull();
  expect(projectExpansion({ urbana: 0.2, rural: 0.8 }, { urbana: -1, rural: 100 })).toBeNull();
});
