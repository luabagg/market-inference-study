import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { getDashboardData } from "@/lib/analysis";
import { Expansion } from "./expansion";

test("expansion suggests research destinations without presenting the projection as verified demand", () => {
  const html = renderToStaticMarkup(<Expansion data={getDashboardData()} />);
  expect(html).toContain("1. Escolha o produto e o perfil");
  expect(html).toContain("Referência consolidada:");
  expect(html).toContain("Zona × renda");
  expect(html).not.toContain("Zona × idade");
  expect(html).toContain("amostra por conveniência");
  expect(html).not.toContain("Outras marcas");
  expect(html).not.toContain('value="outra"');
  expect(html).not.toContain("Cidade de referência");
  expect(html).toContain("2. Cidades para investigar");
  expect(html).toContain("3. Investigue a cidade escolhida");
  expect(html).toContain("Mais famílias");
  expect(html).toContain("Maior proporção");
  expect(html).toContain("Famílias projetadas");
  expect(html).toContain("Planejar pesquisa em ");
  expect(html).not.toContain("Previsto × observado no Cestinha");
  expect(html).toContain("Mostrar mais");
  expect(html).toContain("Atuação atual:");
  expect(html).toContain("Somente cidades onde a Serra Azul ainda não atua");
  expect(html).toContain("não previsão de vendas");
  expect(html).toContain("não comprova demanda");
  expect(html).toContain("entre usuários e não usuários");
  expect(html).toContain("aria-pressed=\"true\"");
  expect(html).not.toContain('href="/avancado"');
  expect(html).toContain(">Metodologia</summary>");
});

test("the proposed city study includes non-users and does not invent sample results", () => {
  const html = renderToStaticMarkup(<Expansion data={getDashboardData()} />);
  expect(html).toContain("incluindo não usuários do Cestinha");
  expect(html).toContain("Amostragem aleatória estratificada");
  expect(html).toContain("alocação proporcional");
  expect(html).toContain("Os totais do Censo não são uma lista de domicílios para sorteio");
  expect(html).toContain("Não houve sorteio, coleta de respostas nem validação da demanda");
});

test("the Santa Maria research plan is separate from the selected city's general guidance", () => {
  const html = renderToStaticMarkup(<Expansion data={getDashboardData()} />);
  expect(html).not.toMatch(/piloto/i);
  const [generalGuidance, research] = html.split('id="pesquisa-santa-maria"');
  expect(generalGuidance).not.toContain("383 entrevistas");
  expect(generalGuidance).not.toContain("29.710");
  expect(research).toContain("Café Reserva em Santa Maria");
  expect(research).toContain("oito regiões administrativas urbanas e a zona rural");
  expect(research).toContain("383 entrevistas completas");
  expect(research).toContain("639 domicílios a sortear");
  expect(research).toContain("±5 p.p. com 95% de confiança para a cidade inteira");
  const [plan, budget] = research.split("Ver valores");
  expect(plan).not.toContain("29.710");
  expect(budget).toContain("Valor unitário");
  expect(budget).toContain("3.000");
  expect(budget).toContain("24.640");
  expect(budget).toContain("2.070");
  expect(budget).toContain("29.710");
});
