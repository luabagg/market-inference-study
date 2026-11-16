import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { CityPicker, searchCities } from "./city-picker";

const cities = [
  { code: 1, name: "São José do Norte", users: 0 },
  { code: 2, name: "Porto Alegre", users: 180 },
  { code: 3, name: "São Leopoldo", users: 20 },
];

test("city search accepts partial names without accents or matching capitalization", () => {
  expect(searchCities(cities, "  SAO  ").map((city) => city.code)).toEqual([1, 3]);
  expect(searchCities(cities, "alegre").map((city) => city.code)).toEqual([2]);
  expect(searchCities(cities, "")).toEqual(cities);
  expect(searchCities(cities, "inexistente")).toEqual([]);
});

test("a city with no users stays selectable, and the results picker offers a statewide reset", () => {
  const html = renderToStaticMarkup(createElement(CityPicker, { cities, value: "1", onChange: () => {} }));
  expect(html).toContain("Buscar cidade");
  expect(html).toContain("Todas as cidades do RS");
  expect(html).toContain("0 no app");
  expect(html).toContain("São José do Norte");
  expect(html).toContain('aria-pressed="true"');
});

test("expansion requires a city rather than a statewide selection", () => {
  const html = renderToStaticMarkup(createElement(CityPicker, { cities, value: "", onChange: () => {}, allowAll: false, label: "Buscar cidade de destino" }));
  expect(html).toContain("Selecione uma cidade");
  expect(html).toContain("Buscar cidade de destino");
  expect(html).not.toContain("Todas as cidades do RS");
});

test("multiple cities have independent checkboxes and a selection count", () => {
  const html = renderToStaticMarkup(createElement(CityPicker, { cities, multiple: true, value: ["1", "3"], onChange: () => {} }));
  expect(html).toContain("2 cidades selecionadas");
  expect(html.match(/type="checkbox"/g)).toHaveLength(3);
  expect(html.match(/checked=""/g)).toHaveLength(2);
  expect(html).toContain("Todas as cidades do RS");
});
