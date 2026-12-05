"use client";

import { useState } from "react";
import { brl, brlExact, int, num, pct, pp } from "@/lib/format";
import { type PreparedSimulation, type SimulationResult } from "@/sampling/simulation";
import { engine, type ConfidenceLevel } from "@/statistics";
import type { Consumer } from "@/world/population";

export function SampleDetails({ units, prepared, result, confidence, onUseSize }: {
  units: Consumer[];
  prepared: PreparedSimulation;
  result: SimulationResult;
  confidence: ConfidenceLevel;
  onUseSize: (n: number) => void;
}) {
  const v = prepared.variable;
  const format = v.kind === "proportion" ? pct : brl;
  const sampledY = result.sample.map((s) => v.value(units[s.unit]));
  const pis = result.sample.map((s) => s.pi);
  const htTotal = engine.ht.total(sampledY, pis);
  const htN = engine.ht.total(sampledY.map(() => 1), pis);
  const representedN = prepared.N - (result.systematic?.excluded ?? 0);
  const simpleMean = sampledY.reduce((sum, y) => sum + y, 0) / sampledY.length;

  return (
    <div className="space-y-3">
      <details className="rounded-xl border border-line bg-white p-5 text-[13px]">
        <summary className="w-fit cursor-pointer font-medium">Pesos e Horvitz–Thompson</summary>
        <div className="mt-4 space-y-4 leading-relaxed text-slate">
          <p>
            Cada sorteado representa outros domicílios do cadastro. Seu peso é 1 dividido pela chance de entrar na amostra.
            Chances menores resultam em pesos maiores. Isso não corrige a ausência de não usuários do app.
          </p>
          {v.kind === "proportion" && <p>Para respostas sim (1) e não (0), a média ponderada é uma proporção. Por isso o resultado aparece em porcentagem.</p>}
          <dl className="tabular grid grid-cols-[1fr_auto] gap-x-4 gap-y-3">
            <dt>Soma dos pesos (Σ wᵢ)</dt><dd>{int(htN)}</dd>
            <dt>Total estimado (Σ wᵢ yᵢ)</dt><dd>{v.kind === "proportion" ? `${int(htTotal)} domicílios` : brl(htTotal)}</dd>
            <dt>{v.kind === "proportion" ? "Proporção ponderada" : "Média ponderada"} (Σ wᵢ yᵢ / N)</dt><dd>{format(htTotal / representedN)}</dd>
            <dt>Resultado sem pesos (Σ yᵢ / n)</dt><dd>{format(simpleMean)}</dd>
          </dl>
          <p>Os valores acima usam a mesma amostra do playground. Quando todos têm a mesma chance, os pesos são iguais.</p>
          {result.systematic && <p>
            Na sistemática, N nesta conta é o cadastro após o corte: {int(representedN)} domicílios.
            Os {int(result.systematic.excluded)} registros excluídos têm chance zero e não são representados pelos pesos.
          </p>}
        </div>
      </details>

      <details className="rounded-xl border border-line bg-white p-5 text-[13px]">
        <summary className="w-fit cursor-pointer font-medium">Precisão e fórmulas desta amostra</summary>
        <div className="mt-4 space-y-4 leading-relaxed text-slate">
          <dl className="tabular grid grid-cols-[1fr_auto] gap-x-4 gap-y-3">
            <dt>Erro padrão</dt><dd>{v.kind === "proportion" ? pp(result.estimate.ep, 2) : brlExact(result.estimate.ep)}</dd>
            <dt>Coeficiente de variação (CV)</dt><dd>{num(result.estimate.cv * 100, 1)}%</dd>
          </dl>
          <p>O erro padrão descreve a variação esperada da estimativa entre sorteios. O CV compara esse erro com o tamanho da estimativa.</p>
          <p className="rounded-md bg-canvas p-3 font-mono text-[12px]">
            Margem = valor crítico × erro padrão<br />
            Intervalo = estimativa ± margem
          </p>
          <p>
            O valor crítico depende da confiança e dos graus de liberdade. Sob as hipóteses do método,
            o procedimento busca conter o parâmetro em {confidence * 100}% dos intervalos ao longo de muitos sorteios.
            Isso não atribui {confidence * 100}% de probabilidade ao parâmetro dentro deste intervalo já calculado.
          </p>
          {result.systematic && <p>
            Início sorteado: {result.systematic.start}; passo: {result.systematic.k}.
            O intervalo exibido usa a fórmula V̂₁, que supõe ordem aleatória, embora a lista esteja ordenada de norte a sul.
            Pela fórmula de diferenças sucessivas (V̂₂), o erro padrão é {v.kind === "proportion" ? pp(result.systematic.v2.ep, 2) : brlExact(result.systematic.v2.ep)}.
            O corte e a ordenação podem afetar a cobertura.
          </p>}
        </div>
      </details>

      {result.strata && <details className="rounded-xl border border-line bg-white p-5 text-[13px]">
        <summary className="w-fit cursor-pointer font-medium">Domicílios e sorteados por estrato ({result.strata.length})</summary>
        <p className="mt-3 text-slate">Estratos são os grupos usados no sorteio. O valor conhecido só está disponível porque os dados são simulados.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="tabular w-full min-w-[820px] text-right text-[12px]">
            <thead className="border-b border-line text-muted">
              <tr>
                <th scope="col" className="py-3 pr-4 text-left font-medium">Grupo</th>
                <th scope="col" className="px-2 font-medium">Domicílios (Nₕ)</th>
                <th scope="col" className="px-2 font-medium">Sorteados (mₕ)</th>
                <th scope="col" className="px-2 font-medium">Chance (πₕ)</th>
                <th scope="col" className="px-2 font-medium">Peso (wₕ)</th>
                <th scope="col" className="px-2 font-medium">{v.kind === "proportion" ? "Proporção na amostra" : "Média na amostra"}</th>
                <th scope="col" className="px-2 font-medium">Variância (s²ₕ)</th>
                <th scope="col" className="pl-2 font-medium">Valor conhecido</th>
              </tr>
            </thead>
            <tbody>{result.strata.map((s) => <tr key={s.key} className="border-b border-hairline last:border-0">
              <th scope="row" className="py-3 pr-4 text-left font-medium">{s.label}</th>
              <td className="px-2">{int(s.Nh)}</td><td className="px-2">{int(s.mh)}</td>
              <td className="px-2">{pct(s.pi, 2)}</td><td className="px-2">{num(s.w, 1)}</td>
              <td className="px-2">{format(s.mean)}</td><td className="px-2">{num(s.s2, v.kind === "proportion" ? 3 : 0)}</td>
              <td className="pl-2">{format(s.trueMean)}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </details>}

      <details className="rounded-xl border border-line bg-white p-5 text-[13px]">
        <summary className="w-fit cursor-pointer font-medium">Planejar o tamanho da amostra com dados preliminares</summary>
        <div className="mt-4">
          <SampleSizeHelper units={units} result={result} prepared={prepared} confidence={confidence} onUse={onUseSize} />
        </div>
      </details>
    </div>
  );
}

function SampleSizeHelper({ units, result, prepared, confidence, onUse }: {
  units: Consumer[];
  result: SimulationResult;
  prepared: PreparedSimulation;
  confidence: ConfidenceLevel;
  onUse: (n: number) => void;
}) {
  const isProportion = prepared.variable.kind === "proportion";
  const [input, setInput] = useState(isProportion ? "2" : "10");
  const D = Number(input.replace(",", ".")) / (isProportion ? 100 : 1);
  const maxN = Math.min(3000, prepared.N);
  const required = (() => {
    if (!(D > 0) || !Number.isFinite(D)) return null;
    if (result.strata) {
      const m = result.strata.reduce((acc, s) => acc + s.mh, 0);
      return engine.aes.sampleSizeForMean({
        estratos: result.strata.map((s) => ({ Nh: s.Nh, S2h: s.s2 })),
        a: result.strata.map((s) => s.mh / m),
        D,
        confianca: confidence,
      });
    }
    if (isProportion) return engine.aas.sampleSizeForProportion({ N: prepared.N, p: result.estimate.estimativa, D, confianca: confidence });
    const values = result.sample.map((s) => prepared.variable.value(units[s.unit]));
    const S2 = engine.aes.estimateMean([{ Nh: prepared.N, valores: values }], confidence).estratos[0].s2;
    return engine.aas.sampleSizeForMean({ N: prepared.N, S2, D, confianca: confidence });
  })();

  return (
    <div className="space-y-3 text-slate">
      <label className="flex flex-wrap items-center gap-3">
        Margem de erro desejada
        <input value={input} onChange={(e) => setInput(e.target.value)} inputMode="decimal"
          className="h-9 w-24 rounded-md border border-line px-3 outline-none focus:border-brand" />
        <span>{isProportion ? "pontos percentuais" : "reais"}</span>
      </label>
      <p>Usa a amostra atual como referência{result.strata ? " e mantém suas proporções de alocação entre estratos" : ""}. É um planejamento aproximado, não garantia da margem na próxima amostra.</p>
      {result.systematic && <p>Para a sistemática, este cálculo usa a aproximação da AAS; não corrige a ordenação nem o corte de registros.</p>}
      {required !== null && Number.isFinite(required) && required > 0 && <>
        <p className="font-medium text-ink">Tamanho calculado: {int(required)} domicílios.</p>
        <button type="button" onClick={() => onUse(Math.min(maxN, required))} className="font-medium text-brand hover:underline">
          Usar {int(Math.min(maxN, required))} domicílios{required > maxN ? ` (limite do playground: ${int(maxN)})` : ""}
        </button>
      </>}
    </div>
  );
}
