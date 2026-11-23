"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { BrazilCanvas, type Basemap } from "./brazil-canvas";
import { MapOptions } from "./map-options";

/** Shares the map layout and layer controls across customers, sampling and economic context. */
export function MunicipalMap({
  onBasemapChange,
  defaultShowStores = false,
  heightClassName = "h-[520px] sm:h-[680px]",
  children,
  ...canvas
}: Omit<ComponentProps<typeof BrazilCanvas>, "showStores"> & {
  onBasemapChange: (basemap: Basemap) => void;
  defaultShowStores?: boolean;
  heightClassName?: string;
  children?: ReactNode;
}) {
  const [showStores, setShowStores] = useState(defaultShowStores);

  return (
    <section className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="border-b border-line px-4 py-3">
        <MapOptions basemap={canvas.basemap} onBasemapChange={onBasemapChange}
          showStores={showStores} onShowStoresChange={setShowStores} heatmap={canvas.heatmap} />
      </div>
      <div className={`relative ${heightClassName}`}>
        <BrazilCanvas {...canvas} showStores={showStores} />
        {children}
      </div>
    </section>
  );
}
