"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { MapCustomer } from "@/world/generated-types";
import type { DashboardData } from "@/lib/analysis";
import { PRODUCTS, productById, type ProductId } from "@/world/products";
import { ANALYSIS_PERIOD_LABEL } from "@/world/period";
import { loadGeneratedJson } from "@/lib/load-generated";
import { int } from "@/lib/format";
import { BrazilCanvas } from "./brazil-canvas";
import { HEATMAP_COLORS } from "./heatmap";

/** Displays households that listed the company's brands in the selected category. */
export function UsersMap() {
  const [productId, setProductId] = useState<ProductId>("cafe");
  const [loaded, setLoaded] = useState<{ product: ProductId; units: MapCustomer[]; company?: DashboardData["company"]; error?: string } | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    Promise.all([
      loadGeneratedJson<MapCustomer[]>(`/data/maps/${productId}.json.gz`),
      loadGeneratedJson<DashboardData["company"]>("/data/company.json.gz"),
    ]).then(
      ([units, company]) => { if (active) setLoaded({ product: productId, units, company }); },
      () => { if (active) setLoaded({ product: productId, units: [], error: "Não foi possível carregar os dados do mapa." }); },
    );
    return () => { active = false; };
  }, [productId, retry]);
  const ready = loaded?.product === productId;
  const units = ready ? loaded.units : [];
  const product = productById(productId);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[26px] font-medium tracking-[-0.03em]">Onde seus clientes estão</h1>
        <p className="mt-1 max-w-[720px] text-[14px] leading-relaxed text-slate">
          O mapa de calor mostra a concentração de famílias que listaram {product.premium} ou {product.value} no Cestinha.
          Os pontos pretos são mercados. Clique em uma cidade para ver de perto.
        </p>
        {loaded?.company && <p className="mt-3 text-[13px] font-medium text-brand">
          Atuação atual: {loaded.company.regionLabels.join(", ")} · Cenário {loaded.company.scenario}
        </p>}
      </header>

      <div className="flex flex-wrap gap-2" aria-label="Categoria dos clientes">
        {PRODUCTS.map((item) => <button key={item.id} type="button" onClick={() => setProductId(item.id)} aria-pressed={item.id === productId}
          className={`rounded-full border px-3 py-1 text-[13px] font-medium transition ${item.id === productId ? "border-ink bg-ink text-white" : "border-line bg-white text-slate hover:border-ink/30"}`}>
          {item.name}
        </button>)}
      </div>

      <dl className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3">
        {[
          ["Famílias nesta categoria", ready && !loaded.error ? int(units.length) : "—"],
          ["Listas desses clientes", ready && !loaded.error ? int(units.reduce((sum, user) => sum + user.lists, 0)) : "—"],
          ["Período analisado", ANALYSIS_PERIOD_LABEL],
        ].map(([label, value]) => (
          <div key={label} className="bg-white px-5 py-4">
            <dt className="text-[12px] text-muted">{label}</dt>
            <dd className="tabular mt-0.5 text-[22px] font-medium tracking-tight">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="overflow-hidden rounded-xl border border-line bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 text-[12px] text-slate">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex items-center gap-2">
              <span>Concentração de clientes</span>
              <span>Menor</span>
              <span className="h-2.5 w-24 rounded-full" style={{ background: `linear-gradient(to right, ${HEATMAP_COLORS.join(", ")})` }} aria-hidden />
              <span>Maior</span>
            </div>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 bg-black" aria-hidden /> Mercados
            </span>
          </div>
        </div>
        <div className="relative h-[520px] sm:h-[680px]">
          <BrazilCanvas units={units} sample={[]} basemap="nenhum" showStores heatmap storeColor="#000000" onHover={() => {}} unitLabel="Clientes na categoria" />
          {(!ready || loaded.error) && <div role="status" className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-white/90 p-6 text-center text-[14px] text-slate">
            {ready && loaded.error ? <>
              <p>{loaded.error}</p>
              <button type="button" onClick={() => { setLoaded(null); setRetry((value) => value + 1); }} className="rounded-md border border-line px-4 py-2 font-medium text-ink">Tentar novamente</button>
            </> : "Carregando dados da categoria…"}
          </div>}
        </div>
      </section>
      <section className="flex flex-col items-start justify-between gap-5 rounded-xl border border-line bg-white p-6 sm:flex-row sm:items-center">
        <div className="max-w-[600px]">
          <h2 className="text-[18px] font-medium">Onde investigar uma expansão?</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-slate">
            Use uma cidade onde a marca já é oferecida para sugerir destinos. Depois, veja a proposta de pesquisa local.
          </p>
        </div>
        <Link href="/app/expansao" className="inline-flex shrink-0 rounded-md bg-ink px-5 py-3 text-[14px] font-medium text-white hover:bg-ink/85">
          Explorar cidades
        </Link>
      </section>
    </div>
  );
}
