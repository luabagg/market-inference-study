import type { Metadata } from "next";
import Link from "next/link";
import { IBGE_YEARS } from "@/world/geography";
import { ANALYSIS_PERIOD_LABEL } from "@/world/period";

export const metadata: Metadata = { title: "Metodologia de expansão · Fração" };

export default function ExpansionMethodologyPage() {
  return (
    <div className="max-w-[960px] space-y-12">
        <header className="max-w-[760px]">
          <h1 className="text-[34px] leading-tight font-medium tracking-[-0.035em]">Como sugerimos cidades para pesquisar</h1>
          <p className="mt-4 text-[16px] leading-relaxed text-slate">
            Consolidamos as listas de todas as cidades onde a marca já é oferecida para sugerir destinos a investigar.
            O MVP entrega uma triagem exploratória. A pesquisa amostral na cidade escolhida é uma etapa proposta, ainda não realizada.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-[22px] font-medium">1. Medir o comportamento na origem</h2>
          <p className="max-w-[760px] text-[15px] leading-relaxed text-slate">
            Calculamos, dentro de cada grupo de perfil, a proporção de domicílios que listaram a marca
            ao menos uma vez no período de {ANALYSIS_PERIOD_LABEL}. Cada domicílio conta uma vez, mesmo quando criou várias listas.
          </p>
          <p className="rounded-lg border border-line bg-white p-4 font-mono text-[13px] leading-relaxed">
            taxa por grupo = soma dos domicílios que listaram a marca ÷ soma dos domicílios do app no grupo
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-[22px] font-medium">2. Projetar para o destino</h2>
          <p className="max-w-[760px] text-[15px] leading-relaxed text-slate">
            Somamos domicílios e ocorrências de todas as cidades atendidas, inclusive as de baixa procura, sem média simples dos percentuais municipais.
            Aplicamos as taxas consolidadas à quantidade de domicílios de cada grupo no destino.
            No modo por zona, os totais vêm do Censo {IBGE_YEARS.census}. A hipótese é que o comportamento dentro de cada grupo seria igual entre cidades
            e entre usuários e não usuários do app.
          </p>
          <div className="space-y-3 rounded-lg border border-line bg-white p-4 font-mono text-[13px] leading-relaxed">
            <p>total projetado = soma de (taxa consolidada do grupo × domicílios do grupo no destino)</p>
            <p>taxa projetada = total projetado ÷ total de domicílios do destino</p>
          </div>
          <p className="max-w-[760px] text-[14px] leading-relaxed text-slate">
            Os modos zona × renda, zona × idade, zona × escolaridade, zona × tamanho da família e zona × renda × idade
            usam distribuições conjuntas simuladas, não observadas no Censo. A composição vem de todos os domicílios
            sintéticos do destino, incluindo não usuários, e é ajustada aos totais censitários de cada zona.
            O arredondamento distribui os maiores restos para preservar esses totais.
            Idade e escolaridade descrevem o cadastro sintético, não todos os moradores; renda usa as faixas do gerador.
            Grupos familiares são 1–2, 3–4 e 5 ou mais pessoas.
          </p>
          <p className="max-w-[760px] text-[14px] leading-relaxed text-slate">
            O consumo observado no destino não entra nesse cálculo. O resultado indica quantos domicílios listariam
            a marca sob essa hipótese, sem prever unidades vendidas ou faturamento.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-[22px] font-medium">3. Planejar a pesquisa no destino</h2>
          <p className="max-w-[760px] text-[15px] leading-relaxed text-slate">
            A pesquisa proposta avaliaria o interesse dos domicílios na marca sob condições de produto, preço e oferta
            padronizadas. Ela incluiria usuários e não usuários do Cestinha. Interesse declarado e listagem observada
            são medidas diferentes; nenhum deles garante uma venda.
          </p>
          <p className="max-w-[760px] text-[15px] leading-relaxed text-slate">
            O plano inicial seria amostragem aleatória estratificada por zona urbana e rural, com alocação proporcional
            e sorteio sem reposição dentro dos grupos. Antes de calcular a amostra, precisamos definir o cadastro de
            domicílios, a precisão desejada, o questionário e o tratamento da não resposta.
            Os totais do Censo não fornecem uma lista individual para sorteio.
          </p>
          <p className="rounded-lg border border-orange-200 bg-orange-50 p-4 text-[14px] leading-relaxed text-orange-900">
            Nesta demonstração não houve sorteio nem coleta no destino. Não apresentamos resultados, margem de erro
            ou intervalo de confiança de uma pesquisa que ainda não foi realizada.
          </p>
        </section>

        <details className="space-y-4 rounded-xl border border-line bg-white p-5">
          <summary className="cursor-pointer text-[16px] font-medium">Checagem exploratória com cidades atendidas</summary>
          <p className="max-w-[760px] text-[15px] leading-relaxed text-slate">
            Uma checagem futura deve retirar todos os usuários da cidade avaliada da referência consolidada.
            Quando a marca já é oferecida no destino, seu comportamento observado pode ser reservado para essa checagem.
            Para comparar a mesma base, aplicamos
            as taxas da origem à composição urbana e rural dos usuários do destino, em vez de usar a composição
            de toda a cidade. Depois comparamos a taxa prevista com a proporção que realmente listou a marca no app.
          </p>
          <p className="rounded-lg border border-line bg-white p-4 font-mono text-[13px] leading-relaxed">
            diferença em pontos percentuais = (taxa prevista entre usuários − taxa observada entre usuários) × 100
          </p>
          <p className="max-w-[760px] text-[14px] leading-relaxed text-slate">
            Uma diferença positiva significa que a projeção ficou acima do observado. Uma diferença negativa
            significa que ficou abaixo. Essa checagem avalia o par escolhido entre usuários do app, sem validar
            o comportamento de todos os moradores.
          </p>
        </details>

        <section className="space-y-4">
          <h2 className="text-[22px] font-medium">O que essa comparação não resolve</h2>
          <p className="max-w-[760px] text-[15px] leading-relaxed text-slate">
            Usuários do Cestinha podem ter hábitos diferentes dos demais moradores. Perfis simulados não substituem
            distribuições demográficas oficiais compatíveis. Não controlamos preços, concorrência ou distribuição. Um bom resultado em um par de cidades
            não demonstra que a projeção funcionará em outros mercados.
          </p>
          <p className="max-w-[760px] text-[15px] leading-relaxed text-slate">
            Sem pelo menos 10 domicílios na referência de cada grupo povoado do destino, não calculamos o cenário.
            Também bloqueamos perfis demográficos sem composição sintética em uma zona povoada. Não preenchemos taxas ausentes com zero nem com o comportamento dos não usuários.
            Sem observações publicáveis da marca no destino, essa checagem não é possível. Ausência de oferta não
            significa falta de interesse. Os dados desta demonstração
            são simulados; não publicamos uma margem amostral para essa transferência entre cidades.
          </p>
        </section>

        <footer className="border-t border-line pt-6 text-[14px] leading-relaxed text-slate">
          Os exercícios de sorteio e comparação de métodos ficam no{" "}
          <Link href="/estudo-cestinha" className="font-medium text-brand">Estudo dos usuários do Cestinha</Link>,
          separado da projeção de expansão. <Link href="/fontes" className="font-medium text-brand">Fontes dos dados ›</Link>
        </footer>
    </div>
  );
}
