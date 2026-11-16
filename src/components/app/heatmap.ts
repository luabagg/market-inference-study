export const HEATMAP_COLORS = ["#fef3c7", "#fbbf24", "#f97316", "#dc2626"];

/** Counts customers in screen-space cells so overlapping households contribute to heat intensity. */
export function heatmapCells(points: readonly (readonly [number, number])[], width: number, height: number) {
  const cells = new Map<string, { x: number; y: number; count: number }>();
  const size = 12;
  for (const [x, y] of points) {
    if (x < 0 || y < 0 || x >= width || y >= height) continue;
    const column = Math.floor(x / size);
    const row = Math.floor(y / size);
    const key = `${column}:${row}`;
    const cell = cells.get(key);
    if (cell) cell.count += 1;
    else cells.set(key, { x: (column + 0.5) * size, y: (row + 0.5) * size, count: 1 });
  }
  return [...cells.values()];
}

export function drawHeatmap(context: CanvasRenderingContext2D, points: readonly (readonly [number, number])[], width: number, height: number) {
  const cells = heatmapCells(points, width, height);
  if (cells.length === 0) return;
  const layer = document.createElement("canvas");
  layer.width = Math.ceil(width);
  layer.height = Math.ceil(height);
  const heat = layer.getContext("2d")!;
  const max = Math.max(...cells.map((cell) => cell.count));
  const radius = 28;
  heat.globalCompositeOperation = "lighter";
  for (const cell of cells) {
    const gradient = heat.createRadialGradient(cell.x, cell.y, 0, cell.x, cell.y, radius);
    gradient.addColorStop(0, `rgba(0, 0, 0, ${0.3 * Math.sqrt(cell.count / max)})`);
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    heat.fillStyle = gradient;
    heat.fillRect(cell.x - radius, cell.y - radius, radius * 2, radius * 2);
  }

  const palette = document.createElement("canvas");
  palette.width = 256;
  palette.height = 1;
  const colors = palette.getContext("2d")!;
  const gradient = colors.createLinearGradient(0, 0, 256, 0);
  HEATMAP_COLORS.forEach((color, index) => gradient.addColorStop(index / (HEATMAP_COLORS.length - 1), color));
  colors.fillStyle = gradient;
  colors.fillRect(0, 0, 256, 1);
  const ramp = colors.getImageData(0, 0, 256, 1).data;
  const image = heat.getImageData(0, 0, layer.width, layer.height);
  let peak = 0;
  for (let pixel = 3; pixel < image.data.length; pixel += 4) peak = Math.max(peak, image.data[pixel]);
  if (peak === 0) return;
  for (let pixel = 0; pixel < image.data.length; pixel += 4) {
    const alpha = Math.round(image.data[pixel + 3] / peak * 255);
    image.data[pixel] = ramp[alpha * 4];
    image.data[pixel + 1] = ramp[alpha * 4 + 1];
    image.data[pixel + 2] = ramp[alpha * 4 + 2];
    image.data[pixel + 3] = Math.min(210, alpha * 2);
  }
  heat.putImageData(image, 0, 0);
  context.drawImage(layer, 0, 0);
}
