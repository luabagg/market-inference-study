import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { MapOptions } from "./map-options";
import type { Basemap } from "./brazil-canvas";

test.each<[Basemap, string]>([
  ["renda", "PIB per capita"],
  ["agro", "Peso da agropecuária no PIB"],
  ["rural", "População rural"],
])("the %s background exposes its municipal scale without implying a household filter", (basemap, title) => {
  const html = renderToStaticMarkup(<MapOptions basemap={basemap} onBasemapChange={() => {}} showStores onShowStoresChange={() => {}} />);
  expect(html).toContain(title);
  expect(html.match(/<li\b/g)).toHaveLength(5);
  expect(html).toContain("não altera os domicílios nem o sorteio");
  const selected = { renda: "PIB per capita", agro: "Agropecuária", rural: "População rural", nenhum: "Sem fundo" }[basemap];
  expect(html).toContain(`aria-checked="true"`);
  expect(html).toMatch(new RegExp(`aria-checked="true"[^>]*>${selected}</button>`));
  expect(html).not.toContain("<details");
  expect(html).not.toContain("<select");
});

test("the neutral background has no quantitative legend and stores can be hidden independently", () => {
  const html = renderToStaticMarkup(<MapOptions basemap="nenhum" onBasemapChange={() => {}} showStores={false} onShowStoresChange={() => {}} />);
  expect(html).not.toContain('aria-label="Legenda do fundo"');
  expect(html).toContain('aria-checked="false"');
});

test("the customer heat legend follows the directly clickable background controls", () => {
  const html = renderToStaticMarkup(<MapOptions basemap="nenhum" onBasemapChange={() => {}} showStores onShowStoresChange={() => {}} heatmap />);
  expect(html.indexOf('aria-label="Fundo do mapa"')).toBeLessThan(html.indexOf('aria-label="Concentração de clientes"'));
  expect(html).toContain("ml-auto");
  expect(html).toContain("Menor");
  expect(html).toContain("Maior");
});
