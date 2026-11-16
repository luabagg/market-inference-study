import { expect, test } from "vitest";
import { heatmapCells } from "./heatmap";

test("overlapping customers increase heat instead of being drawn as independent dark dots", () => {
  expect(heatmapCells([[1, 1], [2, 2], [25, 1]], 100, 100)).toEqual([
    { x: 6, y: 6, count: 2 },
    { x: 30, y: 6, count: 1 },
  ]);
});

test("changing category data changes heat counts and offscreen customers do not set the visible scale", () => {
  expect(heatmapCells([[1, 1]], 100, 100)[0].count).toBe(1);
  expect(heatmapCells([[1, 1], [1, 1], [-1, 0], [100, 100]], 100, 100)[0].count).toBe(2);
  expect(heatmapCells([], 100, 100)).toEqual([]);
});
