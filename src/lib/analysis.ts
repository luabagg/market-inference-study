import { motor } from "@/estatistica";
import { getPopulation, getStatePopulation } from "@/mundo/population-data";
import type { buildDashboardData } from "./dashboard-data";
import { readGeneratedJson } from "./generated-data";
import { ANALYSIS, STUDY } from "@/sampling/study-plan";
import { coverageBias } from "@/sampling/coverage";
import { averageEpa, compareMethods, recommendedDesign } from "@/sampling/methods";

const memo = <T,>(compute: () => T) => {
  let value: T | undefined;
  return () => (value ??= compute());
};

export const getDashboardData = () =>
  readGeneratedJson<ReturnType<typeof buildDashboardData>>("data/generated/dashboard.json");

export type DashboardData = ReturnType<typeof getDashboardData>;

export const getMethodsData = memo(() => {
  const frame = getPopulation();
  const state = getStatePopulation();
  const comparison = compareMethods(motor, frame, STUDY, ANALYSIS.questions, ANALYSIS.repetitions, ANALYSIS.seed);
  return {
    N: frame.length,
    stateHouseholds: state.length,
    n: STUDY.sampleSize,
    repetitions: ANALYSIS.repetitions,
    strata: new Set(frame.map((c) => `${c.region}|${c.income}`)).size,
    systematicStep: Math.floor(frame.length / STUDY.sampleSize),
    comparison,
    average: averageEpa(comparison),
    recommended: recommendedDesign(comparison),
    bias: ANALYSIS.questions.map((q) => coverageBias(motor, state, frame, STUDY, q, ANALYSIS.repetitions, ANALYSIS.seed)),
  };
});

export type MethodsData = ReturnType<typeof getMethodsData>;
