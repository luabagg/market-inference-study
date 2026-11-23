"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Consumer } from "@/world/population";
import type { AppDataExample } from "@/world/generated-types";
import { loadGeneratedJson } from "@/lib/load-generated";
import { AppDataPanel } from "./app-data-panel";
import { BehaviorPanel } from "./behavior-panel";
import { EconomyPanel } from "./economy-panel";
import { SamplingLab } from "./lab";

/** Loads the simulated app households for the playground and its supporting data views. */
export function Presentation() {
  const [loaded, setLoaded] = useState<{ state: Consumer[]; examples: AppDataExample[] } | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    Promise.all([
      loadGeneratedJson<Consumer[]>("/data/population.json.gz"),
      loadGeneratedJson<AppDataExample[]>("/data/app-examples.json.gz"),
    ]).then(
      ([state, examples]) => { if (active) setLoaded({ state, examples }); },
      () => { if (active) setError(true); },
    );
    return () => { active = false; };
  }, [retry]);
  if (error) return <div role="alert" className="space-y-3 text-[14px] text-slate">
    <p>Não foi possível carregar os dados do playground.</p>
    <button type="button" onClick={() => { setError(false); setRetry((value) => value + 1); }}
      className="rounded-md border border-line px-4 py-2">Tentar novamente</button>
  </div>;
  if (!loaded) return <p role="status" className="text-[14px] text-slate">Carregando os domicílios simulados…</p>;
  return <LoadedPresentation state={loaded.state} examples={loaded.examples} />;
}

function LoadedPresentation({ state, examples }: { state: Consumer[]; examples: AppDataExample[] }) {
  const frame = useMemo(() => state.filter((household) => household.usesApp), [state]);

  return (
    <div className="space-y-10">
      <SamplingLab units={frame} />
      <section id="limites" className="scroll-mt-20 space-y-4">
        <h2 className="text-[22px] font-medium tracking-[-0.02em]">A quem o resultado se aplica?</h2>
        <p className="max-w-[760px] text-[14px] leading-relaxed text-slate">
          Aos domicílios do Cestinha representados no cadastro simulado.
          Os não usuários não participam do sorteio e podem ter hábitos diferentes.
          Aumentar a amostra ou usar pesos não resolve essa falta de cobertura.
        </p>
        <p className="max-w-[760px] text-[14px] leading-relaxed text-slate">
          Este playground é um exercício de amostragem, não a pesquisa local de expansão.
          Uma pesquisa sobre todos os domicílios de uma cidade precisaria de um cadastro que também incluísse não usuários.
        </p>
        <details className="rounded-xl border border-line bg-white p-5">
          <summary className="w-fit cursor-pointer text-[14px] font-medium">De onde vêm os dados?</summary>
          <div className="mt-5 space-y-6">
            <p className="max-w-[760px] text-[14px] leading-relaxed text-slate">
              Domicílios, listas, preferências e valores são simulados.
              Dados públicos ajudam a construir o cenário, mas não tornam esses comportamentos observações reais.
              As seções abaixo descrevem a base, sem realizar outro sorteio.
            </p>
            <EconomyPanel />
            <BehaviorPanel state={state} frame={frame} />
            <AppDataPanel examples={examples} users={frame.length} />
            <Link href="/fontes" className="inline-block text-[14px] font-medium text-brand hover:underline">Ver fontes dos dados ›</Link>
          </div>
        </details>
      </section>
    </div>
  );
}
