import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { AppShell } from "./shell";

const route = vi.hoisted(() => ({ pathname: "/app/mapa" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));

test("results leads the main menu while the playground and sources stay in the lower submenu", () => {
  const html = renderToStaticMarkup(<AppShell><span /></AppShell>);
  const map = html.indexOf('href="/app/mapa"');
  const results = html.indexOf('href="/app/resultados"');
  const expansion = html.indexOf('href="/app/expansao"');
  expect(results).toBeGreaterThan(-1);
  expect(map).toBeGreaterThan(results);
  expect(expansion).toBeGreaterThan(map);
  expect(html).toContain(">Mapa</a>");
  expect(html).toContain('href="/app/expansao"');
  expect(html).toContain('href="/estudo-cestinha"');
  expect(html).toContain(">Expansão</a>");
  const main = html.match(/<nav aria-label="Menu principal"[^>]*>([\s\S]*?)<\/nav>/)![1];
  const support = html.match(/<nav aria-label="Documentação e estudos"[^>]*>([\s\S]*?)<\/nav>/)![1];
  expect(main).not.toContain('href="/app/metodos"');
  expect(main).not.toContain('href="/avancado"');
  expect(support).not.toContain('href="/app/metodos"');
  expect(support).not.toContain('href="/avancado"');
  expect(support).toContain('href="/fontes"');
  expect(support).toContain("<details>");
  expect(support).toContain("Estudos e fontes");
  expect(support).toContain("Playground de amostragem");
});

test("the supporting submenu opens on a study page so its active link remains visible", () => {
  route.pathname = "/estudo-cestinha";
  try {
    const html = renderToStaticMarkup(<AppShell><span /></AppShell>);
    expect(html).toContain('<details open="">');
    expect(html).toMatch(/<a(?=[^>]*href="\/estudo-cestinha")(?=[^>]*aria-current="page")[^>]*>/);
  } finally {
    route.pathname = "/app/mapa";
  }
});
