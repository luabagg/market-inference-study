import type { DashboardData } from "./analysis";
import type { BrandShares } from "./consumption";
import { MIN_PUBLISHED_USERS } from "./consumption";
import type { ProductId } from "@/mundo/products";

type City = DashboardData["cities"][number];

const combineRate = (groups: { users: number; value: number | null }[]) => {
  const users = groups.reduce((sum, group) => sum + group.users, 0);
  if (users < MIN_PUBLISHED_USERS || groups.some((group) => group.users > 0 && group.value === null)) return null;
  return groups.reduce((sum, group) => sum + (group.value ?? 0) * group.users, 0) / users;
};

/** Combines published rates by household count; an unpublished nonempty group keeps the combined rate unpublished. */
export function combineBrandShares(groups: { users: number; products: BrandShares }[]): BrandShares {
  const rate = (tier: keyof BrandShares) => combineRate(groups.map((group) => ({ users: group.users, value: group.products[tier] })));
  return { premium: rate("premium"), popular: rate("popular"), outra: rate("outra") };
}

export function getCityResults(cities: City[], product: ProductId) {
  const profiles = cities.map((city) => city.customerProfiles[product]);
  const distribution = (field: "age" | "education" | "zone") =>
    (profiles[0]?.[field] ?? []).map((row, index) => ({
      label: row.label,
      value: combineRate(profiles.map((profile) => ({ users: profile.users, value: profile[field][index].value }))),
    }));
  return {
    users: cities.reduce((sum, city) => sum + city.users, 0),
    overall: combineBrandShares(cities.map((city) => ({ users: city.users, products: city.products[product] }))),
    profile: {
      users: profiles.reduce((sum, profile) => sum + profile.users, 0),
      age: distribution("age"),
      education: distribution("education"),
      zone: distribution("zone"),
    },
  };
}

export function topCities(cities: Pick<City, "code" | "name" | "categoryUsers">[], product: ProductId) {
  return cities.filter((city) => (city.categoryUsers[product] ?? 0) > 0)
    .sort((a, b) => b.categoryUsers[product]! - a.categoryUsers[product]! || a.name.localeCompare(b.name, "pt-BR"))
    .slice(0, 5);
}
