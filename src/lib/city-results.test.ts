import { expect, test } from "vitest";
import { combineBrandShares, getCityResults, topCities } from "./city-results";
import { getDashboardData } from "./analysis";
import type { ProductId } from "@/mundo/products";

test("combined city rates weight households instead of averaging city percentages", () => {
  const rates = combineBrandShares([
    { users: 10, products: { premium: 1, popular: 0, outra: 0 } },
    { users: 90, products: { premium: 0, popular: 1, outra: 0 } },
  ]);
  expect(rates).toEqual({ premium: 0.1, popular: 0.9, outra: 0 });
});

test("unpublished cities are not silently omitted, while empty cities contribute no households", () => {
  const published = { users: 20, products: { premium: 0.5, popular: 0, outra: 0 } };
  const unpublished = { users: 5, products: { premium: null, popular: null, outra: null } };
  expect(combineBrandShares([published, unpublished]).premium).toBeNull();
  expect(combineBrandShares([published, { ...unpublished, users: 0 }]).premium).toBe(0.5);
  expect(combineBrandShares([]).premium).toBeNull();
});

test("selected city results include only the supplied cities and keep household denominators", () => {
  const cities = getDashboardData().cities.filter((city) => city.companyActive && city.users > 100).slice(0, 2);
  expect(cities).toHaveLength(2);
  const selected = getCityResults(cities, "cafe");
  expect(selected.users).toBe(cities[0].users + cities[1].users);
  expect(selected.overall.premium).toBeCloseTo(
    cities.reduce((sum, city) => sum + city.products.cafe.premium! * city.users, 0) / selected.users,
  );
  const profiles = cities.map((city) => city.customerProfiles.cafe);
  expect(selected.profile.users).toBe(profiles[0].users + profiles[1].users);
  expect(selected.profile.age[0].value).toBeCloseTo(
    profiles.reduce((sum, profile) => sum + profile.age[0].value! * profile.users, 0) / selected.profile.users,
  );
});

test("top cities ranks category households descending, limits to five and excludes unpublished or empty results", () => {
  const cities = [20, 100, null, 50, 40, 0, 80, 30].map((users, code) => ({
    code, name: `Cidade ${code}`, categoryUsers: { cafe: users } as Record<ProductId, number | null>,
  }));
  expect(topCities(cities, "cafe").map((city) => city.categoryUsers.cafe)).toEqual([100, 80, 50, 40, 30]);
  expect(topCities(cities.slice(0, 1), "cafe")).toHaveLength(1);
  expect(cities[0].code).toBe(0);
});
