"use client";

import { BASEMAP_LABELS, basemapLegend, type Basemap } from "./brazil-canvas";
import { Segmented, Toggle } from "./ui";
import { HEATMAP_COLORS } from "./heatmap";

export function MapOptions({ basemap, onBasemapChange, showStores, onShowStoresChange, heatmap = false }: {
  basemap: Basemap;
  onBasemapChange: (basemap: Basemap) => void;
  showStores: boolean;
  onShowStoresChange: (show: boolean) => void;
  heatmap?: boolean;
}) {
  const legend = basemapLegend(basemap);

  return (
    <div className="space-y-3 text-[13px] text-slate">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <Segmented label="Fundo do mapa" value={basemap} onChange={onBasemapChange}
          options={(["nenhum", "renda", "agro", "rural"] as Basemap[]).map((b) => ({ value: b, label: BASEMAP_LABELS[b] }))} />
        <Toggle checked={showStores} onChange={onShowStoresChange} label="Mercados" />
        {heatmap && <div className="ml-auto flex items-center gap-3 text-[11px]" aria-label="Concentração de clientes">
          <span>Concentração de clientes</span>
          <span className="inline-flex items-center gap-1.5">
            <span>Menor</span>
            <span className="h-2 w-16 rounded-full" style={{ background: `linear-gradient(to right, ${HEATMAP_COLORS.join(", ")})` }} aria-hidden />
            <span>Maior</span>
          </span>
        </div>}
      </div>
      {legend && <div className="space-y-2 border-t border-line pt-3" aria-label="Legenda do fundo">
        <p className="text-[12px]">{legend.title} · IBGE, cinco faixas municipais.</p>
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-[12px]">
          {legend.rows.map((row, i) => <li key={i} className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm border border-line" style={{ background: row.color }} aria-hidden />
            {row.label}
          </li>)}
        </ul>
        <p className="text-[12px] text-muted">O fundo dá contexto aos municípios; não altera os domicílios nem o sorteio.</p>
      </div>}
    </div>
  );
}
