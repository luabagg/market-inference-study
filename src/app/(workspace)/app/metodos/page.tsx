import Link from "next/link";
import { ANALYSIS_PERIOD_LABEL } from "@/world/period";

export default function MethodsPage() {
  return (
    <div className="max-w-[760px] space-y-6">
      <header>
        <h1 className="text-[26px] font-medium tracking-[-0.03em]">Como funciona</h1>
        <p className="mt-2 text-[13px] text-muted">Período analisado: {ANALYSIS_PERIOD_LABEL}</p>
      </header>
      <ol className="divide-y divide-line rounded-xl border border-line bg-white px-6">
        <li className="py-5">
          <h2 className="text-[16px] font-medium">1. Resultados</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-slate">Mostram o que as famílias do Cestinha colocaram nas listas.</p>
        </li>
        <li className="py-5">
          <h2 className="text-[16px] font-medium">2. Onde expandir</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-slate">Consolidamos todas as cidades atendidas e projetamos por grupos. Os totais por zona vêm do Censo; os perfis de renda, idade, escolaridade e família são simulados. Isso não comprova demanda.</p>
        </li>
        <li className="py-5">
          <h2 className="text-[16px] font-medium">3. Pesquisa local proposta</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-slate">Após escolher a cidade, propomos uma pesquisa amostral urbana e rural, incluindo não usuários do app. O cadastro, o tamanho da amostra e a coleta ainda precisam ser definidos.</p>
        </li>
      </ol>
      <p className="text-[13px] leading-relaxed text-muted">O MVP entrega a triagem. A pesquisa no destino ainda não foi realizada. Listas indicam intenção de compra, não vendas garantidas.</p>
      <div className="flex flex-wrap gap-5 text-[14px] font-medium text-brand">
        <Link href="/app/expansao">Comparar cidades ›</Link>
        <Link href="/fontes">Fontes dos dados ›</Link>
      </div>
      <details className="text-[13px] text-slate">
        <summary className="w-fit cursor-pointer">Detalhes técnicos</summary>
        <Link href="/avancado" className="mt-3 inline-block font-medium text-brand">Cálculos, hipóteses e limites ›</Link>
      </details>
    </div>
  );
}
