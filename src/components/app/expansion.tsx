"use client";

import { useState } from "react";
import type { DashboardData } from "@/lib/analysis";
import { MIN_PUBLISHED_USERS } from "@/lib/consumption";
import { projectProfile } from "@/lib/expansion";
import { EXPANSION_PROFILES, type ExpansionProfile } from "@/lib/expansion-profiles";
import { brl, int, pct } from "@/lib/format";
import { IBGE_YEARS } from "@/world/geography";
import { PRODUCTS, productById, type ProductId, type Tier } from "@/world/products";
import { ANALYSIS_PERIOD_LABEL } from "@/world/period";
import { searchCities } from "./city-picker";
import { Panel, Segmented, Select } from "./ui";

const SANTA_MARIA_RESEARCH_COSTS = [
  { item: "Planejamento, questionário, treinamento, análise e relatório", quantity: 1, unitPrice: 3_000 },
  { item: "Visitas nas oito regiões urbanas", quantity: 616, unitPrice: 40 },
  { item: "Visitas na zona rural", quantity: 23, unitPrice: 90 },
];

export function Expansion({ data }: { data: DashboardData }) {
  const [productId, setProductId] = useState<ProductId>("cafe");
  const [tier, setTier] = useState<Exclude<Tier, "outra">>("premium");
  const [profile, setProfile] = useState<ExpansionProfile>("zone");
  const [targetCode, setTargetCode] = useState("");
  const [order, setOrder] = useState<"listed" | "rate">("listed");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(10);
  const source = data.expansionSource;
  const product = productById(productId);
  const brand = tier === "premium" ? product.premium : product.value;
  const groups = source.profiles[profile];
  const rates = Object.fromEntries(Object.entries(groups).map(([key, group]) => [key, group.products[productId][tier]]));
  const newMarkets = data.cities.filter((city) => !city.companyActive);
  const ranking = newMarkets.flatMap((city) => {
    const projection = projectProfile(rates, city.expansionProfiles[profile]);
    return projection ? [{ ...city, projection }] : [];
  }).sort((a, b) => b.projection[order] - a.projection[order]
    || b.projection.listed - a.projection.listed || a.name.localeCompare(b.name, "pt-BR"));
  const filtered = searchCities(ranking, query);
  const target = ranking.find((city) => String(city.code) === targetCode) ?? ranking[0];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[26px] font-medium tracking-[-0.03em]">Expansão</h1>
        <p className="mt-2 max-w-[760px] text-[14px] leading-relaxed text-slate">
          Compare destinos e escolha onde realizar uma pesquisa local.
        </p>
        <p className="mt-3 text-[13px] font-medium text-brand">
          Atuação atual: {data.company.regionLabels.join(", ")}
        </p>
      </header>

      <Panel title="1. Escolha o produto e o perfil" caption={ANALYSIS_PERIOD_LABEL}>
        <div className="grid gap-5 xl:grid-cols-3 [&_details]:w-full [&_select]:h-12 [&_summary]:h-12">
          <label className="flex flex-col gap-2 text-[13px] font-medium">
            <span>Categoria</span>
            <Select value={productId} onChange={setProductId} options={PRODUCTS.map((item) => ({ value: item.id, label: item.name }))} />
          </label>
          <label className="flex flex-col gap-2 text-[13px] font-medium">
            <span>Produto ou marca</span>
            <Select value={tier} onChange={setTier} options={[
              { value: "premium", label: product.premium },
              { value: "popular", label: product.value },
            ]} />
          </label>
          <label className="flex flex-col gap-2 text-[13px] font-medium">
            <span>Grupos de comparação</span>
            <Select value={profile} onChange={(value) => { setProfile(value); setTargetCode(""); setLimit(10); }}
              options={Object.entries(EXPANSION_PROFILES).map(([value, label]) => ({
                value: value as ExpansionProfile, label: value === "zone" ? label : `${label} (perfil simulado)`,
              }))} />
          </label>
        </div>
        <p className="mt-4 text-[13px] font-medium text-brand">
          Referência consolidada: {int(source.cities)} cidades atendidas · {int(data.users)} domicílios do Cestinha.
        </p>
        <details className="mt-4 text-[12px] text-slate">
          <summary className="w-fit cursor-pointer font-medium">Metodologia</summary>
          <p className="mt-3 leading-relaxed">
            A base do Cestinha é uma amostra por conveniência: entra quem baixou e usa o app, sem sorteio.
            Por isso as taxas descrevem os usuários, não os moradores, e não têm margem de erro.
          </p>
          <p className="mt-3 leading-relaxed">
            Somamos domicílios e ocorrências, inclusive nas cidades com pouca procura, sem fazer média simples das taxas.
          </p>
          <p role="note" className="mt-3 text-[13px] leading-relaxed text-slate">
            {profile === "zone"
              ? `Destino: domicílios urbanos e rurais do Censo ${IBGE_YEARS.census}. Comportamento do app simulado.`
              : "Perfil do destino simulado, não observado no Censo. Usamos a composição conjunta da população sintética, incluindo não usuários, ajustada aos totais censitários por zona. Não usamos as listas do destino."}
          </p>
          <p className="mt-3 leading-relaxed">
            Aplicamos as taxas da referência aos grupos do destino, supondo comportamento semelhante entre cidades
            e entre usuários e não usuários. Preços, concorrência e distribuição não são controlados.
          </p>
          <p className="my-3">Taxas publicadas apenas com pelo menos {MIN_PUBLISHED_USERS} domicílios por grupo. Sem cobertura em um grupo povoado do destino, a cidade não recebe projeção.</p>
          <p className="mb-3">Renda usa as faixas do gerador. Separar por renda não garante maior precisão.</p>
          <ul className="space-y-1">{Object.entries(groups).map(([key, group]) => (
            <li key={key}>{key}: {int(group.users)} domicílios · {group.products[productId][tier] === null ? "Taxa não publicada" : pct(group.products[productId][tier]!)}</li>
          ))}</ul>
        </details>
      </Panel>

      <Panel title="2. Cidades para investigar" caption="Somente cidades onde a Serra Azul ainda não atua.">
        <p role="note" className="mb-4 text-[13px] text-slate">
          Cenário exploratório, não previsão de vendas. O ranking não comprova demanda.
        </p>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <label className="block w-full text-[13px] text-slate sm:w-64">
            Buscar no ranking
            <input type="search" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(10); }}
              placeholder="Nome da cidade…" className="mt-1 h-10 w-full rounded-md border border-line px-3 outline-none focus:border-brand" />
          </label>
          <Segmented label="Ordenar oportunidades por" value={order} onChange={setOrder} options={[
            { value: "listed", label: "Mais famílias" }, { value: "rate", label: "Maior proporção" },
          ]} />
        </div>
        <div className="overflow-x-auto">
          <table className="tabular w-full min-w-[500px] text-right text-[13px]">
            <thead className="border-b border-line text-[12px] text-muted">
              <tr>
                <th scope="col" className="py-3 pr-4 text-left font-medium">Posição</th>
                <th scope="col" className="py-3 text-left font-medium">Cidade</th>
                <th scope="col" className="px-3 py-3 font-medium">Famílias projetadas</th>
                <th scope="col" className="py-3 pl-3 font-medium">Proporção projetada</th>
              </tr>
            </thead>
            <tbody>{filtered.slice(0, limit).map((city) => (
              <tr key={city.code} className={`border-b border-hairline ${city.code === target?.code ? "bg-brand-soft/60" : ""}`}>
                <td className="py-3 pr-4 text-left text-muted">{ranking.findIndex((ranked) => ranked.code === city.code) + 1}</td>
                <th scope="row" className="py-3 text-left font-medium">
                  <button type="button" onClick={() => setTargetCode(String(city.code))} aria-pressed={city.code === target?.code}
                    className="text-brand hover:underline">{city.name} <span aria-hidden>›</span></button>
                </th>
                <td className="px-3 py-3">≈ {int(city.projection.listed)}</td>
                <td className="py-3 pl-3">{pct(city.projection.rate)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        {filtered.length === 0 && <p role="status" className="py-5 text-[13px] text-slate">
          {ranking.length ? "Nenhuma cidade encontrada." : "Sem cobertura suficiente nos grupos deste perfil. Tente um perfil menos detalhado."}
        </p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[12px] text-muted">
          <p role="status">{Math.min(limit, filtered.length)} de {int(filtered.length)} cidades · Clique em uma cidade para ver a proposta de pesquisa.</p>
          {limit < filtered.length && <button type="button" onClick={() => setLimit(limit + 10)} className="rounded-md border border-line px-4 py-2 font-medium text-ink hover:bg-canvas">Mostrar mais</button>}
        </div>
        {ranking.length < newMarkets.length && <p className="mt-3 text-[12px] text-muted">
          {newMarkets.length - ranking.length} cidades sem cobertura suficiente para a projeção não entram no ranking.
        </p>}
      </Panel>

      <section className="space-y-4" aria-label="Pesquisa de expansão">
        <h2 className="text-[18px] font-medium">3. Investigue a cidade escolhida</h2>
        {target && <Panel title={`${brand} em ${target.name}`} caption="Roteiro geral para o destino selecionado">
          <p className="text-[13px] text-slate">
            Pesquisar o interesse na marca entre os domicílios urbanos e rurais, com amostragem aleatória estratificada.
          </p>
          <details key={`${target.code}:${productId}:${tier}:${profile}`} className="mt-6 border-t border-line pt-5">
            <summary className="w-fit cursor-pointer rounded-md bg-ink px-4 py-3 text-[14px] font-medium text-white focus-visible:outline-2 focus-visible:outline-brand">
              Planejar pesquisa em {target.name}
            </summary>
            <div className="mt-5 space-y-4 text-[14px] leading-relaxed text-slate">
              <p className="font-medium text-brand">Proposta de pesquisa em {target.name} · Ainda não realizada</p>
              <dl className="space-y-4">
                <div>
                  <dt className="font-medium text-ink">O que investigar</dt>
                  <dd>Interesse em incluir {brand} na próxima compra, apresentando produto, preço e condições de oferta de forma padronizada.</dd>
                </div>
                <div>
                  <dt className="font-medium text-ink">Quem ouvir</dt>
                  <dd>Domicílios urbanos e rurais, incluindo não usuários do Cestinha. O cadastro do app é uma amostra por conveniência e, sozinho, não representa a cidade.</dd>
                </div>
                <div>
                  <dt className="font-medium text-ink">Como selecionar</dt>
                  <dd>Amostragem aleatória estratificada, com alocação proporcional e sorteio dentro de cada estrato. As divisões e o tamanho da amostra dependem do município, não dos grupos usados no ranking.</dd>
                </div>
                <div>
                  <dt className="font-medium text-ink">Antes da coleta</dt>
                  <dd>Definir um cadastro abrangente dos domicílios, o questionário, a precisão desejada, o tamanho da amostra e o tratamento da não resposta. Os totais do Censo não são uma lista de domicílios para sorteio.</dd>
                </div>
                <div>
                  <dt className="font-medium text-ink">Entrega proposta</dt>
                  <dd>Estimativa de interesse, margem de erro e intervalo de confiança conforme o plano amostral, com as limitações do estudo. Interesse declarado não é garantia de compra.</dd>
                </div>
              </dl>
              <p className="text-[12px] text-muted">Esta demonstração apresenta a proposta. Não houve sorteio, coleta de respostas nem validação da demanda no destino.</p>
            </div>
          </details>
        </Panel>}
        <div id="pesquisa-santa-maria" className="scroll-mt-20">
          <Panel title="Pesquisa: Café Reserva em Santa Maria" caption="Serra Azul Alimentos · Proposta ainda não realizada">
            <p className="text-[14px] leading-relaxed text-slate">
              Estimar a proporção e o total de domicílios interessados em incluir o Café Reserva na próxima compra.
              Nas entrevistas presenciais, a pessoa responsável pelas compras vê a mesma oferta: R$ 30 pelo pacote de 500 g (preço hipotético).
            </p>
            <dl className="mt-5 grid gap-5 text-[14px] leading-relaxed text-slate md:grid-cols-2">
              <div>
                <dt className="font-medium text-ink">Quem ouvir e como sortear</dt>
                <dd>106.342 domicílios particulares ocupados (Censo 2022), incluindo não usuários do Cestinha. Sorteio aleatório sem reposição no CNEFE, com alocação proporcional em nove estratos: oito regiões administrativas urbanas e a zona rural.</dd>
              </div>
              <div>
                <dt className="font-medium text-ink">Amostra e precisão planejadas</dt>
                <dd>383 entrevistas completas: 369 na área urbana e 14 na rural. Meta de ±5 p.p. com 95% de confiança para a cidade inteira. As estimativas regionais são menos precisas; a zona rural é apenas descritiva.</dd>
              </div>
              <div>
                <dt className="font-medium text-ink">Visitas previstas</dt>
                <dd>639 domicílios a sortear (616 urbanos e 23 rurais), supondo 60% de resposta.</dd>
              </div>
              <div>
                <dt className="font-medium text-ink">O que a Serra Azul receberia</dt>
                <dd>Tabelas com estimativas, erros padrão, intervalos de confiança e coeficientes de variação, mapa por região e comparação com a projeção do site. Interesse declarado não garante compra.</dd>
              </div>
            </dl>
            <details className="mt-6 border-t border-line pt-5">
              <summary className="w-fit cursor-pointer rounded-md bg-ink px-4 py-3 text-[14px] font-medium text-white focus-visible:outline-2 focus-visible:outline-brand">
                Ver valores
              </summary>
              <p className="mt-4 text-[13px] text-slate">O orçamento inclui todas as visitas previstas, mesmo quando não há resposta.</p>
              <div className="mt-3 overflow-x-auto">
                <table className="tabular w-full min-w-[440px] text-right text-[13px]">
                  <caption className="sr-only">Orçamento da pesquisa em Santa Maria</caption>
                  <thead className="border-b border-line text-muted">
                    <tr>
                      <th scope="col" className="py-2 pr-3 text-left">Item</th>
                      <th scope="col" className="px-3 py-2">Quantidade</th>
                      <th scope="col" className="px-3 py-2">Valor unitário</th>
                      <th scope="col" className="py-2 pl-3">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SANTA_MARIA_RESEARCH_COSTS.map((cost) => (
                      <tr key={cost.item} className="border-b border-hairline">
                        <th scope="row" className="py-2 pr-3 text-left font-medium">{cost.item}</th>
                        <td className="px-3 py-2">{int(cost.quantity)}</td>
                        <td className="px-3 py-2">{brl(cost.unitPrice)}</td>
                        <td className="py-2 pl-3">{brl(cost.quantity * cost.unitPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="font-medium">
                    <tr>
                      <th scope="row" colSpan={3} className="py-3 text-left">Total da pesquisa</th>
                      <td className="py-3 pl-3">{brl(SANTA_MARIA_RESEARCH_COSTS.reduce((total, cost) => total + cost.quantity * cost.unitPrice, 0))}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </details>
          </Panel>
        </div>
      </section>

    </div>
  );
}
