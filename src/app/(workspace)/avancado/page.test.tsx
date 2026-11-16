import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import ExpansionMethodologyPage from "./page";

test("expansion methodology distinguishes city screening from the proposed sampling study", () => {
  const html = renderToStaticMarkup(<ExpansionMethodologyPage />);
  expect(html).toContain("Como sugerimos cidades para pesquisar");
  expect(html).toContain("Planejar a pesquisa no destino");
  expect(html).toContain("Checagem exploratória com cidades atendidas");
  expect(html).toContain("não houve sorteio nem coleta no destino");
  expect(html).toContain('href="/estudo-cestinha"');
  expect(html).not.toContain('href="#aas"');
  expect(html).not.toContain('href="#laboratorio"');
});
