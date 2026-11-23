"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/logo";
import { ORGANIZATION } from "@/world/products";

const NAV = [
  { href: "/app/resultados", label: "Resultados", icon: "M3 13h4v8H3zM10 8h4v13h-4zM17 3h4v18h-4z" },
  { href: "/app/mapa", label: "Mapa", icon: "M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zm0 0v14m6-12v14" },
  { href: "/app/expansao", label: "Expansão", icon: "M4 18 10 12l4 4 6-12M14 4h6v6" },
];

const SUPPORT_NAV = [
  { href: "/estudo-cestinha", label: "Playground de amostragem" },
  { href: "/fontes", label: "Fontes dos dados" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-canvas">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <div className="border-b border-line bg-sample-soft px-4 py-2 text-center text-[12px] text-ink/80 sm:px-8">
            Demonstração com dados simulados · <Link href="/fontes" className="underline underline-offset-2">Ver fontes</Link>
          </div>
          <main className="mx-auto max-w-[1280px] px-4 py-6 sm:px-8 sm:py-8">{children}</main>
        </div>
    </div>
  );
}

function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        className="fixed right-3 bottom-3 z-40 rounded-full bg-ink px-4 py-2.5 text-[13px] font-medium text-white shadow-lg lg:hidden"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        {open ? "Fechar menu" : "Menu"}
      </button>
      <aside
        className={`fixed inset-y-0 left-0 z-30 flex w-[264px] flex-col border-r border-line bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-16 items-center px-5">
          <Link href="/" aria-label="Voltar ao site">
            <Logo />
          </Link>
        </div>
        <OrganizationCard />
        <nav aria-label="Menu principal" className="mt-4 space-y-0.5 px-3">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-[14px] font-medium transition ${active ? "bg-brand-soft text-brand-strong" : "text-slate hover:bg-canvas hover:text-ink"}`}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden>
                  <path d={item.icon} />
                </svg>
                {item.label}
              </Link>
            );
          })}
        </nav>
        <nav aria-label="Documentação e estudos" className="mt-auto space-y-2 border-t border-line p-5 text-[12px] leading-relaxed">
          <details open={SUPPORT_NAV.some((item) => pathname === item.href) || undefined}>
            <summary className="cursor-pointer font-medium text-ink">Estudos e fontes</summary>
            <div className="mt-3 space-y-3">
              {SUPPORT_NAV.map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                  aria-current={pathname === item.href ? "page" : undefined}
                  className={`block font-medium hover:text-brand ${pathname === item.href ? "text-brand" : "text-ink"}`}>
                  {item.label} ›
                </Link>
              ))}
            </div>
          </details>
        </nav>
      </aside>
    </>
  );
}

function OrganizationCard() {
  return (
    <div className="px-3">
      <div className="flex items-center gap-3 rounded-lg border border-line px-3 py-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#eaf0fa] text-[#28528c]" aria-hidden>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <path d="m3 21 8-14 5 9 3-5 6 10H3Z" fill="currentColor" />
            <path d="m8.5 11.5 2.5-4.5 3 5.5-3-1.5-2.5.5Z" fill="white" />
          </svg>
        </div>
        <span className="text-[14px] leading-snug font-medium">{ORGANIZATION.name}</span>
      </div>
    </div>
  );
}
