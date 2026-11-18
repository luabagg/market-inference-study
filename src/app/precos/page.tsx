import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";

export const metadata: Metadata = {
  title: "Ofertas e preços · Fração",
  description: "Proposta comercial da Fração: acompanhamento por assinatura e estudos de expansão por projeto. Valores ainda em validação.",
};

const OFFERS = [
  {
    title: "Acompanhamento",
    billing: "Assinatura mensal",
    purpose: "Para acompanhar onde sua marca aparece nas listas de compras.",
    includes: [
      "Presença da sua marca e de outras marcas por cidade.",
      "Mapa de concentração dos clientes por categoria.",
      "Perfil dos clientes por idade, escolaridade e zona.",
    ],
    scope: "Categorias, cidades cobertas e frequência de atualização seriam definidos no piloto.",
    href: "/app/resultados",
    action: "Ver exemplo de acompanhamento",
  },
  {
    title: "Estudo de expansão",
    billing: "Cobrança por projeto",
    purpose: "Para explorar em quais cidades vale investigar uma expansão.",
    includes: [
      "Referência consolidada das cidades atendidas e comparação por grupos de perfil.",
      "Triagem exploratória com dados do Cestinha e do Censo.",
      "Proposta de pesquisa amostral no destino, incluindo não usuários do app.",
    ],
    scope: "O MVP entrega a triagem. Cadastro, amostra, coleta e relatório da pesquisa local seriam definidos em um projeto posterior.",
    href: "/app/expansao",
    action: "Explorar cidades para pesquisar",
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-canvas">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex min-h-16 max-w-[1160px] flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <Link href="/" aria-label="Fração, página inicial"><Logo /></Link>
          <nav aria-label="Navegação do site" className="flex gap-5 text-[13px] font-medium text-slate">
            <Link href="/" className="hover:text-ink">Início</Link>
            <Link href="/app/mapa" className="text-brand hover:text-brand-strong">Ver demonstração ›</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] space-y-12 px-4 py-12 sm:px-8 sm:py-16">
        <header className="max-w-[760px]">
          <p className="text-[13px] font-medium text-brand">Para indústrias de bens de consumo</p>
          <h1 className="mt-3 text-[36px] leading-tight font-medium tracking-[-0.035em] sm:text-[44px]">Ofertas e preços</h1>
          <p className="mt-4 text-[17px] leading-relaxed text-slate">
            Sua empresa precisa conhecer os clientes que já tem ou avaliar uma nova cidade?
            Propomos duas formas de usar as análises da Fração.
          </p>
        </header>

        <aside aria-label="Situação da oferta" className="rounded-xl border border-orange-200 bg-orange-50 px-5 py-4 text-[14px] leading-relaxed text-orange-900">
          <strong className="font-semibold">Proposta comercial em validação.</strong>{" "}
          Este é um protótipo acadêmico com dados simulados. Os valores ainda não foram definidos
          nem validados com clientes. A demonstração é gratuita e não realiza contratação ou pagamento.
        </aside>

        <section aria-label="Ofertas para empresas" className="grid gap-6 md:grid-cols-2">
          {OFFERS.map((offer) => (
            <article key={offer.title} className="flex flex-col rounded-xl border border-line bg-white p-6 sm:p-8">
              <p className="text-[12px] font-medium text-brand">{offer.billing}</p>
              <h2 className="mt-2 text-[26px] font-medium tracking-[-0.03em]">{offer.title}</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-slate">{offer.purpose}</p>
              <div className="my-6 border-y border-line py-5">
                <p className="text-[24px] font-medium tracking-tight">Valor a definir</p>
                <p className="mt-1 text-[12px] text-muted">Preço depende do escopo e dos custos de entrega.</p>
              </div>
              <h3 className="text-[13px] font-medium">Entregas propostas</h3>
              <ul className="mt-3 space-y-3 text-[14px] leading-relaxed text-slate">
                {offer.includes.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="font-medium text-brand">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 mb-8 text-[12px] leading-relaxed text-muted">{offer.scope}</p>
              <Link href={offer.href} className="mt-auto inline-flex min-h-11 items-center justify-center rounded-md bg-ink px-4 py-3 text-center text-[14px] font-medium text-white hover:bg-ink/85">
                {offer.action} ›
              </Link>
            </article>
          ))}
        </section>

        <section className="grid gap-6 rounded-xl border border-line bg-white p-6 sm:p-8 md:grid-cols-2">
          <div>
            <h2 className="text-[20px] font-medium tracking-tight">Cestinha gratuito para famílias</h2>
            <p className="mt-3 text-[14px] leading-relaxed text-slate">
              No modelo proposto, as famílias usam o app sem pagar. A receita viria das empresas
              que contratam análises agregadas para suas decisões comerciais.
            </p>
          </div>
          <div>
            <h2 className="text-[20px] font-medium tracking-tight">Análises, não registros individuais</h2>
            <p className="mt-3 text-[14px] leading-relaxed text-slate">
              A oferta não inclui acesso a cadastros ou listas individuais. As listas indicam intenção de compra,
              não vendas realizadas. Cenários de expansão dependem de hipóteses e não garantem demanda.
            </p>
          </div>
        </section>

        <section aria-labelledby="next-steps">
          <h2 id="next-steps" className="text-[26px] font-medium tracking-[-0.03em]">Próximos passos</h2>
          <p className="mt-2 max-w-[680px] text-[14px] leading-relaxed text-slate">
            O protótipo demonstra o funcionamento. A utilidade para empresas e a disposição a pagar ainda precisam ser testadas.
          </p>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              { stage: "Hoje · Protótipo", title: "Demonstrar a análise", detail: "Mapa, resultados e cenários de expansão disponíveis com dados simulados." },
              { stage: "Próximo · Validação", title: "Ouvir potenciais clientes", detail: "Entrevistar empresas sobre suas decisões, necessidades de cobertura e orçamento." },
              { stage: "Depois · Piloto", title: "Testar entrega e preço", detail: "Planejar coleta consentida, medir custos e qualidade dos dados e testar uma proposta comercial." },
            ].map((step) => (
              <li key={step.title} className="rounded-xl border border-line bg-white p-5">
                <p className="text-[12px] font-medium text-brand">{step.stage}</p>
                <h3 className="mt-3 text-[16px] font-medium">{step.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-slate">{step.detail}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-[1160px] flex-wrap justify-between gap-4 px-4 py-6 text-[13px] text-muted sm:px-8">
          <p>Fração · Projeto acadêmico de Técnicas de Amostragem, UFSM.</p>
          <Link href="/fontes" className="font-medium text-ink hover:text-brand">Fontes e dados simulados ›</Link>
        </div>
      </footer>
    </div>
  );
}
