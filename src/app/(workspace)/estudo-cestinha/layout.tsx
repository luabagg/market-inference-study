import type { Metadata } from "next";
import { METHOD_SOURCES } from "@/mundo/sources";

export const metadata: Metadata = { title: "Estudo dos usuários do Cestinha · Fração" };

const SECTIONS = [
  ["dados", "Dados"],
  ["aas", "AAS"],
  ["aes", "Estratificada"],
  ["as", "Sistemática"],
  ["ht", "Horvitz–Thompson"],
  ["comparacao", "Comparação"],
  ["vies", "Viés"],
  ["laboratorio", "Laboratório"],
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
          Estudo dos usuários do Cestinha.
        </h1>
        <p className="mt-5 max-w-[760px] text-[15px] leading-relaxed text-slate">
          Exercícios de amostragem aleatória simples, sistemática e estratificada dentro da base do app.
          Usamos os resultados conhecidos para comparar os métodos. Este estudo é independente da estimativa de expansão.
        </p>
        <div className="mt-16">{children}</div>
        <footer className="mt-16 border-t border-line pt-6 text-[13px] text-muted">
          {METHOD_SOURCES.map((source) => (
            <p key={source.name}>{source.name} · {source.publisher}. {source.usedFor}</p>
          ))}
        </footer>
      </div>
    </div>
  );
}
