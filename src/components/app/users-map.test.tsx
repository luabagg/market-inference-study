import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { UsersMap } from "./users-map";

test("the category map distinguishes customer heat from black market markers", () => {
  const html = renderToStaticMarkup(<UsersMap />);
  expect(html).toContain("Concentração de clientes");
  expect(html).toContain("Menor");
  expect(html).toContain("Maior");
  expect(html).toContain("Os pontos pretos são mercados");
  expect(html).toContain("Café Reserva");
  expect(html).toContain("Mapa de calor dos clientes por categoria");
  expect(html).toContain('href="/app/expansao"');
  expect(html).toContain("Explorar cidades");
});
