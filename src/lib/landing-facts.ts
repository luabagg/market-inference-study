import { AGES, type Consumer } from "@/mundo/population";
import type { FaixaEtaria } from "@/mundo/gerador/tipos";
import { STORE_TYPES, type StoreType } from "@/mundo/stores";
import { readGeneratedJson } from "./generated-data";

/** Store-listing download tiers. The listing shows the largest tier that installs (active or not) have passed. */
const DOWNLOAD_TIERS = [10_000, 50_000, 100_000, 500_000, 1_000_000];
/** Assumed installs per active user (people who installed and stopped using it). */
const INSTALLS_PER_ACTIVE = 1.8;

/** Returns descriptive statistics for the full simulated Cestinha user base, without drawing a sample. */
export const buildLandingFacts = (users: Consumer[]) => {
  const mean = (group: Consumer[], value: (user: Consumer) => number) =>
    group.length === 0 ? null : group.reduce((sum, user) => sum + value(user), 0) / group.length;

  const installs = users.length * INSTALLS_PER_ACTIVE;
  return {
    users: users.length,
    downloads: DOWNLOAD_TIERS.findLast((tier) => tier <= installs) ?? DOWNLOAD_TIERS[0],
    lists: users.reduce((acc, c) => acc + c.lists, 0),
    premiumByAge: (Object.keys(AGES) as FaixaEtaria[]).map((age) => ({
      label: AGES[age],
      value: mean(users.filter((user) => user.age === age), (user) => Number(user.listed.cafe.premium)),
    })),
    stores: (Object.keys(STORE_TYPES) as StoreType[]).map((type) => ({
      label: STORE_TYPES[type],
      value: mean(users, (user) => Number(user.storeTypes[type])),
    })),
    ticket: mean(users, (user) => user.ticket),
    monthly: mean(users, (user) => Number(user.frequency === "mensal")),
  };
};

export const getLandingFacts = () =>
  readGeneratedJson<ReturnType<typeof buildLandingFacts>>("data/generated/landing.json");
