import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { getDashboardData } from "@/lib/analysis";
import { Expansion } from "./expansion";

test("expansion suggests research destinations without presenting the projection as verified demand", () => {
  const html = renderToStaticMarkup(<Expansion data={getDashboardData()} />);
  expect(html).toContain("1. Escolha o produto e o perfil");
  expect(html).toContain("Referência consolidada:");
  expect(html).toContain("Zona × renda × idade");
  expect(html).not.toContain("Cidade de referência");
  expect(html).toContain("2. Cidades sugeridas para expansão");
  expect(html).toContain("3. Investigue a cidade escolhida");
  expect(html).toContain("Mais famílias");
  expect(html).toContain("Maior proporção");
  expect(html).toContain("Famílias estimadas");
  expect(html).toContain("Planejar pesquisa nesta cidade");
  expect(html).not.toContain("Previsto × observado no Cestinha");
  expect(html).toContain("Mostrar mais");
  expect(html).toContain("Atuação atual:");
  expect(html).toContain("Somente cidades onde a Serra Azul ainda não atua");
  expect(html).toContain("não comprova demanda nem garante vendas");
  expect(html).toContain("aria-pressed=\"true\"");
  expect(html).not.toContain('href="/avancado"');
});

test("the proposed city study includes non-users and does not invent sample results", () => {
  const html = renderToStaticMarkup(<Expansion data={getDashboardData()} />);
  expect(html).toContain("incluindo não usuários do Cestinha");
  expect(html).toContain("Amostragem aleatória estratificada");
  expect(html).toContain("alocação proporcional");
  expect(html).toContain("Os totais do Censo não são uma lista de domicílios para sorteio");
  expect(html).toContain("Não houve sorteio, coleta de respostas nem validação da demanda");
});
