import Link from "next/link";
import { AppListing } from "@/components/landing/app-listing";
import { HeroMap } from "@/components/landing/hero-map";
import { Logo } from "@/components/logo";
import { IBGE_YEARS } from "@/world/geography";
import { brl, compact, int, pct } from "@/lib/format";
import { getLandingFacts } from "@/lib/landing-facts";
import { PRODUCTS } from "@/world/products";
import { ANALYSIS_PERIOD, ANALYSIS_PERIOD_LABEL } from "@/world/period";

export default function Home() {
  const facts = getLandingFacts();

  return (
    <div className="overflow-x-clip">
      <Header />

      {/* Hero */}
      <section className="relative border-b border-line">
        <Frame className="grid min-h-[680px] items-center gap-6 pt-28 pb-16 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
          <div className="rise relative z-10">
            <p className="mb-8 text-[13px] text-slate">
              Listas de compras de {ANALYSIS_PERIOD_LABEL}:{" "}
              <span className="font-medium text-ink">
                {int(facts.lists)}
              </span>
            </p>
            <h1 className="text-[38px] leading-[1.08] font-medium tracking-[-0.035em] sm:text-[52px]">
              Conheça seu consumidor. Planeje onde crescer.
            </h1>
            <p className="mt-6 max-w-[540px] text-[18px] leading-relaxed text-slate">
              {compact(facts.users)} famílias gaúchas usam o Cestinha para montar suas listas de compras.
              Com esses dados, sua empresa acompanha quais marcas elas escolhem e avalia a expansão para outras cidades.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                href="/app/mapa"
                className="inline-flex h-11 items-center gap-1.5 rounded-md bg-ink px-5 text-[15px] font-medium text-white transition hover:bg-ink/85"
              >
                Ver a demonstração <span aria-hidden>›</span>
              </Link>
              <Link href="/precos" className="inline-flex h-11 items-center rounded-md border border-line bg-white px-5 text-[15px] font-medium text-ink hover:border-ink/30">
                Ofertas e preços
              </Link>
            </div>
          </div>
          <div className="relative -mx-4 aspect-square w-[calc(100%+2rem)] sm:mx-0 sm:w-full lg:-mr-16 lg:w-[calc(100%+4rem)]">
            <HeroMap className="absolute inset-0 h-full w-full" />
            <FloatingCard
              className="top-[8%] left-[0%] hidden sm:block"
              label="Base do Cestinha"
              value={`${compact(facts.users)} famílias`}
              note="toda a base entra nas estatísticas"
            />
            <FloatingCard
              className="right-[0%] bottom-[6%]"
              label="Café Reserva, 18 a 24 anos"
              value={facts.premiumByAge[0].value === null ? "Sem dados" : pct(facts.premiumByAge[0].value)}
              note="listaram a marca no período analisado"
            />
          </div>
        </Frame>
      </section>

      {/* Numbers */}
      <section className="bg-ink text-white">
        <Frame className="py-16">
          <dl className="grid grid-cols-2 gap-y-10 md:grid-cols-4">
            <Stat value={compact(facts.users)} label="famílias usando o app no RS" />
            <Stat value={compact(facts.lists)} label="listas de compras no período" />
            <Stat value={int(PRODUCTS.length)} label="categorias acompanhadas" />
            <Stat value={`${ANALYSIS_PERIOD.dias} dias`} label="período das listas analisadas" />
          </dl>
        </Frame>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="border-b border-line bg-canvas scroll-mt-16">
        <Frame className="py-24">
          <SectionTitle strong="Como funciona." soft="As listas do Cestinha são a base das análises." />
          <div className="mt-14 grid items-start gap-10 lg:grid-cols-[1fr_1.05fr]">
            <AppListing downloads={`${compact(facts.downloads)}+`} users={compact(facts.users)} />
            <ol className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
              <Step
                n="1"
                title="A família monta a lista no Cestinha"
                body="A lista registra os produtos, as marcas, as quantidades e o mercado onde a família pretende comprar."
              />
              <Step
                n="2"
                title="Toda a base entra nos resultados"
                body="Calculamos as estatísticas com as listas de todas as famílias do app."
              />
              <Step
                n="3"
                title="Sua empresa acompanha as estatísticas"
                body="Veja onde seus clientes estão, conheça o perfil deles e acompanhe a presença das marcas por cidade."
              />
            </ol>
          </div>
        </Frame>
      </section>

      {/* What you get */}
      <section id="dados" className="border-b border-line scroll-mt-16">
        <Frame className="py-24">
          <SectionTitle
            strong="O que a família planeja comprar, antes de entrar no mercado."
            soft="Veja alguns resultados da base do Cestinha."
          />
          <div className="mt-14 grid gap-4 lg:grid-cols-3">
            <Card title="Quem põe o café premium na lista" caption="Café Reserva, da Serra Azul, por faixa etária">
              <Bars rows={facts.premiumByAge} max={1} color="var(--color-brand)" />
            </Card>
            <Card title="Onde a lista vai ser comprada" caption="Famílias com ao menos uma lista para cada tipo de loja">
              <Bars rows={facts.stores} max={1} color="var(--color-s6)" />
            </Card>
            <Card title="Como a família compra" caption="Média entre as famílias do app">
              <div className="space-y-6">
                <Figure value={facts.ticket === null ? "Sem dados" : brl(facts.ticket)} label="média por família do valor planejado por lista" />
                <Figure value={facts.monthly === null ? "Sem dados" : pct(facts.monthly)} label="têm frequência de compra mensal" />
              </div>
            </Card>
          </div>
          <Link href="/app/resultados" className="mt-10 inline-flex items-center gap-1.5 text-[15px] font-medium text-brand hover:text-brand-strong">
            Abrir a demonstração da Serra Azul <span aria-hidden>›</span>
          </Link>
        </Frame>
      </section>

      <section id="expansao" className="border-b border-line bg-canvas scroll-mt-16">
        <Frame className="py-24">
          <p className="mb-4 text-[13px] font-medium text-brand">Estudo de expansão · Triagem exploratória</p>
          <SectionTitle
            strong="Em qual cidade vale pesquisar?"
            soft="O Cestinha ajuda a sugerir destinos. Uma pesquisa local é o próximo passo para avaliar o interesse."
          />
          <ol className="mt-12 grid divide-y divide-line overflow-hidden rounded-xl border border-line bg-white lg:grid-cols-3 lg:divide-x lg:divide-y-0">
            <Step
              n="1"
              title="Escolha o produto e o perfil"
              body="Consolidamos as listas de todas as cidades atendidas. Compare por zona ou explore perfis demográficos simulados."
            />
            <Step
              n="2"
              title="Selecione cidades para investigar"
              body={`Combinamos as taxas de listagem entre usuários urbanos e rurais da origem com a quantidade de domicílios dessas zonas no destino, segundo o Censo ${IBGE_YEARS.census}.`}
            />
            <Step
              n="3"
              title="Planeje uma pesquisa local"
              body="Na cidade escolhida, propomos uma pesquisa amostral que inclua também não usuários do app. Essa etapa ainda não foi realizada no MVP."
            />
          </ol>
        </Frame>
      </section>

      {/* CTA */}
      <section id="demo" className="scroll-mt-16">
        <Frame className="flex flex-col items-start justify-between gap-8 py-20 md:flex-row md:items-center">
          <div className="max-w-[580px]">
            <h2 className="text-[30px] leading-tight font-medium tracking-[-0.03em]">
              Em quais cidades o Café Reserva aparece mais?
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed text-slate">
              Explore o mapa de clientes da Serra Azul e compare os resultados entre cidades.
              A demonstração está aberta, sem cadastro.
            </p>
          </div>
          <Link
            href="/app/mapa"
            className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md bg-ink px-5 text-[15px] font-medium text-white transition hover:bg-ink/85"
          >
            Explorar a demonstração <span aria-hidden>›</span>
          </Link>
        </Frame>
      </section>

      <footer className="border-t border-line bg-canvas">
        <Frame className="flex flex-col gap-4 py-10 text-[13px] text-muted md:flex-row md:items-center md:justify-between">
          <Logo className="text-ink" />
          <Link href="/precos" className="font-medium text-ink hover:text-brand">Ofertas e preços</Link>
        </Frame>
      </footer>
    </div>
  );
}

function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <Frame className="flex h-16 items-center justify-between">
        <Link href="/" aria-label="Fração, página inicial">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-8 text-[14px] font-medium text-ink/80 md:flex">
          <a href="#como-funciona" className="hover:text-ink">
            O app
          </a>
          <a href="#dados" className="hover:text-ink">
            Estatísticas
          </a>
          <Link href="/precos" className="hover:text-ink">
            Preços
          </Link>
          <a href="#demo" className="hover:text-ink">
            Demonstração
          </a>
        </nav>
        <div className="flex items-center gap-2 text-[14px] font-medium">
          <Link href="/app/mapa" className="rounded-md px-3 py-1.5 text-ink/80 hover:text-ink">
            Entrar
          </Link>
          <a href="#demo" className="hidden rounded-md bg-ink px-3.5 py-1.5 text-white hover:bg-ink/85 sm:inline-block">
            Experimentar a demo
          </a>
        </div>
      </Frame>
    </header>
  );
}

/** Centered content column. */
function Frame({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1160px] px-4 sm:px-8">
      <div className={className}>{children}</div>
    </div>
  );
}

function SectionTitle({ strong, soft }: { strong: string; soft: string }) {
  return (
    <h2 className="max-w-[760px] text-[30px] leading-[1.15] font-medium tracking-[-0.03em] sm:text-[36px]">
      {strong} <span className="text-slate/80">{soft}</span>
    </h2>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <li className="p-8">
      <div className="tabular flex h-7 w-7 items-center justify-center rounded-full border border-line text-[13px] font-medium text-slate">
        {n}
      </div>
      <h3 className="mt-6 text-[17px] font-medium tracking-[-0.01em]">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-slate">{body}</p>
    </li>
  );
}

function Card({ title, caption, children }: { title: string; caption: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-white p-6">
      <h3 className="text-[17px] font-medium tracking-[-0.01em]">{title}</h3>
      <p className="mt-1 mb-6 text-[13px] text-muted">{caption}</p>
      {children}
    </div>
  );
}

function Bars({ rows, max, color }: { rows: { label: string; value: number | null }[]; max: number; color: string }) {
  return (
    <div className="space-y-4">
      {rows.map((r) => (
        <div key={r.label}>
          <div className="mb-1.5 flex items-baseline justify-between gap-3 text-[13px]">
            <span className="truncate text-slate">{r.label}</span>
            <span className="tabular shrink-0 font-medium">
              {r.value === null ? "Sem dados" : pct(r.value)}
            </span>
          </div>
          <div className="relative h-2.5 rounded-full bg-hairline">
            <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${((r.value ?? 0) / max) * 100}%`, background: color }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="tabular text-[30px] font-medium tracking-[-0.03em]">
        {value}
      </div>
      <div className="text-[14px] text-slate">{label}</div>
    </div>
  );
}

function FloatingCard({ label, value, note, className }: { label: string; value: string; note: string; className: string }) {
  return (
    <div className={`absolute z-10 rounded-lg border border-line bg-white/95 px-4 py-3 shadow-[0_12px_32px_-12px_rgba(11,31,51,0.25)] backdrop-blur ${className}`}>
      <div className="text-[12px] text-muted">{label}</div>
      <div className="tabular text-[20px] font-medium tracking-tight">{value}</div>
      <div className="text-[12px] text-slate">{note}</div>
    </div>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dt className="sr-only">{label}</dt>
      <dd className="tabular text-[32px] font-medium tracking-[-0.03em]">{value}</dd>
      <dd className="mt-1 text-[14px] text-white/60">{label}</dd>
    </div>
  );
}
