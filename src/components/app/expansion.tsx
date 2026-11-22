"use client";

import { useState } from "react";
import Link from "next/link";
import type { DashboardData } from "@/lib/analysis";
import { MIN_PUBLISHED_USERS } from "@/lib/consumption";
import { projectProfile } from "@/lib/expansion";
import { EXPANSION_PROFILES, type ExpansionProfile } from "@/lib/expansion-profiles";
import { int, pct } from "@/lib/format";
import { IBGE_YEARS } from "@/world/geography";
import { PRODUCTS, productById, type ProductId, type Tier } from "@/world/products";
import { ANALYSIS_PERIOD_LABEL } from "@/world/period";
import { searchCities } from "./city-picker";
import { Panel, Segmented, Select } from "./ui";

export function Expansion({ data }: { data: DashboardData }) {
  const [productId, setProductId] = useState<ProductId>("cafe");
  const [tier, setTier] = useState<Tier>("premium");
  const [profile, setProfile] = useState<ExpansionProfile>("zone");
  const [targetCode, setTargetCode] = useState("");
  const [order, setOrder] = useState<"listed" | "rate">("listed");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(10);
  const source = data.expansionSource;
  const product = productById(productId);
  const brand = tier === "premium" ? product.premium : tier === "popular" ? product.value : "Outras marcas";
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
        <h1 className="text-[26px] font-medium tracking-[-0.03em]">Onde expandir</h1>
        <p className="mt-2 max-w-[760px] text-[14px] leading-relaxed text-slate">
          Reunimos o comportamento de todas as cidades atendidas para sugerir destinos que merecem uma pesquisa local.
        </p>
        <p className="mt-3 text-[13px] font-medium text-brand">
          Atuação atual: {data.company.regionLabels.join(", ")}
        </p>
      </header>

      <p role="note" className="rounded-lg border border-orange-200 bg-orange-50 p-4 text-[13px] leading-relaxed text-orange-900">
        Triagem exploratória com dados simulados. O ranking ajuda a escolher onde pesquisar; não comprova demanda nem garante vendas.
      </p>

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
              { value: "outra", label: "Outras marcas" },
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
        <p className="mt-2 text-[12px] leading-relaxed text-muted">
          Somamos domicílios e ocorrências, inclusive nas cidades com pouca procura, sem fazer média simples das taxas.
          Essa base não representa automaticamente todos os moradores.
        </p>
        <p role="note" className="mt-3 text-[13px] leading-relaxed text-slate">
          {profile === "zone"
            ? `Destino: domicílios urbanos e rurais do Censo ${IBGE_YEARS.census}. Comportamento do app simulado.`
            : "Perfil do destino simulado, não observado no Censo. Usamos a composição conjunta da população sintética, incluindo não usuários, ajustada aos totais censitários por zona. Não usamos as listas do destino."}
        </p>
        <details className="mt-4 text-[12px] text-slate">
          <summary className="w-fit cursor-pointer font-medium">Cobertura dos grupos da referência</summary>
          <p className="my-3">Taxas publicadas apenas com pelo menos {MIN_PUBLISHED_USERS} domicílios por grupo. Sem cobertura em um grupo povoado do destino, a cidade não recebe projeção.</p>
          <p className="mb-3">Idade e escolaridade descrevem o cadastro sintético, não todos os moradores. Renda usa as faixas do gerador; tamanho da família usa 1–2, 3–4 e 5 ou mais pessoas. Perfis mais detalhados não garantem maior precisão.</p>
          <ul className="space-y-1">{Object.entries(groups).map(([key, group]) => (
            <li key={key}>{key}: {int(group.users)} domicílios · {group.products[productId][tier] === null ? "Taxa não publicada" : pct(group.products[productId][tier]!)}</li>
          ))}</ul>
        </details>
      </Panel>

      <Panel title="2. Cidades sugeridas para expansão" caption="Somente cidades onde a Serra Azul ainda não atua. Projeções condicionadas ao comportamento da referência.">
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
        <p className="mb-3 text-[12px] text-muted">
          {order === "listed" ? "Prioriza o número estimado de famílias, favorecendo mercados maiores." : "Prioriza a parcela estimada de famílias, independentemente do tamanho da cidade."}
        </p>
        <div className="overflow-x-auto">
          <table className="tabular w-full min-w-[500px] text-right text-[13px]">
            <thead className="border-b border-line text-[12px] text-muted">
              <tr>
                <th scope="col" className="py-3 pr-4 text-left font-medium">Posição</th>
                <th scope="col" className="py-3 text-left font-medium">Cidade</th>
                <th scope="col" className="px-3 py-3 font-medium">Famílias estimadas</th>
                <th scope="col" className="py-3 pl-3 font-medium">Proporção estimada</th>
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

      {target && <section className="space-y-4" aria-label="Pesquisa na cidade selecionada">
        <h2 className="text-[18px] font-medium">3. Investigue a cidade escolhida</h2>
        <Panel title={`${brand} em ${target.name}`} caption={`Referência consolidada · ${EXPANSION_PROFILES[profile]}${profile === "zone" ? "" : " · Perfil simulado"}`}>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="tabular text-[32px] font-medium">≈ {int(target.projection.listed)} famílias</p>
              <p className="mt-2 text-[14px] text-slate">
                {pct(target.projection.rate)} dos domicílios listariam a marca se tivessem o comportamento da referência.
              </p>
            </div>
            <p className="text-[13px] leading-relaxed text-muted">
              Base: {int(target.projection.households)} domicílios no Censo {IBGE_YEARS.census}.
              A ausência da marca no destino não significa falta de interesse.
              Precisamos pesquisar os moradores antes de concluir sobre a expansão.
            </p>
          </div>
          <details key={`${target.code}:${productId}:${tier}:${profile}`} className="mt-6 border-t border-line pt-5">
            <summary className="w-fit cursor-pointer rounded-md bg-ink px-4 py-3 text-[14px] font-medium text-white focus-visible:outline-2 focus-visible:outline-brand">
              Planejar pesquisa nesta cidade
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
                  <dd>Domicílios urbanos e rurais, incluindo não usuários do Cestinha. O cadastro do app, sozinho, não representa a cidade.</dd>
                </div>
                <div>
                  <dt className="font-medium text-ink">Como selecionar</dt>
                  <dd>Amostragem aleatória estratificada por zona urbana e rural, com alocação proporcional e sorteio dentro de cada grupo.</dd>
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
        </Panel>
      </section>}

      <details className="rounded-xl border border-line bg-white p-5 text-[13px] text-slate">
        <summary className="w-fit cursor-pointer font-medium text-ink">Por que usamos os dados do Cestinha?</summary>
        <p className="mt-3 max-w-[760px] leading-relaxed">
          O app registra a presença da marca nas listas onde ela já é oferecida. Combinamos essas taxas com os domicílios
          de outras cidades para sugerir onde investigar. Isso supõe hábitos semelhantes dentro de cada grupo escolhido.
          Renda, idade, escolaridade e tamanho da família no destino são simulados; preços, concorrência e distribuição não são controlados.
          A pesquisa local proposta busca evidência sobre
          o interesse no destino; o ranking não substitui essa pesquisa.
        </p>
        <Link href="/app/metodos" className="mt-3 inline-block font-medium text-brand">Como funciona ›</Link>
      </details>
    </div>
  );
}
