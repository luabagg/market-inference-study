"use client";

import type { MethodsData } from "@/lib/analysis";
import { brl, int, num, pct } from "@/lib/format";

type Question = MethodsData["comparison"][number];

const formatter = (q: { kind: "mean" | "proportion" }) => (q.kind === "proportion" ? (v: number) => pct(v) : brl);
const SHORT_LABEL: Record<string, string> = {
  "premium:cafe": "Café Reserva",
  ticket: "Gasto por compra",
  monthly: "Compra do mês",
};

export function BiasSection({ data }: { data: MethodsData }) {
  const question = (variable: string) => data.comparison.find((q) => q.variable === variable) as Question;
  const headline = data.bias[0];
  const q = question(headline.variable);
  const format = formatter(q);
  // Signed gap to the state value, so an adjustment that overshoots shows up as a sign flip.
  const gap = (b: MethodsData["bias"][number], value: number) => {
    const d = value - b.truthState;
    const sign = d > 0 ? "+" : d < 0 ? "−" : "";
    return question(b.variable).kind === "proportion" ? `${sign}${num(Math.abs(d) * 100, 1)} p.p.` : `${sign}${brl(Math.abs(d))}`;
  };
  return (
    <section className="rounded-xl border border-line bg-white p-6">
      <h2 className="text-[20px] font-medium tracking-[-0.02em]">Quem usa o app não é o RS inteiro</h2>
      <p className="mt-2 max-w-[760px] text-[14px] leading-relaxed text-slate">
        Um sorteio bem feito acerta o retrato de quem usa o Cestinha. Se a pergunta é sobre o estado, falta uma etapa: o app tem mais
        gente da capital e das cidades ricas. Ajustamos cada sorteado pelo peso que a região e o porte da cidade dele têm no Censo. Isso corrige a parte
        da diferença que vem de onde as pessoas moram. A parte que vem do jeito de ser de quem instala um app de lista continua lá.
      </p>

      <div className="mt-6 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={`${SHORT_LABEL[q.variable]} no RS inteiro`} value={format(headline.truthState)} note="valor real do modelo" />
        <Stat label="Entre os usuários do app" value={format(headline.truthFrame)} note="valor real da base" />
        <Stat label="Estimativa da amostra" value={format(headline.plain)} note="mira nos usuários" />
        <Stat label="Estimativa ajustada pelo Censo" value={format(headline.corrected)} note={`diferença para o RS: ${gap(headline, headline.corrected)}, era ${gap(headline, headline.plain)}`} />
      </div>

      <div className="-mx-6 mt-6 overflow-x-auto">
        <table className="tabular w-full min-w-[620px] text-[13px]">
          <thead>
            <tr className="border-b border-line text-right text-[12px] text-muted">
              <th className="px-6 pb-2 text-left font-medium">Pergunta</th>
              <th className="pb-2 pl-3 font-medium">RS inteiro</th>
              <th className="pb-2 pl-3 font-medium">Amostra</th>
              <th className="pb-2 pl-3 font-medium">Ajustada</th>
              <th className="pb-2 pl-3 font-medium">Diferença antes</th>
              <th className="px-6 pb-2 font-medium">Diferença depois</th>
            </tr>
          </thead>
          <tbody>
            {data.bias.map((b) => {
              const f = formatter(question(b.variable));
              return (
                <tr key={b.variable} className="border-b border-hairline text-right last:border-0">
                  <td className="px-6 py-2.5 text-left">{SHORT_LABEL[b.variable]}</td>
                  <td className="py-2.5 pl-3">{f(b.truthState)}</td>
                  <td className="py-2.5 pl-3">{f(b.plain)}</td>
                  <td className="py-2.5 pl-3">{f(b.corrected)}</td>
                  <td className="py-2.5 pl-3">{gap(b, b.plain)}</td>
                  <td className="px-6 py-2.5 font-medium">{gap(b, b.corrected)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-[12px] leading-relaxed text-muted">
        Médias de {int(data.repetitions)} amostras. Diferença = estimativa menos o valor do RS inteiro. O ajuste pode passar do ponto: quando
        o sinal troca, ele corrigiu demais, porque a célula do Censo junta gente com hábitos diferentes. O valor do RS inteiro só é conhecido porque a base é simulada: num estudo real, ele é
        justamente o que não se sabe.
      </p>
    </section>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="bg-white px-4 py-3">
      <dt className="text-[12px] text-muted">{label}</dt>
      <dd className="tabular mt-0.5 text-[18px] font-medium tracking-tight">{value}</dd>
      {note && <dd className="text-[12px] text-slate">{note}</dd>}
    </div>
  );
}
