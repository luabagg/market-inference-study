/** Maps base coordinates to the screen as base × k + (x, y). */
export type Zoom = { k: number; x: number; y: number };

export const IDENTITY: Zoom = { k: 1, x: 0, y: 0 };
export const MAX_ZOOM = 80;

/** Keeps the zoom within its limits and part of the map inside the viewport. */
export const clampZoom = (zoom: Zoom, view: { width: number; height: number }): Zoom => {
  const k = Math.min(MAX_ZOOM, Math.max(1, zoom.k));
  const x = Math.min(view.width * 0.5, Math.max(view.width * 0.5 - view.width * k, zoom.x));
  const y = Math.min(view.height * 0.5, Math.max(view.height * 0.5 - view.height * k, zoom.y));
  return k === 1 ? IDENTITY : { k, x, y };
};

/** Scales around a screen point without moving it, including at the zoom limits. */
export const zoomAround = (zoom: Zoom, requestedScale: number, sx: number, sy: number): Zoom => {
  // Limit the scale before positioning so further zooming cannot move the anchor at the limit.
  const k = Math.min(MAX_ZOOM, Math.max(1, requestedScale));
  const bx = (sx - zoom.x) / zoom.k;
  const by = (sy - zoom.y) / zoom.k;
  return { k, x: sx - bx * k, y: sy - by * k };
};
