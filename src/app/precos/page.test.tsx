import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import PricingPage from "./page";

test("pricing shows the monthly subscription and leaves the research price open", () => {
  const html = renderToStaticMarkup(<PricingPage />);
  expect(html).toContain("Assinatura mensal");
  expect(html).toContain("Cobrança por projeto");
  expect(html.match(/Valor a definir/g)).toHaveLength(1);
  expect(html).toContain("R$ 3.000 por mês");
  expect(html).not.toContain("29.710");
  expect(html).not.toContain("Proposta comercial em validação");
  expect(html).not.toContain("<form");
});

test("offer actions open the existing demos and distinguish company analyses from individual records", () => {
  const html = renderToStaticMarkup(<PricingPage />);
  expect(html).toContain('href="/app/resultados"');
  expect(html).toContain('href="/app/expansao#pesquisa-santa-maria"');
  expect(html).not.toMatch(/piloto/i);
  expect(html).toContain("Cestinha gratuito para famílias");
  expect(html).toContain("não inclui acesso a cadastros ou listas individuais");
  expect(html).toContain("a disposição a pagar ainda precisam ser testadas");
  expect(html).toContain("incluindo não usuários do app");
});
