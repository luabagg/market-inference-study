import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import MethodsPage from "./page";

test("methods stays brief and separates observed results, exploratory screening and proposed research", () => {
  const html = renderToStaticMarkup(<MethodsPage />);
  expect(html).toContain("1. Resultados");
  expect(html).toContain("2. Onde expandir");
  expect(html).toContain("3. Pesquisa local proposta");
  expect(html).toContain("A pesquisa no destino ainda não foi realizada");
  expect(html.replace(/<[^>]*>/g, " ").trim().split(/\s+/).length).toBeLessThan(180);
  expect(html).not.toContain("Onde entram os métodos da disciplina");
  expect(html).not.toContain('href="/estudo-cestinha"');
});
