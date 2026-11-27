import { expect, test } from "vitest";
import { storeAt } from "./map-stores";

test("store selection uses screen coordinates after zoom and pan and accepts the first store", () => {
  const positions = [[10, 10], [12, 10]] as const;
  const zoom = { k: 10, x: -100, y: -80 };
  expect(storeAt(positions, zoom, 0, 20)).toBe(0);
  expect(storeAt(positions, zoom, 24, 20)).toBe(1);
  expect(storeAt(positions, zoom, 40, 20)).toBeNull();
});

test("a click near overlapping stores selects the closest marker rather than a distant store", () => {
  expect(storeAt([[100, 100], [103, 102]], { k: 1, x: 0, y: 0 }, 104, 103)).toBe(1);
  expect(storeAt([], { k: 1, x: 0, y: 0 }, 104, 103)).toBeNull();
});
