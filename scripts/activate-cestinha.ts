import { copyFile, cp, readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const scenario = process.argv[2];
if (!scenario || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(scenario)) {
  throw new Error("Uso: pnpm data:scenario nome-do-cenario");
}
const source = join("data/generated/scenarios", scenario);
const dashboard = JSON.parse(await readFile(join(source, "dashboard.json"), "utf8"));
if (dashboard.company.scenario !== scenario) throw new Error("O nome do cenário não corresponde ao arquivo.");
for (const filename of await readdir(source)) {
  if (/\.json(?:\.gz)?$/.test(filename)) await copyFile(join(source, filename), join("data/generated", filename));
}
await cp(join("public/data/scenarios", scenario), "public/data", { recursive: true });
console.log(`Cenário ativo: ${scenario} (${dashboard.company.regionLabels.join(", ")}). Reinicie o servidor e recarregue a página; em produção, refaça o build.`);
