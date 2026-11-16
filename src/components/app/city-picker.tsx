"use client";

import { useId, useRef, useState } from "react";
import { int } from "@/lib/format";

/** Finds cities by name, ignoring case, accents and surrounding spaces. */
export const searchCities = <T extends { name: string }>(cities: T[], query: string): T[] => {
  const normalize = (text: string) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
  const search = normalize(query);
  return cities.filter((city) => normalize(city.name).includes(search));
};

type CityPickerProps = {
  cities: { code: number; name: string; users: number }[];
  label?: string;
  allowAll?: boolean;
  allLabel?: string;
} & ({
  multiple: true;
  value: string[];
  onChange: (codes: string[]) => void;
} | {
  multiple?: false;
  value: string;
  onChange: (code: string) => void;
});

export function CityPicker(props: CityPickerProps) {
  const { cities, label = "Buscar cidade", allowAll = true, allLabel = "Todas as cidades do RS" } = props;
  const [query, setQuery] = useState("");
  const details = useRef<HTMLDetailsElement>(null);
  const searchId = useId();
  const codes = props.multiple ? props.value : props.value ? [props.value] : [];
  const selected = cities.filter((city) => codes.includes(String(city.code)));
  const matches = searchCities(cities, query);
  const choose = (code: string) => {
    if (props.multiple) {
      props.onChange(code === "" ? [] : codes.includes(code) ? codes.filter((selected) => selected !== code) : [...codes, code]);
      return;
    }
    props.onChange(code);
    setQuery("");
    if (details.current) {
      details.current.open = false;
      details.current.querySelector("summary")?.focus();
    }
  };

  return (
    <details ref={details} className="relative w-full sm:w-80" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }} onKeyDown={(event) => {
      if (event.key === "Escape" && details.current) {
        details.current.open = false;
        details.current.querySelector("summary")?.focus();
      }
    }}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-lg border border-line bg-white px-4 py-3 text-[14px] font-medium focus-visible:outline-2 focus-visible:outline-brand">
        <span>{selected.length > 1 ? `${selected.length} cidades selecionadas` : selected[0]?.name ?? (allowAll ? allLabel : "Selecione uma cidade")}</span>
        <span aria-hidden className="text-muted">⌄</span>
      </summary>
      <div className="absolute top-full left-0 z-20 mt-2 w-full rounded-xl border border-line bg-white p-2 shadow-lg">
        <label htmlFor={searchId} className="sr-only">{label}</label>
        <input id={searchId} type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar cidade…" className="mb-2 h-10 w-full rounded-md border border-line px-3 text-[14px] outline-none focus:border-brand" />
        {allowAll && <button type="button" onClick={() => choose("")} aria-pressed={codes.length === 0}
          className="w-full rounded-md px-3 py-2 text-left text-[13px] font-medium text-brand hover:bg-brand-soft">
          {allLabel}
        </button>}
        <div className="max-h-64 overflow-y-auto border-t border-line" aria-label="Cidades encontradas">
          {matches.map((city) => props.multiple ? (
            <label key={city.code} className={`flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-[13px] hover:bg-canvas ${codes.includes(String(city.code)) ? "bg-brand-soft text-brand-strong" : "text-ink"}`}>
              <input type="checkbox" checked={codes.includes(String(city.code))} onChange={() => choose(String(city.code))} className="h-4 w-4 shrink-0 accent-brand" />
              <span className="flex-1">{city.name}</span>
              <span className="shrink-0 text-[11px] text-muted">{int(city.users)} no app</span>
            </label>
          ) : (
            <button key={city.code} type="button" onClick={() => choose(String(city.code))} aria-pressed={codes.includes(String(city.code))}
              className={`flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-[13px] hover:bg-canvas ${codes.includes(String(city.code)) ? "bg-brand-soft text-brand-strong" : "text-ink"}`}>
              <span>{city.name}</span>
              <span className="shrink-0 text-[11px] text-muted">{int(city.users)} no app</span>
            </button>
          ))}
          {matches.length === 0 && <p className="px-3 py-4 text-[13px] text-muted" role="status">Nenhuma cidade encontrada.</p>}
        </div>
      </div>
    </details>
  );
}
