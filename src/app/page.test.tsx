import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "./page";
import PricingPage from "./precos/page";

test.each([
  ["home", Home],
  ["pricing", PricingPage],
] as const)("%s keeps public links in the header rather than the footer", (_, Page) => {
  const html = renderToStaticMarkup(<Page />);
  const footer = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/)![1];
  expect(footer).not.toContain("<a ");
  const nav = html.match(/<nav aria-label="Navegação do site"[^>]*>([\s\S]*?)<\/nav>/)![1];
  expect(nav).toContain('href="/fontes"');
  expect(html).not.toContain('href="/app/metodos"');
  expect(html).not.toContain('href="/avancado"');
});

test("pricing remains reachable from the main site navigation", () => {
  const html = renderToStaticMarkup(<Home />);
  const nav = html.match(/<nav aria-label="Navegação do site"[^>]*>([\s\S]*?)<\/nav>/)![1];
  expect(nav).toContain('href="/precos"');
});
