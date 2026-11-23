"use client";

import { useState } from "react";
import { type Basemap, type SampledPoint, STRATUM_COLORS } from "@/components/app/brazil-canvas";
import { MunicipalMap } from "@/components/app/municipal-map";
import { brlExact, int, num } from "@/lib/format";
import type { PreparedSimulation, SimulationResult } from "@/sampling/simulation";
import { MUNICIPALITIES } from "@/world/geography";
import type { Consumer } from "@/world/population";

export function SampleMap({ units, prepared, result }: {
  units: Consumer[];
  prepared: PreparedSimulation;
  result: SimulationResult;
}) {
  const [basemap, setBasemap] = useState<Basemap>("nenhum");
  const [hoveredSample, setHoveredSample] = useState<{
    sample: SimulationResult["sample"];
    hover: { point: SampledPoint; x: number; y: number };
  } | null>(null);
  const hover = hoveredSample?.sample === result.sample ? hoveredSample.hover : null;
  const hovered = hover ? units[hover.point.unit] : null;
  const v = prepared.variable;

  return (
    <section aria-label="Mapa da amostra" className="space-y-3">
      <div className="space-y-3">
        <h2 className="text-[15px] font-medium">Onde estão os domicílios sorteados?</h2>
        <p className="text-[13px] text-slate">
          Cinza: domicílios do app. Coloridos: os {int(result.sample.length)} sorteados.
          Pontos maiores representam mais domicílios na estimativa.
        </p>
        {result.strata && <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-slate">
          {prepared.strata.slice(0, 8).map((s, h) => (
            <span key={s.key} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: STRATUM_COLORS[h % STRATUM_COLORS.length] }} />
              {s.label}
            </span>
          ))}
          {prepared.strata.length > 8 && <span>+{prepared.strata.length - 8} grupos; as cores se repetem.</span>}
        </div>}
      </div>
      <MunicipalMap units={units} sample={result.sample} basemap={basemap} onBasemapChange={setBasemap}
        heightClassName="h-[360px] sm:h-[480px]" sampleColor={result.strata ? undefined : "#2f6fde"}
        onHover={(hover) => setHoveredSample(hover ? { sample: result.sample, hover } : null)}>
        {hover && hovered && <div
          className="pointer-events-none absolute z-10 w-[220px] rounded-lg border border-line bg-white p-3 text-[12px] shadow-lg"
          style={{ left: Math.max(4, hover.x - 220), top: Math.max(4, hover.y - 120) }}
        >
          <p className="font-medium">{MUNICIPALITIES[hovered.municipality].name}</p>
          <p className="mt-1 text-slate">{v.label}</p>
          <p className="font-medium">{v.kind === "proportion" ? (v.value(hovered) ? "Sim (1)" : "Não (0)") : brlExact(v.value(hovered))}</p>
          <p className="mt-1 text-muted">Representa {num(hover.point.weight, 1)} domicílios.</p>
        </div>}
      </MunicipalMap>
    </section>
  );
}
