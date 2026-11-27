/**
 * What can be measured on a consumer (y) and how the frame can be split into
 * strata. This file turns domain objects into the plain numbers and keys the
 * statistics engine expects.
 */
import { CITY_SIZES, type CitySize, REGIONS, type RegionCode } from "@/world/geography";
import { BEHAVIORS, type Consumer, EDUCATION, INCOME_BANDS, type IncomeBand, ZONES } from "@/world/population";
import type { EducationLevel, Zone } from "@/world/generator/types";
import { PRODUCTS, type ProductId, productById, skuName, type Tier } from "@/world/products";
import { STORE_TYPES, type StoreType } from "@/world/stores";

export type VariableId =
  | "ticket"
  | "salary"
  | "monthlySpend"
  | "monthly"
  | `premium:${ProductId}`
  | `popular:${ProductId}`
  | `outra:${ProductId}`
  | `store:${StoreType}`
  | `behavior:${string}`;

export type Variable = {
  id: VariableId;
  label: string;
  question: string;
  measurement: string;
  estimateLabel: string;
  /** Proportions are means of 0/1 values; the engine treats them differently under AAS. */
  kind: "mean" | "proportion";
  value: (c: Consumer) => number;
};

function proportionVariable(id: VariableId, condition: string, value: (c: Consumer) => number): Variable {
  return {
    id,
    label: condition.charAt(0).toUpperCase() + condition.slice(1),
    question: `Qual é a proporção de domicílios do Cestinha que ${condition}?`,
    measurement: `Medimos se os domicílios ${condition}. Sim vale 1; não vale 0. Cada domicílio conta uma vez, mesmo com várias listas.`,
    estimateLabel: `Proporção de domicílios que ${condition}`,
    kind: "proportion",
    value,
  };
}

export const variable = (id: VariableId): Variable => {
  if (id === "ticket") return {
    id,
    label: "Valor médio planejado por lista, por domicílio (R$)",
    question: "Qual é o valor médio planejado por lista entre os domicílios do Cestinha?",
    measurement: "Primeiro calculamos o valor médio das listas de cada domicílio no período. Depois estimamos a média desses valores entre domicílios, não a média de todas as listas juntas. São valores planejados, não compras realizadas.",
    estimateLabel: "Valor médio planejado por lista, por domicílio",
    kind: "mean",
    value: (c) => c.ticket,
  };
  if (id === "salary") return {
    id,
    label: "Renda domiciliar mensal (R$)",
    question: "Qual é a renda domiciliar mensal média entre os domicílios do Cestinha?",
    measurement: "Medimos a renda mensal de cada domicílio em reais. A estimativa resume a renda média por domicílio, não por morador.",
    estimateLabel: "Renda domiciliar mensal média",
    kind: "mean",
    value: (c) => c.salary,
  };
  if (id === "monthlySpend")
    return {
      id,
      label: "Valor planejado por mês, por domicílio (R$)",
      question: "Qual é o valor mensal médio planejado pelos domicílios do Cestinha?",
      measurement: "Somamos os valores das listas de cada domicílio e dividimos pelo número de meses do período, considerando meses de 30 dias. Estimamos a média desses valores mensais, não o gasto realizado.",
      estimateLabel: "Valor mensal médio planejado por domicílio",
      kind: "mean",
      value: (c) => c.monthlySpend,
    };
  if (id === "monthly")
    return {
      ...proportionVariable(id, "têm frequência mensal de listas", (c) => (c.frequency === "mensal" ? 1 : 0)),
      measurement: "Classificamos a frequência pelo número de listas no período: até 4 listas a cada 3 meses corresponde à categoria mensal. Recebe 1 quem está nessa categoria e 0 quem não está. Isso não confirma compras realizadas.",
    };
  if (id.startsWith("store:")) {
    const type = id.slice("store:".length) as StoreType;
    return proportionVariable(id, `planejaram lista para ${STORE_TYPES[type].toLowerCase()} no período analisado`, (c) => (c.storeTypes[type] ? 1 : 0));
  }
  if (id.startsWith("behavior:")) {
    const behaviorId = id.slice("behavior:".length);
    const behavior = BEHAVIORS.find((b) => b.id === behaviorId);
    return proportionVariable(id, `têm o perfil simulado “${behavior?.nome ?? behaviorId}”`, (c) => (c.behavior === behaviorId ? 1 : 0));
  }
  const [tier, productId] = id.split(":") as [Tier, ProductId];
  const product = productById(productId);
  return {
    ...proportionVariable(id, `listaram ${skuName(product, tier)} no período analisado`, (c) => (c.listed[productId][tier] ? 1 : 0)),
    measurement: `Medimos a presença de ${skuName(product, tier)} nas listas de cada domicílio. Vale 1 se a marca apareceu ao menos uma vez no período e 0 se não apareceu. Várias listas com a marca continuam contando como um único “sim”.`,
  };
};

export const SIMULATOR_VARIABLES: VariableId[] = [
  "premium:cafe",
  "ticket",
  "monthlySpend",
  "salary",
  "monthly",
  ...(Object.keys(STORE_TYPES) as StoreType[]).map((t): VariableId => `store:${t}`),
  ...PRODUCTS.flatMap((p) => [`premium:${p.id}`, `popular:${p.id}`, `outra:${p.id}`] as VariableId[]).filter((id) => id !== "premium:cafe"),
];

export type StratifierId = "region" | "size" | "income" | "zone" | "education" | "behavior" | "regionIncome";

type Stratifier = { id: StratifierId; label: string; key: (c: Consumer) => string; name: (key: string) => string };

export const STRATIFIERS: Record<StratifierId, Stratifier> = {
  region: { id: "region", label: "Região intermediária", key: (c) => c.region, name: (k) => REGIONS[k as RegionCode] },
  size: { id: "size", label: "Porte da cidade", key: (c) => c.size, name: (k) => CITY_SIZES[k as CitySize] },
  income: { id: "income", label: "Faixa de renda", key: (c) => c.income, name: (k) => INCOME_BANDS[k as IncomeBand] },
  zone: { id: "zone", label: "Zona", key: (c) => c.zone, name: (k) => ZONES[k as Zone] },
  education: { id: "education", label: "Escolaridade", key: (c) => c.education, name: (k) => EDUCATION[k as EducationLevel] },
  behavior: {
    id: "behavior",
    label: "Comportamento",
    key: (c) => c.behavior,
    name: (k) => BEHAVIORS.find((b) => b.id === k)?.nome ?? k,
  },
  // The study's own strata: region × income band.
  regionIncome: {
    id: "regionIncome",
    label: "Região × faixa de renda",
    key: (c) => `${c.region}|${c.income}`,
    name: (k) => {
      const [region, income] = k.split("|");
      return `${REGIONS[region]} · ${INCOME_BANDS[income as IncomeBand]}`;
    },
  },
};

// Stable display order for stratum keys.
const KEY_ORDER = [
  ...Object.keys(REGIONS),
  ...Object.keys(CITY_SIZES),
  ...Object.keys(INCOME_BANDS),
  ...Object.keys(ZONES),
  ...Object.keys(EDUCATION),
  ...BEHAVIORS.map((b) => b.id),
];
const compareKey = (a: string, b: string) => {
  const ia = KEY_ORDER.indexOf(a);
  const ib = KEY_ORDER.indexOf(b);
  return ia >= 0 && ib >= 0 ? ia - ib : a.localeCompare(b);
};

/** Orders keys like "alta|capital" part by part. */
export const compareKeys = (a: string, b: string) => {
  const pa = a.split("|");
  const pb = b.split("|");
  const differing = pa.findIndex((part, i) => part !== pb[i]);
  return differing < 0 ? 0 : compareKey(pa[differing], pb[differing]);
};

export type Stratum = { key: string; label: string; units: number[] };

/** Splits unit indices into non-overlapping strata that cover the whole frame (Parte III, §1). */
export const buildStrata = (units: Consumer[], keyOf: (c: Consumer) => string, labelOf: (key: string) => string) => {
  const groups = new Map<string, number[]>();
  units.forEach((c, i) => {
    const key = keyOf(c);
    const members = groups.get(key);
    if (members) members.push(i);
    else groups.set(key, [i]);
  });
  return [...groups.entries()]
    .sort(([a], [b]) => compareKeys(a, b))
    .map(([key, members]): Stratum => ({ key, label: labelOf(key), units: members }));
};
