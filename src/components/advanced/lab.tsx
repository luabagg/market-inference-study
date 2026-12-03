"use client";

import { useMemo, useState } from "react";
import { type ConfidenceLevel, engine } from "@/statistics";
import { STUDY } from "@/sampling/study-plan";
import type { Consumer } from "@/world/population";
import { brl, int, num, pct, pp } from "@/lib/format";
import {
  type Design, prepareSimulation, repeat, type PreparedSimulation,
  type RepetitionSummary, runOnce, type SimulationConfig,
} from "@/sampling/simulation";
import { SIMULATOR_VARIABLES, STRATIFIERS, type StratifierId, variable, type VariableId } from "@/sampling/variables";
import { ANALYSIS_PERIOD_LABEL } from "@/world/period";
import { Field, Panel, Select } from "@/components/app/ui";
import { RepetitionChart } from "./repetition-chart";
import { SampleDetails } from "./sample-details";
import { SampleMap } from "./sample-map";

const REPETITIONS = 500;

/** Runs one sampling experiment and explains its estimates for the selected question. */
export function SamplingLab({ units }: { units: Consumer[] }) {
  const [config, setConfig] = useState<SimulationConfig>({
    variable: "premium:cafe",
    design: "aas",
    n: STUDY.sampleSize,
    stratifyBy: "regionIncome",
    confidence: STUDY.confidence,
  });
  const [seed, setSeed] = useState(STUDY.seed);
  const [repetition, setRepetition] = useState<{
    plan: PreparedSimulation; design: RepetitionSummary; aas: RepetitionSummary;
  } | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState("");
  const stratified = config.design.startsWith("aes");
  const strataCount = useMemo(
    () => new Set(units.map(STRATIFIERS[config.stratifyBy].key)).size,
    [units, config.stratifyBy],
  );
  const maxN = Math.min(3000, units.length);
  // Each stratum needs two observations to estimate its variance.
  const minN = Math.min(maxN, stratified ? 2 * strataCount : 10);
  const effective = useMemo(() => ({ ...config, n: Math.min(maxN, Math.max(config.n, minN)) }), [config, maxN, minN]);
  const prepared = useMemo(() => prepareSimulation(engine, units, effective), [units, effective]);
  const result = useMemo(() => runOnce(prepared, seed), [prepared, seed]);
  const v = prepared.variable;
  const format = v.kind === "proportion" ? pct : brl;
  const formatDifference = v.kind === "proportion" ? pp : brl;
  const estimate = result.estimate;
  const difference = estimate.estimativa - prepared.truth;
  const covered = estimate.ic[0] <= prepared.truth && prepared.truth <= estimate.ic[1];
  const currentRepetition = repetition?.plan === prepared ? repetition : null;
  const varianceRatio = currentRepetition && currentRepetition.aas.empiricalVariance > 0
    ? currentRepetition.design.empiricalVariance / currentRepetition.aas.empiricalVariance
    : null;

  const update = <K extends keyof SimulationConfig>(key: K, value: SimulationConfig[K]) => {
    setConfig((c) => ({ ...c, [key]: value }));
    setError("");
  };

  const runRepetitions = () => {
    setRunning(true);
    setError("");
    // Paint the busy state before the synchronous simulation starts.
    setTimeout(() => {
      try {
        const summary = repeat(prepared, REPETITIONS, seed * 7919);
        const aas = effective.design === "aas" ? summary : repeat(
          prepareSimulation(engine, units, { ...effective, design: "aas" }), REPETITIONS, seed * 7919 + 1,
        );
        setRepetition({ plan: prepared, design: summary, aas });
      } catch {
        setError("Não foi possível concluir as repetições. Tente novamente.");
      } finally {
        setRunning(false);
      }
    }, 30);
  };

  return (
    <div className="space-y-8">
      <section id="playground" className="scroll-mt-20 space-y-4" aria-label="Playground de amostragem">
        <p className="text-[12px] text-muted">Listas de {ANALYSIS_PERIOD_LABEL}</p>
        <h2 className="max-w-[840px] text-[24px] leading-tight font-medium tracking-[-0.03em] sm:text-[30px]">{v.question}</h2>
        <dl className="grid gap-4 rounded-xl border border-line bg-white p-5 text-[13px] sm:grid-cols-2">
          <div>
            <dt className="font-medium">Quem estamos estudando?</dt>
            <dd className="mt-1 text-slate">{int(units.length)} domicílios simulados que usam o Cestinha no RS.</dd>
          </div>
          <div>
            <dt className="font-medium">O que é sorteado?</dt>
            <dd className="mt-1 text-slate">Um cadastro domiciliar. Não sorteamos listas nem cada morador separadamente.</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="font-medium">Qual é a variável?</dt>
            <dd className="mt-1 leading-relaxed text-slate">{v.measurement}</dd>
          </div>
        </dl>

        <div className="grid items-start gap-4 xl:grid-cols-[320px_1fr]">
          <Panel title="1. Configure a amostra">
            <div className="space-y-5">
              <Field label="Pergunta">
                <Select value={config.variable} onChange={(value) => update("variable", value as VariableId)}
                  options={SIMULATOR_VARIABLES.map((id) => ({ value: id, label: variable(id).label }))} />
              </Field>
              <Field label="Método de seleção">
                <Select value={stratified ? "aes" : config.design}
                  onChange={(value) => update("design", value === "aes" ? "aes-proporcional" : value as Design)}
                  options={[
                    { value: "aas", label: "Aleatória simples" },
                    { value: "aes", label: "Estratificada" },
                    { value: "as", label: "Sistemática" },
                  ]} />
              </Field>
              {stratified && <Field label="Separar os domicílios por">
                <Select value={config.stratifyBy} onChange={(value) => update("stratifyBy", value as StratifierId)}
                  options={Object.values(STRATIFIERS).map((s) => ({ value: s.id, label: s.label }))} />
              </Field>}
              <Field label={`Tamanho da amostra: ${int(prepared.n)} domicílios`}>
                <input type="range" min={minN} max={maxN} step={1} value={prepared.n}
                  onChange={(e) => update("n", Number(e.target.value))} className="w-full accent-[var(--color-brand)]" />
                <span className="mt-1 flex justify-between text-[11px] text-muted">
                  <span>{int(minN)}</span><span>{int(maxN)}</span>
                </span>
              </Field>
              <details className="text-[13px] text-slate">
                <summary className="w-fit cursor-pointer font-medium">Opções avançadas</summary>
                <div className="mt-4 space-y-4">
                  {stratified && <Field label="Distribuição da amostra entre grupos">
                    <Select value={config.design} onChange={(value) => update("design", value as Design)} options={[
                      { value: "aes-proporcional", label: "Proporcional ao tamanho de cada grupo" },
                      { value: "aes-igual", label: "Mesmo número em cada grupo" },
                      { value: "aes-neyman", label: "Neyman: tamanho e variação das respostas" },
                    ]} />
                  </Field>}
                  <Field label="Nível de confiança">
                    <select value={config.confidence} onChange={(e) => update("confidence", Number(e.target.value) as ConfidenceLevel)}
                      className="h-9 w-full rounded-md border border-line bg-white px-3 text-[14px]">
                      <option value={0.9}>90%</option><option value={0.95}>95%</option><option value={0.99}>99%</option>
                    </select>
                  </Field>
                </div>
              </details>
              <button type="button" onClick={() => setSeed((s) => s + 1)}
                className="w-full rounded-md bg-ink px-4 py-3 text-[14px] font-medium text-white hover:bg-ink/85">
                Sortear nova amostra
              </button>
              <p className="text-[12px] text-muted">Sorteio nº {seed}. Alterar o plano recalcula a amostra automaticamente.</p>
            </div>
          </Panel>

          <Panel title="2. Entenda o resultado" caption={`Estimativa com ${int(prepared.n)} domicílios sorteados`}>
            <div className="space-y-5" aria-live="polite">
              <div>
                <p className="text-[14px] text-slate">{v.estimateLabel}</p>
                <p className="tabular mt-1 text-[40px] font-medium tracking-[-0.03em]">{format(estimate.estimativa)}</p>
                <p className="text-[13px] text-slate">Margem de erro: ± {formatDifference(estimate.margem)}</p>
              </div>
              <div className="rounded-lg bg-canvas p-4 text-[13px] leading-relaxed text-slate">
                <p className="font-medium text-ink">Intervalo de confiança de {config.confidence * 100}%</p>
                <p className="tabular mt-1">{format(estimate.ic[0])} a {format(estimate.ic[1])}</p>
                <p className="mt-2">A faixa é calculada a partir desta amostra para estimar o valor na base do app. Não descreve todos os moradores do RS.</p>
              </div>
              <dl className="grid gap-4 border-t border-line pt-4 text-[13px] sm:grid-cols-2">
                <div><dt className="text-slate">Valor conhecido na base simulada</dt><dd className="tabular mt-1 text-[20px] font-medium">{format(prepared.truth)}</dd></div>
                <div><dt className="text-slate">Diferença para o valor conhecido</dt><dd className="tabular mt-1 text-[20px] font-medium">{difference > 0 ? "+" : ""}{formatDifference(difference)}</dd></div>
              </dl>
              <p className="text-[12px] leading-relaxed text-muted">
                Conhecemos o valor de toda a base porque os dados são simulados.
                Neste sorteio, o intervalo {covered ? "contém" : "não contém"} esse valor.
              </p>
            </div>
          </Panel>
        </div>

        <details className="rounded-xl border border-line bg-white p-5 text-[13px] text-slate">
          <summary className="w-fit cursor-pointer font-medium">Como funciona o método selecionado?</summary>
          <div className="mt-3 space-y-3 leading-relaxed">
            {config.design === "aas" && <p>Todos os domicílios do cadastro têm a mesma chance. Sorteamos sem reposição: nenhum domicílio aparece duas vezes na mesma amostra.</p>}
            {stratified && <p>
              Dividimos o cadastro por {STRATIFIERS[config.stratifyBy].label.toLowerCase()} em {strataCount} grupos, chamados estratos.
              Sorteamos sem reposição dentro de cada grupo e combinamos os resultados com seus pesos.
            </p>}
            {config.design === "aes-proporcional" && <p>Grupos maiores recebem mais sorteados, proporcionalmente ao seu tamanho, com ajustes de arredondamento e mínimo por grupo.</p>}
            {config.design === "aes-igual" && <p>A alocação igual busca o mesmo número de sorteados por grupo, respeitando o tamanho disponível. Isso pode ajudar a observar grupos pequenos, mas não garante menor erro no resultado geral.</p>}
            {config.design === "aes-neyman" && <p>
              Neyman distribui a amostra conforme o tamanho dos grupos e a variação da variável selecionada.
              Aqui usamos a dispersão conhecida na base simulada. Em uma pesquisa real, seria preciso estimá-la com uma coleta preliminar ou um estudo anterior.
            </p>}
            {config.design === "as" && <p>Sorteamos um início e selecionamos um domicílio a cada {result.systematic?.k} registros na lista ordenada de norte a sul.</p>}
            {v.kind === "proportion" && <p>Exemplo fictício com chances iguais: 24 respostas “sim” em 100 sorteados dão 24%. Quando as chances diferem, precisamos dos pesos para estimar a proporção no cadastro.</p>}
          </div>
        </details>
        {result.systematic && <p role="note" className="rounded-lg border border-orange-200 bg-orange-50 p-4 text-[13px] leading-relaxed text-orange-900">
          Limite da sistemática: {int(result.systematic.excluded)} registros no fim da lista ficam fora do sorteio.
          A margem usa uma fórmula que supõe ordem aleatória, embora a lista esteja ordenada geograficamente.
          O corte e a ordenação podem afetar o resultado e a cobertura do intervalo.
        </p>}

        <SampleMap units={units} prepared={prepared} result={result} />
      </section>

      <section id="comparacao" className="scroll-mt-20 space-y-4" aria-label="Comparação de sorteios">
        <Panel title="3. O que muda se repetirmos o sorteio?" caption={v.estimateLabel}
          action={<button type="button" onClick={runRepetitions} disabled={running}
            className="shrink-0 rounded-md border border-line px-3 py-2 text-[13px] font-medium hover:bg-canvas disabled:opacity-60">
            {running ? "Calculando…" : `Repetir ${REPETITIONS} sorteios`}
          </button>}>
          <p className="max-w-[760px] text-[14px] leading-relaxed text-slate">
            Cada sorteio usa o mesmo plano, mas pode selecionar outros domicílios e produzir outra estimativa.
            A pergunta e o tamanho da amostra continuam os mesmos.
          </p>
          <div className="mt-5" aria-live="polite" aria-busy={running}>
            {error && <p role="alert" className="mb-4 text-[13px] text-sample">{error}</p>}
            {!currentRepetition && <p role="status" className="rounded-lg border border-dashed border-line p-6 text-[13px] text-muted">Execute as repetições para comparar os resultados deste plano.</p>}
            {currentRepetition && <>
              <p className="mb-3 text-[13px] text-slate">Cada barra agrupa estimativas próximas. A altura mostra quantas amostras chegaram a esses valores.</p>
              <RepetitionChart estimates={currentRepetition.design.estimates} truth={prepared.truth} format={format} />
              <dl className="mt-5 grid gap-4 text-[13px] sm:grid-cols-2">
                <div><dt className="text-slate">Média das {REPETITIONS} estimativas</dt><dd className="tabular mt-1 text-[22px] font-medium">{format(currentRepetition.design.meanEstimate)}</dd></div>
                <div><dt className="text-slate">Intervalos que contêm o valor conhecido</dt><dd className="tabular mt-1 text-[22px] font-medium">{pct(currentRepetition.design.coverage)}</dd></div>
              </dl>
              <p className="mt-3 text-[12px] leading-relaxed text-muted">Esta média resume os {REPETITIONS} resultados dos sorteios, não as respostas de um único grupo de domicílios. A cobertura observada pode diferir da confiança escolhida.</p>
              <details className="mt-5 border-t border-line pt-4 text-[13px] text-slate">
                <summary className="w-fit cursor-pointer font-medium">Comparação de dispersão com a aleatória simples</summary>
                <p className="mt-3">
                  Razão entre as variâncias das estimativas: <strong>{varianceRatio === null ? "não definida: a referência não variou" : num(varianceRatio, 2)}</strong>.
                  {" "}A referência usa a mesma pergunta, tamanho de amostra e confiança.
                </p>
                <p className="mt-2">Abaixo de 1 indica menor dispersão que a AAS nestas repetições; acima de 1 indica maior dispersão. Isso não mede o viés nem garante que um método seja melhor para outras perguntas.</p>
              </details>
            </>}
          </div>
        </Panel>
      </section>

      <section aria-label="Detalhes técnicos da amostra" className="space-y-4">
        <h2 className="text-[18px] font-medium">Entenda as contas, se quiser aprofundar</h2>
        <SampleDetails key={JSON.stringify(effective)} units={units} prepared={prepared} result={result}
          confidence={config.confidence} onUseSize={(n) => update("n", n)} />
      </section>
    </div>
  );
}
