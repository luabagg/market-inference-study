import type { Zone } from "@/world/generator/types";

/** Projects source-city listing rates onto target-city households, assuming equal behavior within each zone.
 * Returns null if a populated target zone lacks a valid source rate or if the target has no households.
 */
export function projectExpansion(rates: Record<Zone, number | null>, households: Record<Zone, number>) {
  return projectProfile(rates, households);
}

export function projectProfile(rates: Record<string, number | null>, households: Record<string, number> | null) {
  if (!households) return null;
  let total = 0;
  let listed = 0;
  for (const zone of Object.keys(households)) {
    const count = households[zone];
    const rate = rates[zone];
    if (!Number.isSafeInteger(count) || count < 0) return null;
    total += count;
    if (count === 0) continue;
    if (rate == null || !Number.isFinite(rate) || rate < 0 || rate > 1) return null;
    listed += rate * count;
  }
  return total === 0 ? null : { rate: listed / total, households: total, listed };
}

/** Compares a source-based projection with held-out destination app data, using the destination app's zone mix. */
export function verifyExpansion(rates: Record<Zone, number | null>, destinationUsers: Record<Zone, number>, observed: number | null) {
  if (observed === null || !Number.isFinite(observed) || observed < 0 || observed > 1) return null;
  const projection = projectExpansion(rates, destinationUsers);
  if (!projection) return null;
  return { predicted: projection.rate, observed, difference: projection.rate - observed };
}

/** Ranks other cities by source-based potential, without using their observed purchasing behavior. */
export function rankExpansionCities<T extends { code: number; name: string; households: Record<Zone, number> }>(
  rates: Record<Zone, number | null>,
  cities: T[],
  sourceCode: number,
  order: "listed" | "rate" = "listed",
) {
  return cities.flatMap((city) => {
    if (city.code === sourceCode) return [];
    const projection = projectExpansion(rates, city.households);
    return projection ? [{ ...city, projection }] : [];
  }).sort((a, b) =>
    b.projection[order] - a.projection[order]
    || b.projection.listed - a.projection.listed
    || a.name.localeCompare(b.name, "pt-BR"));
}
