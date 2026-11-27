/**
 * Contrato do gerador da base sintética.
 *
 * Um ConsumerBehavior é um tipo de consumidor (ex.: família grande da zona rural).
 * O gerador sorteia, para cada consumidor, um município, a zona (urbana ou
 * rural) e um comportamento com probabilidade proporcional ao `peso` de cada
 * comportamento naquele contexto. Depois chama as funções do comportamento,
 * na ordem em que aparecem abaixo, para sortear os atributos.
 */
import type { Municipality } from "@/world/geography";
import type { IncomeBand } from "@/world/population";
import type { StoreType } from "@/world/stores";

export type Zone = "urbana" | "rural";
export type EducationLevel = "fundamental" | "medio" | "superior";
export type ShoppingFrequency = "semanal" | "quinzenal" | "mensal";
export type AgeBand = "18-24" | "25-34" | "35-44" | "45-59" | "60+";

/** Onde o consumidor mora. Já está sorteado quando o comportamento é escolhido. */
export type GenerationContext = {
  municipio: Municipality;
  zona: Zone;
  /** PIB per capita do município em desvios padrão da média do RS (log). */
  rendaDaCidade: number;
  /** Peso da agropecuária na economia do município, 0 a 1 (PIB dos Municípios, IBGE). */
  agro: number;
  /** Nível de preço regional (1 = média nacional). */
  precoRegional: number;
};

/** Sorteios prontos, todos usando a mesma semente do gerador. */
export type RandomDraws = {
  /** Uniforme em [0, 1). */
  uniforme(): number;
  /** Verdadeiro com probabilidade p. */
  chance(p: number): boolean;
  normal(media: number, desvio: number): number;
  /** Valores positivos com cauda à direita, como renda e gasto. */
  logNormal(mediana: number, dispersao: number): number;
  /** Contagens, como número de moradores. */
  poisson(media: number): number;
  /** Escolhe uma chave com probabilidade proporcional ao valor. */
  categorica<T extends string>(pesos: Record<T, number>): T;
  /** Limita x ao intervalo [min, max]. */
  entre(min: number, max: number, x: number): number;
};

/** Atributos já sorteados, na ordem do comportamento. */
export type HouseholdAttributes = {
  moradores: number;
  /** Renda domiciliar mensal, R$. */
  salario: number;
  escolaridade: EducationLevel;
  idade: AgeBand;
  frequencia: ShoppingFrequency;
};

export type ConsumerBehavior = {
  id: string;
  nome: string;
  descricao: string;
  /** Chance relativa de um consumidor neste contexto ter este comportamento. */
  peso(ctx: GenerationContext): number;
  moradores(r: RandomDraws, ctx: GenerationContext): number;
  salario(r: RandomDraws, ctx: GenerationContext, p: Pick<HouseholdAttributes, "moradores">): number;
  escolaridade(r: RandomDraws, ctx: GenerationContext, p: Pick<HouseholdAttributes, "moradores" | "salario">): EducationLevel;
  idade(r: RandomDraws, ctx: GenerationContext): AgeBand;
  frequencia(r: RandomDraws, ctx: GenerationContext, p: Omit<HouseholdAttributes, "frequencia">): ShoppingFrequency;
  /** Valor planejado por lista de compras, R$. */
  tamanhoDaCompra(r: RandomDraws, ctx: GenerationContext, p: HouseholdAttributes): number;
  /** Peso de cada tipo de mercado como destino de uma lista. A loja é a mais próxima daquele tipo. */
  tiposDeLoja(ctx: GenerationContext, p: HouseholdAttributes): Record<StoreType, number>;
  /** Desvio no log-odds de listar a marca premium e a marca popular. */
  afinidadePremium: number;
  afinidadePopular: number;
  /**
   * Desvio no log-odds de usar o app Cestinha. É o que torna a base do app
   * diferente do RS: uma parte vem de onde a pessoa mora (corrigível com o
   * IBGE), e esta parte vem do jeito de ser, que o Censo não mede.
   */
  afinidadeComApp: number;
};

/**
 * Um domicílio do RS. Para quem usa o app, é a ficha de cadastro. `comportamento`
 * não aparece para o cliente: só existe porque a base é sintética e serve para
 * conferir o que a amostra estima.
 */
export type HouseholdRegistration = {
  id: number;
  /** Se o domicílio usa o app. Quem não usa só existe para medir o RS inteiro; o app nunca vê esses dados. */
  usaOApp: boolean;
  /** Índice em MUNICIPALITIES. */
  municipio: number;
  zona: Zone;
  comportamento: string;
  moradores: number;
  salario: number;
  /** Faixa declarada no cadastro, pelos quantis da renda na base (40% baixa, 35% média, 25% alta). */
  faixaDeRenda: IncomeBand;
  escolaridade: EducationLevel;
  idade: AgeBand;
  lon: number;
  lat: number;
};

/**
 * Listas recebidas pelo app no período, uma linha por lista. Fica em colunas
 * (typed arrays) para caber na memória do navegador.
 */
export type ShoppingListTable = {
  quantidade: number;
  consumidor: Int32Array;
  /** Dia do período, contado a partir de zero. */
  dia: Uint32Array;
  /** Valor planejado da lista, R$. */
  valor: Float32Array;
  /**
   * Uma entrada por lista e categoria (lista × PRODUCTS.length):
   * 0 = categoria fora da lista, 1 = linha premium, 2 = linha clássica, 3 = outra marca.
   */
  item: Uint8Array;
  /** Unidades da categoria naquela lista (mesmo índice de `item`). */
  unidades: Uint8Array;
  /** Mercado onde a lista vai ser comprada: índice em STORES (lojas reais do OpenStreetMap). */
  loja: Int16Array;
};
