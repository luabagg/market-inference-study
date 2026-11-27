import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { UsersMap } from "./users-map";

test("the category map distinguishes customer heat from black market markers", () => {
  const html = renderToStaticMarkup(<UsersMap />);
  expect(html).toContain("Concentração de clientes");
  expect(html).toContain("Menor");
  expect(html).toContain("Maior");
  expect(html).toContain("Pontos pretos indicam mercados");
  expect(html).toContain("Café Reserva");
  expect(html).toContain("Mapa de calor dos clientes por categoria");
  expect(html).toContain('href="/app/expansao"');
  expect(html).toContain("Explorar expansão");
  expect(html).not.toContain("Opções do mapa");
  expect(html).toContain("Fundo do mapa");
  expect(html).toContain("PIB per capita");
  expect(html).toContain("Agropecuária");
  expect(html).toContain("População rural");
});
