import { describe, expect, test } from "vitest";
import { PRODUCTS } from "@/world/products";
import { ANALYSIS_PERIOD } from "@/world/period";
import { REGIONS } from "@/world/geography";
import { STORES } from "@/world/stores";
import { highIncomeFamily, ruralFamily, youngCapitalHousehold } from "./behaviors";
import { consolidateConsumers, observedFrequency } from "./consolidation";
import { PopulationGenerator } from "./generator";
import type { ConsumerBehavior } from "./types";

const generate = (semente: number, ...comportamentos: ConsumerBehavior[]) =>
  comportamentos
    .reduce((g, c) => g.addBehavior(c), new PopulationGenerator({ semente, tamanho: 3000, regioesAtendidas: Object.keys(REGIONS) }))
    .generate();

const base = (semente: number, ...comportamentos: ConsumerBehavior[]) => {
  const { cadastros, listas } = generate(semente, ...comportamentos);
  return consolidateConsumers(cadastros, listas);
};

const proporcao = <T>(itens: T[], teste: (item: T) => boolean) => itens.filter(teste).length / itens.length;

describe("PopulationGenerator", () => {
  test("a região de atuação muda a oferta da marca sem trocar os cadastros ou as datas das listas", () => {
    const scenario = (regioesAtendidas: string[]) => [ruralFamily, youngCapitalHousehold, highIncomeFamily].reduce(
      (generator, behavior) => generator.addBehavior(behavior),
      new PopulationGenerator({ semente: 81, tamanho: 3000, regioesAtendidas }),
    ).generate();
    const serra = scenario(["4307"]);
    const capital = scenario(["4301"]);
    expect(serra.cadastros).toEqual(capital.cadastros);
    expect(serra.listas.dia).toEqual(capital.listas.dia);
    expect(serra.listas.loja).toEqual(capital.listas.loja);
    const state = consolidateConsumers(serra.cadastros, serra.listas);
    const hasBrand = (user: (typeof state)[number]) => PRODUCTS.some((product) => user.listed[product.id].premium || user.listed[product.id].popular);
    expect(state.some((user) => user.region === "4307" && hasBrand(user))).toBe(true);
    expect(state.filter((user) => user.region !== "4307").every((user) => !hasBrand(user))).toBe(true);
    expect(consolidateConsumers(capital.cadastros, capital.listas).filter((user) => user.region !== "4301").every((user) => !hasBrand(user))).toBe(true);
  });

  test("a mesma semente gera os mesmos dados do app, e outra semente gera outros", () => {
    const a = generate(1, ruralFamily, youngCapitalHousehold);
    expect(generate(1, ruralFamily, youngCapitalHousehold)).toEqual(a);
    expect(generate(2, ruralFamily, youngCapitalHousehold).listas.valor).not.toEqual(a.listas.valor);
  });

  test("só aparecem os comportamentos registrados", () => {
    const { cadastros } = generate(3, youngCapitalHousehold, highIncomeFamily);
    expect(new Set(cadastros.map((c) => c.comportamento))).toEqual(new Set([youngCapitalHousehold.id, highIncomeFamily.id]));
  });

  test("toda pessoa tem ao menos uma lista e as listas ficam dentro do período configurado", () => {
    const { cadastros, listas } = generate(4, ruralFamily, youngCapitalHousehold);
    expect(new Set(listas.consumidor).size).toBe(cadastros.length);
    expect(Math.min(...listas.dia)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...listas.dia)).toBeLessThan(ANALYSIS_PERIOD.dias);
    expect(listas.item.length).toBe(listas.quantidade * PRODUCTS.length);
  });

  test("o peso decide quem aparece onde: família rural fica na zona rural", () => {
    const { cadastros } = generate(5, ruralFamily, youngCapitalHousehold);
    const rurais = cadastros.filter((c) => c.zona === "rural");
    expect(proporcao(rurais, (c) => c.comportamento === ruralFamily.id)).toBeGreaterThan(0.9);
  });

  test("um comportamento mensal gera poucas listas, e a consolidação o classifica como compra do mês", () => {
    const soMensal: ConsumerBehavior = { ...youngCapitalHousehold, id: "so-mensal", frequencia: () => "mensal" };
    const consumidores = base(6, soMensal);
    expect(proporcao(consumidores, (c) => c.frequency === "mensal")).toBeGreaterThan(0.9);
  });

  test("família rural faz mais compra do mês e lista mais a linha Clássico que o jovem da capital", () => {
    const consumidores = base(7, ruralFamily, youngCapitalHousehold);
    const rural = consumidores.filter((c) => c.behavior === ruralFamily.id);
    const jovem = consumidores.filter((c) => c.behavior === youngCapitalHousehold.id);
    expect(proporcao(rural, (c) => c.frequency === "mensal")).toBeGreaterThan(proporcao(jovem, (c) => c.frequency === "mensal") + 0.4);
    expect(proporcao(rural, (c) => c.listed.cafe.popular)).toBeGreaterThan(proporcao(jovem, (c) => c.listed.cafe.popular));
    expect(proporcao(jovem, (c) => c.listed.cafe.premium)).toBeGreaterThan(proporcao(rural, (c) => c.listed.cafe.premium));
  });

  test("cada lista aponta para um mercado real, e a família rural usa mais atacarejo que o jovem da capital", () => {
    const { listas } = generate(9, ruralFamily, youngCapitalHousehold);
    expect(Array.from(listas.loja).every((i) => i >= 0 && i < STORES.length)).toBe(true);
    const consumidores = base(9, ruralFamily, youngCapitalHousehold);
    const rural = consumidores.filter((c) => c.behavior === ruralFamily.id);
    const jovem = consumidores.filter((c) => c.behavior === youngCapitalHousehold.id);
    expect(proporcao(rural, (c) => c.storeTypes.atacarejo)).toBeGreaterThan(proporcao(jovem, (c) => c.storeTypes.atacarejo) + 0.2);
  });

  test("gerar sem comportamentos é um erro explícito", () => {
    expect(() => new PopulationGenerator({ semente: 1, tamanho: 10 }).generate()).toThrow(/comportamento/);
  });
});

describe("consolidateConsumers", () => {
  test("alterar a duração atualiza os dias gerados, o gasto mensal e o hábito observado", () => {
    const diasOriginais = ANALYSIS_PERIOD.dias;
    try {
      ANALYSIS_PERIOD.dias = 360;
      const { cadastros, listas } = generate(8, highIncomeFamily);
      expect(Math.max(...listas.dia)).toBeGreaterThan(255);
      expect(Math.max(...listas.dia)).toBeLessThan(360);
      const primeiro = consolidateConsumers(cadastros, listas)[0];
      const total = Array.from(listas.valor.subarray(0, primeiro.lists)).reduce((sum, value) => sum + value, 0);
      expect(primeiro.monthlySpend).toBeCloseTo(total / 12, 1);
      expect(observedFrequency(12)).toBe("mensal");
      expect(observedFrequency(24)).toBe("quinzenal");
      expect(observedFrequency(48)).toBe("semanal");
    } finally {
      ANALYSIS_PERIOD.dias = diasOriginais;
    }
  });

  test("o hábito observado vem da taxa de listas no período", () => {
    expect(observedFrequency(3)).toBe("mensal");
    expect(observedFrequency(6)).toBe("quinzenal");
    expect(observedFrequency(12)).toBe("semanal");
  });

  test("o ticket do consumidor é a média do valor das suas listas", () => {
    const { cadastros, listas } = generate(8, highIncomeFamily);
    const consumidores = consolidateConsumers(cadastros, listas);
    const primeiro = consumidores[0];
    const valores = Array.from(listas.valor.subarray(0, primeiro.lists));
    expect(primeiro.ticket).toBeCloseTo(valores.reduce((a, b) => a + b, 0) / valores.length, 1);
  });
});
