import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { getPopulation } from "@/world/population-data";
import { STUDY } from "@/sampling/study-plan";
import { int } from "@/lib/format";
import { SamplingLab } from "./lab";

test("the playground starts with a household brand-listing question and explains its estimate before the map", () => {
  const units = getPopulation().filter((household) => household.usesApp);
  const html = renderToStaticMarkup(<SamplingLab units={units} />);
  expect(html).toContain("Qual é a proporção de domicílios do Cestinha que listaram Café Reserva no período analisado?");
  expect(html).toContain("Um cadastro domiciliar");
  expect(html).toContain("Não sorteamos listas");
  expect(html).toContain(`Tamanho da amostra: ${int(STUDY.sampleSize)} domicílios`);
  expect(html).toContain('value="aas" selected=""');
  expect(html).toContain("Proporção de domicílios que listaram Café Reserva");
  expect(html).toContain("p.p.");
  expect(html).toContain("Valor conhecido na base simulada");
  expect(html.indexOf("2. Entenda o resultado")).toBeLessThan(html.indexOf("Onde estão os domicílios sorteados?"));
  expect(html).not.toContain("1 a cada 20");
  expect(html).toContain("Execute as repetições");
  expect(html).not.toContain("Média das 500 estimativas");
  expect(html).toContain("<summary");
  expect(html).toContain("Pesos e Horvitz–Thompson");
});
