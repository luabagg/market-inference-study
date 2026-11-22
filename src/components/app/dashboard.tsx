"use client";

import Link from "next/link";
import { useState } from "react";
import { ORGANIZATION, PRODUCTS, type ProductId, productById } from "@/world/products";
import { ANALYSIS_PERIOD, ANALYSIS_PERIOD_LABEL } from "@/world/period";
import type { DashboardData } from "@/lib/analysis";
import { getCityResults, topCities } from "@/lib/city-results";
import { int, pct } from "@/lib/format";
import { Panel } from "./ui";
import { CityPicker } from "./city-picker";

const PREMIUM_COLOR = "var(--color-brand)";
const VALUE_COLOR = "var(--color-s3)";
const OTHER_COLOR = "#9fb0c2";

/** Displays observed brand-listing rates in the company's current markets. */
export function Dashboard({ data }: { data: DashboardData }) {
  const [productId, setProductId] = useState<ProductId>("cafe");
  const [cityCodes, setCityCodes] = useState<string[]>([]);
  const servedCities = data.cities.filter((city) => city.companyActive);
  const cities = cityCodes.length ? servedCities.filter((city) => cityCodes.includes(String(city.code))) : servedCities;
  const selected = cityCodes.length ? getCityResults(cities, productId) : null;
  const city = cityCodes.length === 1 ? cities[0] : null;
  const product = productById(productId);
  const overall = selected ? selected.overall : data.products[productId];
  const profile = selected ? selected.profile : data.customerProfiles[productId];
  const rankedCities = topCities(cities, productId);

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[13px] text-muted">{ORGANIZATION.name}</p>
        <h1 className="text-[26px] font-medium tracking-[-0.03em]">Resultados do Cestinha</h1>
        <p className="mt-1 max-w-[720px] text-[14px] leading-relaxed text-slate">
          {int(data.users)} domicílios do Cestinha nas cidades atendidas pela Serra Azul. Atuação atual: {data.company.regionLabels.join(", ")}.{" "}
          <Link href="/app/metodos" className="font-medium text-brand hover:text-brand-strong">
            Como calculamos ›
          </Link>
        </p>
        <p className="mt-3 text-[13px] font-medium text-ink">
          Período analisado: {ANALYSIS_PERIOD_LABEL} · {ANALYSIS_PERIOD.dias} dias
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        {PRODUCTS.map((p) => (
          <button
            key={p.id}
            onClick={() => setProductId(p.id)}
            aria-pressed={p.id === productId}
            className={`rounded-full border px-3 py-1 text-[13px] font-medium transition ${p.id === productId ? "border-ink bg-ink text-white" : "border-line bg-white text-slate hover:border-ink/30"}`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <section aria-label="Área dos resultados" className="rounded-xl border border-line bg-white p-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-[13px] font-medium text-ink">Onde você quer analisar?</h2>
            <p className="mt-1 text-[12px] text-muted">Selecione as cidades atendidas que você quer analisar.</p>
          </div>
          <CityPicker cities={servedCities} multiple value={cityCodes} onChange={setCityCodes} allLabel="Todas as cidades atendidas" />
          {cityCodes.length > 0 && <button type="button" onClick={() => setCityCodes([])} className="text-[13px] font-medium text-brand hover:text-brand-strong">Limpar filtro</button>}
        </div>
        {cityCodes.length > 0 && <div className="mt-3 flex flex-wrap gap-2">
          {cities.map((city) => <button key={city.code} type="button" onClick={() => setCityCodes(cityCodes.filter((code) => code !== String(city.code)))}
            aria-label={`Remover ${city.name}`} className="rounded-full border border-line px-3 py-1 text-[12px] text-slate hover:border-ink/30">
            {city.name} <span aria-hidden>×</span>
          </button>)}
        </div>}
        <p className="mt-3 border-t border-hairline pt-3 text-[12px] text-muted" aria-live="polite">
          {city?.name ?? (selected ? `${cities.length} cidades selecionadas` : "Área de atuação da Serra Azul")} · {int(selected?.users ?? data.users)} domicílios na base do app
        </p>
      </section>

      {selected && overall.premium === null && (
        <p className="rounded-lg border border-line bg-white p-4 text-[13px] text-slate" role="status">
          A seleção inclui recortes não publicados. Não combinamos percentuais quando falta o resultado de uma cidade
          com usuários. Selecione outras cidades atendidas.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Kpi title={`Listaram ${product.premium}`} figure={overall.premium} color={PREMIUM_COLOR} />
        <Kpi title={`Listaram ${product.value}`} figure={overall.popular} color={VALUE_COLOR} />
        <Kpi title="Listaram outras marcas" figure={overall.outra} color={OTHER_COLOR} />
      </div>
      <div role="note" className="flex items-start gap-3 rounded-lg border border-orange-200 bg-orange-50 p-4 text-[13px] leading-relaxed text-orange-900">
        <svg aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m12 3 10 18H2L12 3Z" />
          <path d="M12 9v4m0 4h.01" />
        </svg>
        <p>
          Um usuário pode listar mais de uma marca no período analisado. Os percentuais não somam necessariamente 100%.
        </p>
      </div>

      <section className="space-y-4" aria-label="Dados dos seus clientes">
        <header>
          <h2 className="text-[18px] font-medium">Dados dos seus clientes</h2>
          <p className="mt-1 text-[13px] text-muted">
            Perfil dos {int(profile.users)} responsáveis pelo cadastro que listaram {product.premium} ou {product.value}.
          </p>
        </header>
        <div className="grid gap-4 lg:grid-cols-3">
          <ProfileCard title="Faixa etária" rows={profile.age} />
          <ProfileCard title="Escolaridade" rows={profile.education} />
          <ProfileCard title="Onde moram" rows={profile.zone} />
        </div>
      </section>

      <Panel title={`Top 5 cidades em ${product.name.toLowerCase()}`} caption="Ordenadas pelo número de famílias que listaram produtos da categoria no período analisado.">
        <ol className="list-decimal divide-y divide-line pl-6">
          {rankedCities.map((city) => (
            <li key={city.code} className="py-4 pl-2 marker:text-[14px] marker:font-medium marker:text-muted">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button type="button" onClick={() => setCityCodes([String(city.code)])} className="text-[15px] font-medium text-brand hover:underline">{city.name}</button>
                <span className="tabular text-[14px] text-slate">{int(city.categoryUsers[productId]!)} famílias</span>
              </div>
            </li>
          ))}
        </ol>
        {rankedCities.length === 0 && <p role="status" className="text-[13px] text-muted">Nenhuma cidade com dados publicados para esta seleção.</p>}
      </Panel>
    </div>
  );
}

function ProfileCard({ title, rows }: { title: string; rows: { label: string; value: number | null }[] }) {
  return (
    <Panel title={title}>
      <dl className="space-y-4">
        {rows.map((row) => <div key={row.label}>
          <div className="mb-1.5 flex items-center justify-between gap-3 text-[13px]">
            <dt className="text-slate">{row.label}</dt>
            <dd className="tabular font-medium">{row.value === null ? "Não publicado" : pct(row.value)}</dd>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-hairline" aria-hidden>
            <div className="h-full rounded-full bg-brand" style={{ width: `${(row.value ?? 0) * 100}%` }} />
          </div>
        </div>)}
      </dl>
    </Panel>
  );
}

function Kpi({ title, figure, color }: { title: string; figure: number | null; color: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <div className="flex items-center gap-2 text-[13px] text-slate">
        <span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: color }} />
        <span className="truncate" title={title}>
          {title}
        </span>
      </div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="tabular text-[28px] font-medium tracking-[-0.03em]">{figure !== null ? pct(figure) : "—"}</span>
      </div>
      <div className="mt-1 text-[12px] text-muted">{figure !== null ? "dos domicílios do app, no período analisado" : "Recorte não publicado"}</div>
    </div>
  );
}
