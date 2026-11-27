import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import StudyLayout from "./layout";
import StudyPage from "./page";

test("the study has one title and three entry points rather than a second set of experiments by method", () => {
  const html = renderToStaticMarkup(<StudyLayout><StudyPage /></StudyLayout>);
  expect(html.match(/<h1\b/g)).toHaveLength(1);
  expect(html).toContain("Playground de amostragem");
  expect(html).toContain('href="#playground"');
  expect(html).toContain('href="#comparacao"');
  expect(html).toContain('href="#limites"');
  expect(html).not.toContain('href="#aas"');
  expect(html).not.toContain('href="#ht"');
  expect(html).toContain("não representam todos os moradores");
});
