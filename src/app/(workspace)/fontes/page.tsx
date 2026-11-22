import type { Metadata } from "next";
import { DATA_SOURCES, type Source } from "@/world/sources";

export const metadata: Metadata = { title: "Fontes · Fração" };

export default function SourcesPage() {
  return (
    <div className="max-w-[960px]">
        <h1 className="text-[34px] leading-tight font-medium tracking-[-0.035em]">
          Fontes dos dados
        </h1>

        <section className="mt-8">
          <h2 className="text-[20px] font-medium tracking-[-0.02em]">O que é simulado</h2>
          <p className="mt-2 max-w-[680px] text-[14px] leading-relaxed text-slate">
            Usuários, listas de compras, preferências e valores são simulados. A Fração, o Cestinha e a Serra Azul Alimentos
            são fictícios. Resultados descreve toda a base do app; Expansão transfere taxas por zona da origem para os
            domicílios do destino em um cenário hipotético. O laboratório de amostragem é um exercício separado.
            Nenhuma dessas páginas é uma pesquisa real de mercado.
          </p>
        </section>
        <Group title="Dados públicos usados no modelo" sources={DATA_SOURCES} />
    </div>
  );
}

function Group({ title, sources }: { title: string; sources: Source[] }) {
  return (
    <section className="mt-14">
      <h2 className="text-[20px] font-medium tracking-[-0.02em]">{title}</h2>
      <ul className="mt-5 space-y-3">
        {sources.map((s) => (
          <li key={s.name} className="rounded-xl border border-line bg-white px-5 py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="text-[15px] font-medium">
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer" className="hover:text-brand">
                    {s.name} ↗
                  </a>
                ) : (
                  s.name
                )}
              </h3>
              <span className="text-[13px] text-muted">{s.publisher}</span>
            </div>
            <p className="mt-0.5 text-[13px] text-muted">
              {s.detail}
              {s.license && ` · ${s.license}`}
            </p>
            <p className="mt-2 text-[14px] leading-relaxed text-slate">{s.usedFor}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
