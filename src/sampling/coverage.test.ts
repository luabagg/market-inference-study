// The app's users are a biased subset of the state. Because both are known
// here, the bias and how much the Census adjustment removes can be checked.
import { describe, expect, test } from "vitest";
import { engine } from "@/statistics";
import { getPopulation, getStatePopulation } from "@/world/population-data";
import { ANALYSIS, STUDY } from "@/sampling/study-plan";
import { censusShares, coverageBias } from "./coverage";
import { compareMethods, recommendedDesign } from "./methods";

const frame = getPopulation();
const state = getStatePopulation();
const share = (units: typeof frame, test: (c: (typeof frame)[number]) => boolean) => units.filter(test).length / units.length;

describe("coverage bias", () => {
  test("app users are a subset of the state with more capital residents and fewer retirees", () => {
    expect(frame.every((c) => c.usesApp)).toBe(true);
    expect(frame.length).toBeLessThan(state.length);
    expect(share(frame, (c) => c.size === "capital")).toBeGreaterThan(share(state, (c) => c.size === "capital"));
    expect(share(frame, (c) => c.age === "60+")).toBeLessThan(share(state, (c) => c.age === "60+"));
  });

  test("Census cell shares add up to the whole state", () => {
    expect([...censusShares().values()].reduce((a, b) => a + b, 0)).toBeCloseTo(1, 10);
  });

  test("the study estimate targets app users and the Census adjustment reduces geographic coverage bias in this scenario", () => {
    const b = coverageBias(engine, state, frame, STUDY, "premium:cafe", 100, 5);
    expect(Math.abs(b.plain - b.truthFrame)).toBeLessThan(0.005);
    expect(Math.abs(b.corrected - b.truthState)).toBeLessThan(Math.abs(b.plain - b.truthState));
  });

  test("Census weights cannot remove selection bias that exists inside every geographic cell", () => {
    const base = frame[0];
    const biasedFrame = [...censusShares().keys()].flatMap((key) => {
      const [region, size] = key.split("|");
      return Array.from({ length: 4 }, () => ({
        ...base, region, size: size as typeof base.size, usesApp: true,
        listed: { ...base.listed, cafe: { premium: true, popular: false, outra: false } },
      }));
    });
    const population = [...biasedFrame, ...biasedFrame.map((user) => ({
      ...user, usesApp: false, listed: { ...user.listed, cafe: { premium: false, popular: false, outra: true } },
    }))];
    const result = coverageBias(engine, population, biasedFrame, { ...STUDY, sampleSize: biasedFrame.length }, "premium:cafe", 1, 5);
    expect(result.truthState).toBe(0.5);
    expect(result.plain).toBeCloseTo(1);
    expect(result.corrected).toBeCloseTo(1);
  });
});

describe("method comparison", () => {
  test("the recommended method minimizes average design error rather than following the configured teaching example", () => {
    const comparison = compareMethods(engine, frame, STUDY, ANALYSIS.questions, 5, 1);
    const scores = comparison[0].results.map((result, index) => ({
      design: result.design,
      average: comparison.reduce((sum, question) => sum + question.results[index].epa, 0) / comparison.length,
    }));
    const recommended = scores.find((score) => score.design === recommendedDesign(comparison))!;
    expect(recommended.average).toBe(Math.min(...scores.map((score) => score.average)));
  });
});
