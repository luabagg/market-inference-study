import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { AppShell } from "./shell";

vi.mock("next/navigation", () => ({ usePathname: () => "/app/mapa" }));

test("results leads the main menu while methodology and technical details stay in the lower submenu", () => {
  const html = renderToStaticMarkup(<AppShell><span /></AppShell>);
  const map = html.indexOf('href="/app/mapa"');
  const results = html.indexOf('href="/app/resultados"');
  const expansion = html.indexOf('href="/app/expansao"');
  expect(results).toBeGreaterThan(-1);
  expect(map).toBeGreaterThan(results);
  expect(expansion).toBeGreaterThan(map);
  expect(html.indexOf('href="/app/metodos"')).toBeGreaterThan(expansion);
  expect(html).toContain("Onde seus clientes estão");
  expect(html).toContain('href="/app/expansao"');
  expect(html).toContain('href="/estudo-cestinha"');
  expect(html).toContain("Onde expandir");
  const main = html.match(/<nav aria-label="Menu principal"[^>]*>([\s\S]*?)<\/nav>/)![1];
  const support = html.match(/<nav aria-label="Documentação e estudos"[^>]*>([\s\S]*?)<\/nav>/)![1];
  expect(main).not.toContain('href="/app/metodos"');
  expect(main).not.toContain('href="/avancado"');
  expect(support).toContain('href="/app/metodos"');
  expect(support).toContain('href="/avancado"');
  expect(support).toContain("Cálculos, hipóteses e limites");
});
