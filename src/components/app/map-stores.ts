import type { Zoom } from "./map-zoom";

/** Returns the nearest store index within seven screen pixels, or null when no marker is hit. */
export function storeAt(
  positions: readonly (readonly [number, number])[],
  zoom: Zoom,
  x: number,
  y: number,
): number | null {
  let nearest: number | null = null;
  let bestDistance = 7 ** 2;
  positions.forEach(([bx, by], index) => {
    const distance = (bx * zoom.k + zoom.x - x) ** 2 + (by * zoom.k + zoom.y - y) ** 2;
    if (distance < bestDistance) {
      bestDistance = distance;
      nearest = index;
    }
  });
  return nearest;
}
