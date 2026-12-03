import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import PricingPage from "./page";

test("pricing publishes a hypothetical pilot budget without inventing a monthly fee", () => {
  const html = renderToStaticMarkup(<PricingPage />);
  expect(html).toContain("Assinatura mensal");
  expect(html).toContain("Cobrança por projeto");
  expect(html.match(/Valor a definir/g)).toHaveLength(1);
  expect(html).toContain("29.710");
  expect(html).toContain("Orçamento hipotético do piloto de Café Reserva em Santa Maria");
  expect(html).toContain("protótipo acadêmico com dados simulados");
  expect(html).toContain("não realiza contratação ou pagamento");
  expect(html).not.toContain("<form");
});

test("offer actions open the existing demos and distinguish company analyses from individual records", () => {
  const html = renderToStaticMarkup(<PricingPage />);
  expect(html).toContain('href="/app/resultados"');
  expect(html).toContain('href="/app/expansao#piloto-santa-maria"');
  expect(html).toContain("Cestinha gratuito para famílias");
  expect(html).toContain("não inclui acesso a cadastros ou listas individuais");
  expect(html).toContain("a disposição a pagar ainda precisam ser testadas");
  expect(html).toContain("O MVP entrega a triagem");
  expect(html).toContain("incluindo não usuários do app");
});
