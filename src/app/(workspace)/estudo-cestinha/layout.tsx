import type { Metadata } from "next";
import { METHOD_SOURCES } from "@/world/sources";

export const metadata: Metadata = { title: "Playground de amostragem · Fração" };

const SECTIONS = [
  ["playground", "Playground"],
  ["comparacao", "Comparação"],
  ["limites", "Limites"],
];

export default function CestinhaStudyLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-8">
      <header className="sticky top-0 z-10 border-b border-line bg-white/90 backdrop-blur">
        <div className="flex h-14 items-center">
          <nav aria-label="Seções do estudo" className="flex min-w-0 flex-1 gap-4 overflow-x-auto text-[13px] font-medium whitespace-nowrap text-slate">
            {SECTIONS.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="hover:text-ink">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <div>
        <h1 className="max-w-[760px] text-[34px] leading-[1.1] font-medium tracking-[-0.035em] sm:text-[42px]">
          Playground de amostragem
        </h1>
        <p className="mt-5 max-w-[760px] text-[15px] leading-relaxed text-slate">
          Sorteie domicílios do Cestinha e veja como uma amostra estima o comportamento da base.
          Os dados são simulados; os resultados não representam todos os moradores de uma cidade.
        </p>
        <div className="mt-8">{children}</div>
        <footer className="mt-16 border-t border-line pt-6 text-[13px] text-muted">
          {METHOD_SOURCES.map((source) => (
            <p key={source.name}>{source.name} · {source.publisher}. {source.usedFor}</p>
          ))}
        </footer>
      </div>
    </div>
  );
}
