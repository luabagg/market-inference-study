import type { Metadata } from "next";

export const metadata: Metadata = { title: "Demonstração · Fração" };

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return children;
}
