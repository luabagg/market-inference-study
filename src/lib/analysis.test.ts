import { expect, test } from "vitest";
import { MUNICIPALITIES } from "@/mundo/geography";
import { getPopulation } from "@/mundo/population-data";
import { getDashboardData } from "./analysis";

test("city results include all app households and use IBGE codes rather than municipality indices", () => {
  const dashboard = getDashboardData();
  const capitalIndex = MUNICIPALITIES.findIndex((city) => city.capital);
  const city = dashboard.cities.find((city) => city.code === MUNICIPALITIES[capitalIndex].code)!;
  const members = getPopulation().filter((unit) => unit.municipality === capitalIndex);
  expect(city.users).toBe(members.length);
  expect(dashboard.appUsers).toBe(getPopulation().length);
  expect(dashboard.users).toBe(getPopulation().filter((user) => dashboard.company.regions.includes(user.region)).length);
  expect(city.companyActive).toBe(dashboard.company.regions.includes(MUNICIPALITIES[capitalIndex].region));
  expect(city.products.cafe.outra).toBe(members.filter((unit) => unit.listed.cafe.outra).length / members.length);
  expect(city.byZone.reduce((sum, group) => sum + group.users, 0)).toBe(city.users);
  expect(city.customerProfiles.cafe.age).toHaveLength(5);
  expect(city.customerProfiles.cafe.users).toBe(members.filter((unit) => unit.listed.cafe.premium || unit.listed.cafe.popular).length);
  expect(city.categoryUsers.cafe).toBe(members.filter((unit) => Object.values(unit.listed.cafe).some(Boolean)).length);
});
