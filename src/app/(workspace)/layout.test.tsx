import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import WorkspaceLayout from "./layout";
import SourcesPage from "./fontes/page";
import ExpansionMethodologyPage from "./avancado/page";
import CestinhaStudyLayout from "./estudo-cestinha/layout";

const route = vi.hoisted(() => ({ pathname: "/fontes" }));
vi.mock("next/navigation", () => ({ usePathname: () => route.pathname }));

test.each([
  { path: "/fontes", content: <SourcesPage /> },
  { path: "/avancado", content: <ExpansionMethodologyPage /> },
  { path: "/estudo-cestinha", content: <CestinhaStudyLayout><p>Conteúdo do estudo</p></CestinhaStudyLayout> },
])("$path keeps the shared sidebar and one main content area", ({ path, content }) => {
  route.pathname = path;
  const html = renderToStaticMarkup(<WorkspaceLayout>{content}</WorkspaceLayout>);
  expect(html.match(/aria-label="Menu principal"/g)).toHaveLength(1);
  expect(html.match(/aria-label="Documentação e estudos"/g)).toHaveLength(1);
  expect(html.match(/<main\b/g)).toHaveLength(1);
  expect(html).toContain('aria-current="page"');
  expect(html).toContain('href="/app/resultados"');
  expect(html).toContain('href="/app/mapa"');
  expect(html).toContain('href="/app/expansao"');
});
