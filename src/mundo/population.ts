/** Shared population types and labels. Snapshot readers live in population-data.ts; generation runs only in scripts. */
import {
  altaRenda,
  aposentado,
  classeMediaInterior,
  familiaBaixaRendaUrbana,
  familiaRural,
  jovemDeCapital,
} from "@/mundo/gerador/comportamentos";
import type { Escolaridade, FaixaEtaria, Frequencia, Zona } from "@/mundo/gerador/tipos";
import type { CitySize, RegionCode } from "./geography";
import type { ProductId } from "./products";
import type { StoreType } from "./stores";

/** Households in the scale model of the state. About 60% of them end up using the app. */
export const STATE_HOUSEHOLDS = 100_000;
export const POPULATION_SEED = 20_260_901;

export type IncomeBand = "alta" | "media" | "baixa";

export type Consumer = {
  /** Index in the state population. */
  id: number;
  /** Whether this household is in the app's user base (the sampling frame). */
  usesApp: boolean;
  municipality: number;
  region: RegionCode;
  uf: string;
  size: CitySize;
  zone: Zona;
  /** Id of the generator behavior that produced this consumer. */
  behavior: string;
  lon: number;
  lat: number;
  /** Household income band, from salary quantiles in the frame. */
  income: IncomeBand;
  /** Household income per month, R$. */
  salary: number;
  education: Escolaridade;
  age: FaixaEtaria;
  household: number;
  /** Observed habit, from the rate of lists in the analysis period. */
  frequency: Frequencia;
  /** Shopping lists in the analysis period. Lists are observations, consumers are units. */
  lists: number;
  /** Average planned value per list, R$. */
  ticket: number;
  /** Planned value per 30-day month, R$. */
  monthlySpend: number;
  /** Whether any list in the analysis period had each line of each category. */
  listed: Record<ProductId, { premium: boolean; popular: boolean; outra: boolean }>;
  /** Whether any list in the analysis period was planned for each store type. */
  storeTypes: Record<StoreType, boolean>;
  /** Index in STORES of the store most of this consumer's lists were planned for. */
  mainStore: number;
};

export const BEHAVIORS = [familiaRural, familiaBaixaRendaUrbana, classeMediaInterior, jovemDeCapital, aposentado, altaRenda];

export const INCOME_BANDS: Record<IncomeBand, string> = {
  alta: "Renda alta",
  media: "Renda média",
  baixa: "Renda baixa",
};

export const FREQUENCIES: Record<Frequencia, string> = {
  semanal: "Semanal",
  quinzenal: "Quinzenal",
  mensal: "Mensal",
};

export const AGES: Record<FaixaEtaria, string> = {
  "18-24": "18 a 24 anos",
  "25-34": "25 a 34 anos",
  "35-44": "35 a 44 anos",
  "45-59": "45 a 59 anos",
  "60+": "60 anos ou mais",
};

export const ZONES: Record<Zona, string> = { urbana: "Zona urbana", rural: "Zona rural" };

export const EDUCATION: Record<Escolaridade, string> = {
  fundamental: "Até o fundamental",
  medio: "Ensino médio",
  superior: "Ensino superior",
};
