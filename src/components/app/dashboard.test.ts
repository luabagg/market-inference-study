import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { getDashboardData } from "@/lib/analysis";
import { Dashboard } from "./dashboard";

test("results offers multi-city checkboxes, customer demographics and ranking without region controls or expansion links", () => {
  const data = getDashboardData();
  const html = renderToStaticMarkup(createElement(Dashboard, { data: { ...data, cities: data.cities.filter((city) => city.companyActive).slice(0, 2) } }));
  expect(html.match(/type="checkbox"/g)).toHaveLength(2);
  expect(html).toContain("Dados dos seus clientes");
  expect(html).toContain("Faixa etária");
  expect(html).toContain("Escolaridade");
  expect(html).toContain('role="note"');
  expect(html).toContain("mais de uma marca no período analisado");
  expect(html).toContain("Período analisado:");
  expect(html).toContain("01/08/2026 a 29/10/2026");
  expect(html).not.toContain("trimestre");
  expect(html).toContain("Top 5 cidades em café");
  expect(html).not.toContain('href="/app/expansao"');
  expect(html).not.toContain("Agrupar comparação por");
});
