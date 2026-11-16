import { readGeneratedJson } from "@/lib/generated-data";
import type { Consumer } from "./population";

/** Loads all simulated households from disk without running the generator or consolidation. */
export const getStatePopulation = () => readGeneratedJson<Consumer[]>("public/data/population.json.gz");

let cached: { state: Consumer[]; frame: Consumer[] } | undefined;

/** Loads the app households from the generated population snapshot. */
export const getPopulation = () => {
  const state = getStatePopulation();
  if (cached?.state !== state) cached = { state, frame: state.filter((user) => user.usesApp) };
  return cached.frame;
};
