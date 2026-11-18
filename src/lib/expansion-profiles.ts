import { AGES, EDUCATION, INCOME_BANDS, ZONES, type Consumer } from "@/mundo/population";
import { summarizeProducts } from "./consumption";

export const EXPANSION_PROFILES = {
  zone: "Zona urbana e rural",
  income: "Zona × renda",
  age: "Zona × idade",
  education: "Zona × escolaridade",
  household: "Zona × tamanho da família",
  incomeAge: "Zona × renda × idade",
} as const;

export type ExpansionProfile = keyof typeof EXPANSION_PROFILES;

function profileKey(user: Consumer, profile: ExpansionProfile) {
  const zone = ZONES[user.zone];
  switch (profile) {
    case "zone": return zone;
    case "income": return `${zone} · ${INCOME_BANDS[user.income]}`;
    case "age": return `${zone} · ${AGES[user.age]}`;
    case "education": return `${zone} · ${EDUCATION[user.education]}`;
    case "household": return `${zone} · ${user.household <= 2 ? "1–2 pessoas" : user.household <= 4 ? "3–4 pessoas" : "5+ pessoas"}`;
    case "incomeAge": return `${zone} · ${INCOME_BANDS[user.income]} · ${AGES[user.age]}`;
  }
}

export function buildSourceProfiles(users: Consumer[]) {
  return Object.fromEntries(Object.keys(EXPANSION_PROFILES).map((profile) => {
    const groups = new Map<string, Consumer[]>();
    for (const user of users) {
      const key = profileKey(user, profile as ExpansionProfile);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(user);
    }
    return [profile, Object.fromEntries([...groups].map(([key, members]) => [
      key, { users: members.length, products: summarizeProducts(members) },
    ]))];
  })) as Record<ExpansionProfile, Record<string, { users: number; products: ReturnType<typeof summarizeProducts> }>>;
}

export function buildDestinationProfiles(population: Consumer[], households: Record<Consumer["zone"], number>) {
  return Object.fromEntries(Object.keys(EXPANSION_PROFILES).map((profile) => {
    if (profile === "zone") return [profile, Object.fromEntries(Object.entries(households).map(([zone, count]) => [ZONES[zone as Consumer["zone"]], count]))];
    const counts: Record<string, number> = {};
    for (const zone of ["urbana", "rural"] as const) {
      if (households[zone] === 0) continue;
      const members = population.filter((user) => user.zone === zone);
      if (!members.length) return [profile, null];
      const groups = new Map<string, number>();
      for (const user of members) {
        const key = profileKey(user, profile as ExpansionProfile);
        groups.set(key, (groups.get(key) ?? 0) + 1);
      }
      const allocated = [...groups].map(([key, count]) => {
        const exact = count / members.length * households[zone];
        return { key, count: Math.floor(exact), remainder: exact % 1 };
      }).sort((a, b) => b.remainder - a.remainder || a.key.localeCompare(b.key));
      const remaining = households[zone] - allocated.reduce((sum, group) => sum + group.count, 0);
      allocated.forEach((group, index) => { counts[group.key] = group.count + Number(index < remaining); });
    }
    return [profile, counts];
  })) as Record<ExpansionProfile, Record<string, number> | null>;
}
