import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "./page";
import PricingPage from "./precos/page";

test.each([
  ["home", Home],
  ["pricing", PricingPage],
] as const)("%s keeps sources and the demo out of the public menu", (_, Page) => {
  const html = renderToStaticMarkup(<Page />);
  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)![1];
  expect(footer).not.toContain("<a ");
  const nav = html.match(/<nav aria-label="Navegação do site"[^>]*>([\s\S]*?)<\/nav>/)![1];
  expect(nav).not.toContain('href="/fontes"');
  expect(nav).not.toContain('href="#demo"');
  expect(nav).not.toContain('href="/app/mapa"');
  expect(html).not.toContain('href="/app/metodos"');
  expect(html).not.toContain('href="/avancado"');
});

test("the home page presents both offers and retains access to sources and the demo", () => {
  const html = renderToStaticMarkup(<Home />);
  const nav = html.match(/<nav aria-label="Navegação do site"[^>]*>([\s\S]*?)<\/nav>/)![1];
  expect(nav).toContain('href="/precos"');
  expect(html).toContain("Ofertas e preços");
  expect(html).toContain("Acompanhamento");
  expect(html).toContain("Estudo de expansão");
  expect(html).toContain("R$ 3.000 por mês");
  expect(html).toContain("Por projeto · Valor a definir");
  expect(html).not.toContain("29.710");
  expect(html).toContain('href="/fontes"');
  expect(html).toContain('href="/app/mapa"');
});
