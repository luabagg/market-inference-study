/**
 * Coverage bias: the app's users are not the state's households.
 *
 * Horvitz–Thompson weights fix the unequal chances that the sampling design
 * creates, because the design sets them. They cannot fix who installed the app:
 * nobody knows that chance in advance. What can be done is to compare the app's
 * users with Census totals on something both record (here, where people live:
 * region × city size) and give each cell the weight it has in the state. That
 * is a post-stratified Hájek mean, built from the same `motor.ht.total`:
 *
 *   ȳ_g = Σ_g yᵢ/πᵢ ÷ Σ_g 1/πᵢ        (weighted mean inside cell g)
 *   ȳ_corrected = Σ_g W_g ȳ_g          (W_g = cell share in the Census)
 *
 * It only removes the part of the bias explained by the cells. Users also
 * differ in habits the Census does not see, and that part stays.
 */
import type { SamplingEngine } from "@/statistics";
import { type CitySize, MUNICIPALITIES, STATE_POPULATION } from "@/world/geography";
import type { Consumer } from "@/world/population";
import { seededRng } from "@/lib/random";
import type { StudyPlan } from "@/sampling/study-plan";
import { designStudy } from "./study";
import { variable, type VariableId } from "./variables";

const cellOf = (c: { region: string; size: CitySize }) => `${c.region}|${c.size}`;

/** Census share of each region × city size cell, from IBGE municipal population. */
export const censusShares = () => {
  const shares = new Map<string, number>();
  MUNICIPALITIES.forEach((m) => shares.set(cellOf(m), (shares.get(cellOf(m)) ?? 0) + m.population / STATE_POPULATION));
  return shares;
};

const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

export const coverageBias = (
  engine: SamplingEngine,
  state: Consumer[],
  frame: Consumer[],
  plan: StudyPlan,
  variableId: VariableId,
  repetitions: number,
  seed: number,
) => {
  const value = variable(variableId).value;
  const W = censusShares();
  const design = designStudy(engine, frame, plan);
  const rng = seededRng(seed);

  const once = () => {
    const drawn = design.draw(rng);
    const plain = engine.aes.estimateMean(
      drawn.map((group, h) => ({ Nh: design.sizes[h], valores: group.map((u) => value(frame[u])) })),
      plan.confidence,
    ).estimativa;

    const cells = new Map<string, { y: number[]; pi: number[] }>();
    drawn.forEach((group, h) =>
      group.forEach((u) => {
        const key = cellOf(frame[u]);
        const cell = cells.get(key) ?? { y: [], pi: [] };
        cell.y.push(value(frame[u]));
        cell.pi.push(design.allocation[h] / design.sizes[h]);
        cells.set(key, cell);
      }),
    );
    // A cell with nobody sampled drops out and the others are rescaled to sum to 1.
    const sampled = [...cells.entries()];
    const weightSum = sampled.reduce((acc, [key]) => acc + (W.get(key) ?? 0), 0);
    const corrected = sampled.reduce((acc, [key, cell]) => {
      const cellMean = engine.ht.total(cell.y, cell.pi) / engine.ht.total(cell.y.map(() => 1), cell.pi);
      return acc + ((W.get(key) ?? 0) / weightSum) * cellMean;
    }, 0);
    return { plain, corrected };
  };

  const runs = Array.from({ length: repetitions }, once);
  return {
    variable: variableId,
    truthState: mean(state.map(value)),
    truthFrame: mean(frame.map(value)),
    plain: mean(runs.map((r) => r.plain)),
    corrected: mean(runs.map((r) => r.corrected)),
    first: runs[0],
  };
};

export type CoverageBias = ReturnType<typeof coverageBias>;
