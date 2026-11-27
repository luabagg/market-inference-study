/**
 * Configures the academic sampling experiment, method comparison and coverage-bias check.
 * The commercial dashboard and city-expansion scenario do not draw samples from this plan.
 */
import type { ConfidenceLevel, AllocationRule } from "@/statistics";
import type { StratifierId, VariableId } from "@/sampling/variables";
import type { ProductId } from "@/world/products";

export type StudyPlan = {
  title: string;
  targetLabel: string;
  /** Strata are the cross of these two variables, so both work as report breakdowns. */
  strata: [StratifierId, StratifierId];
  allocation: AllocationRule;
  /** Variable whose Sh drives a Neyman allocation (in the study, if chosen, and in the method comparison). */
  allocationVariable: VariableId;
  sampleSize: number;
  confidence: ConfidenceLevel;
  seed: number;
  defaultProduct: ProductId;
};

export const STUDY: StudyPlan = {
  title: "Linhas Reserva e Clássico no RS",
  targetLabel: "Domicílios que usam o Cestinha no RS",
  strata: ["region", "income"],
  allocation: "proporcional",
  allocationVariable: "premium:cafe",
  sampleSize: 1500,
  confidence: 0.95,
  seed: 101,
  defaultProduct: "cafe",
};

export const ANALYSIS = {
  /** Samples drawn per method to measure how much each one varies. */
  repetitions: 200,
  seed: 7,
  /** Questions every method is tested on. The first one is the study's headline question. */
  questions: ["premium:cafe", "ticket", "monthly"] satisfies VariableId[],
};
