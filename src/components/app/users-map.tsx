"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { MapCustomer } from "@/world/generated-types";
import type { DashboardData } from "@/lib/analysis";
import { PRODUCTS, productById, type ProductId } from "@/world/products";
import { ANALYSIS_PERIOD_LABEL } from "@/world/period";
import { loadGeneratedJson } from "@/lib/load-generated";
import { int } from "@/lib/format";
import { type Basemap } from "./brazil-canvas";
import { MunicipalMap } from "./municipal-map";

/** Displays households that listed the company's brands in the selected category. */
export function UsersMap() {
  const [productId, setProductId] = useState<ProductId>("cafe");
  const [basemap, setBasemap] = useState<Basemap>("nenhum");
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
        <h1 className="text-[26px] font-medium tracking-[-0.03em]">Mapa</h1>
        <p className="mt-1 max-w-[720px] text-[14px] leading-relaxed text-slate">
          Famílias que listaram {product.premium} ou {product.value}. Clique em uma cidade para explorar.
        </p>
        {loaded?.company && <p className="mt-3 text-[13px] font-medium text-brand">
          Atuação atual: {loaded.company.regionLabels.join(", ")}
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

      <MunicipalMap units={units} sample={[]} basemap={basemap} onBasemapChange={setBasemap}
        defaultShowStores heatmap storeColor="#000000" onHover={() => {}} unitLabel="Clientes na categoria">
          {(!ready || loaded.error) && <div role="status" className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-white/90 p-6 text-center text-[14px] text-slate">
            {ready && loaded.error ? <>
              <p>{loaded.error}</p>
              <button type="button" onClick={() => { setLoaded(null); setRetry((value) => value + 1); }} className="rounded-md border border-line px-4 py-2 font-medium text-ink">Tentar novamente</button>
            </> : "Carregando dados da categoria…"}
          </div>}
      </MunicipalMap>
      <Link href="/app/expansao" className="inline-block text-[14px] font-medium text-brand hover:underline">
        Explorar expansão →
      </Link>
    </div>
  );
}
