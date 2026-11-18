import { ORGANIZATION, PRODUCTS, type ProductId } from "@/mundo/products";
import { MUNICIPALITIES, REGIONS } from "@/mundo/geography";
import { ZONES, type Consumer } from "@/mundo/population";
import { TRACTS } from "@/mundo/setores";
import { MIN_PUBLISHED_USERS, summarizeCustomerProfiles, summarizeProducts } from "./consumption";
import { buildDestinationProfiles, buildSourceProfiles } from "./expansion-profiles";

export function buildDashboardData(users: Consumer[], regions: readonly string[] = ORGANIZATION.regionCodes, scenario = "serra", population: Consumer[] = []) {
  const servedUsers = users.filter((user) => regions.includes(user.region));
  const cities = MUNICIPALITIES.map((city, index) => {
    const members = users.filter((unit) => unit.municipality === index);
    const households = {
      urbana: TRACTS[index].filter((tract) => !tract.rural).reduce((sum, tract) => sum + tract.households, 0),
      rural: TRACTS[index].filter((tract) => tract.rural).reduce((sum, tract) => sum + tract.households, 0),
    };
    return {
      code: city.code,
      name: city.name,
      companyActive: regions.includes(city.region),
      users: members.length,
      households,
      expansionProfiles: buildDestinationProfiles(population.filter((user) => user.municipality === index), households),
      products: summarizeProducts(members),
      categoryUsers: Object.fromEntries(PRODUCTS.map((product) => [
        product.id,
        members.length < MIN_PUBLISHED_USERS ? null : members.filter((user) => Object.values(user.listed[product.id]).some(Boolean)).length,
      ])) as Record<ProductId, number | null>,
      customerProfiles: summarizeCustomerProfiles(members),
      byZone: (Object.keys(ZONES) as (keyof typeof ZONES)[]).map((zone) => {
        const group = members.filter((unit) => unit.zone === zone);
        return { zone, label: ZONES[zone], users: group.length, products: summarizeProducts(group) };
      }),
    };
  }).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  return {
    company: { scenario, regions: [...regions], regionLabels: regions.map((code) => REGIONS[code]) },
    appUsers: users.length,
    users: servedUsers.length,
    expansionSource: {
      cities: cities.filter((city) => city.companyActive && city.users > 0).length,
      profiles: buildSourceProfiles(servedUsers),
    },
    cities,
    products: summarizeProducts(servedUsers),
    customerProfiles: summarizeCustomerProfiles(servedUsers),
  };
}
