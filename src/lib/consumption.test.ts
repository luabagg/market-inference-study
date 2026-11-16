import { expect, test } from "vitest";
import { getPopulation } from "@/mundo/population-data";
import { getProductCustomers, MIN_PUBLISHED_USERS, summarizeCustomerProfiles, summarizeProducts } from "./consumption";

test("brand rates count households once even when they create multiple lists", () => {
  const base = getPopulation()[0];
  const users = Array.from({ length: MIN_PUBLISHED_USERS }, (_, id) => ({
    ...base, id, lists: id === 0 ? 100 : 1,
    listed: { ...base.listed, cafe: { premium: id === 0, popular: true, outra: false } },
  }));
  expect(summarizeProducts(users).cafe).toEqual({ premium: 1 / MIN_PUBLISHED_USERS, popular: 1, outra: 0 });
});

test("customer profiles and map customers include either company brand once and exclude competitor-only households", () => {
  const base = getPopulation()[0];
  const users = Array.from({ length: 30 }, (_, id) => ({
    ...base, id, age: id < 10 ? "18-24" as const : "60+" as const,
    listed: { ...base.listed, cafe: { premium: id < 10, popular: id < 20, outra: true } },
  }));
  const customers = getProductCustomers(users, "cafe");
  const profile = summarizeCustomerProfiles(users).cafe;
  expect(customers).toHaveLength(20);
  expect(profile.users).toBe(20);
  expect(profile.age[0].value).toBe(0.5);
  expect(profile.age.at(-1)!.value).toBe(0.5);
  expect(summarizeCustomerProfiles(users.slice(0, 5)).cafe.age[0].value).toBeNull();
});

test("small groups are suppressed rather than published as zero consumption", () => {
  const users = getPopulation().slice(0, MIN_PUBLISHED_USERS - 1);
  expect(summarizeProducts(users).cafe).toEqual({ premium: null, popular: null, outra: null });
  expect(summarizeProducts([]).cafe).toEqual({ premium: null, popular: null, outra: null });
});
