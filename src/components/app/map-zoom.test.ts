import { expect, test } from "vitest";
import { clampZoom, IDENTITY, MAX_ZOOM, zoomAround } from "./map-zoom";

test("continuing to zoom at the maximum leaves the map in place for both wheel and button input", () => {
  const atLimit = { k: MAX_ZOOM, x: -3900, y: -3050 };
  expect(zoomAround(atLimit, MAX_ZOOM * Math.exp(0.25), 300, 250)).toEqual(atLimit);
  expect(zoomAround(atLimit, MAX_ZOOM * 2, 600, 400)).toEqual(atLimit);
});

test("overshooting the zoom limit still keeps the same base point under the cursor", () => {
  const zoom = { k: 8, x: -120, y: -80 };
  const target = zoomAround(zoom, 160, 300, 250);
  expect(target).toEqual({ k: MAX_ZOOM, x: -3900, y: -3050 });
  expect((300 - target.x) / target.k).toBe((300 - zoom.x) / zoom.k);
  expect((250 - target.y) / target.k).toBe((250 - zoom.y) / zoom.k);
});

test("an extreme wheel delta cannot produce infinite coordinates and zooming out returns to the full view", () => {
  const target = zoomAround(IDENTITY, Infinity, 420, 390);
  expect(target).toEqual({ k: MAX_ZOOM, x: -33180, y: -30810 });
  expect(clampZoom(zoomAround(target, 0, 420, 390), { width: 1200, height: 800 })).toEqual(IDENTITY);
});
