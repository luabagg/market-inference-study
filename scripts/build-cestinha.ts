import { existsSync } from "node:fs";
import { mkdir, writeFile, rename } from "node:fs/promises";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { dirname } from "node:path";
import { parseArgs } from "node:util";

registerHooks({
  resolve(specifier, context, nextResolve) {
    let target = specifier.startsWith("@/") ? new URL(`../src/${specifier.slice(2)}`, import.meta.url).href : specifier;
    if (target.startsWith("file:") || target.startsWith(".")) {
      const url = new URL(target, context.parentURL ?? import.meta.url);
      if (!/\.[a-z]+$/i.test(url.pathname)) {
        target = existsSync(fileURLToPath(url) + ".ts") ? url.href + ".ts" : url.href + "/index.ts";
      }
    }
    return nextResolve(target, context);
  },
  load(url, context, nextLoad) {
    return nextLoad(url, url.endsWith(".json") ? { ...context, importAttributes: { type: "json" } } : context);
  },
});

const { PopulationGenerator } = await import("@/world/generator/generator");
const { consolidateConsumers } = await import("@/world/generator/consolidation");
const { BEHAVIORS, POPULATION_SEED, STATE_HOUSEHOLDS } = await import("@/world/population");
const { ORGANIZATION, PRODUCTS } = await import("@/world/products");
const { REGIONS } = await import("@/world/geography");
const { getProductCustomers } = await import("@/lib/consumption");
const { buildDashboardData } = await import("@/lib/dashboard-data");
const { buildLandingFacts } = await import("@/lib/landing-facts");
type Tier = import("@/world/products").Tier;

const { values } = parseArgs({ options: {
  cenario: { type: "string", default: "serra" },
  regioes: { type: "string" },
  arquivar: { type: "boolean", default: false },
} });
const scenario = values.cenario;
if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(scenario)) throw new Error("Use letras minúsculas, números e hífens no nome do cenário.");
const regions = [...new Set(values.regioes === undefined ? ORGANIZATION.regionCodes : values.regioes.split(",").map((code) => code.trim()))];
if (!regions.length || regions.some((code) => !REGIONS[code])) {
  throw new Error(`Regiões inválidas. Opções: ${Object.entries(REGIONS).map(([code, name]) => `${code} (${name})`).join(", ")}`);
}

const save = async (path: string, contents: unknown) => {
  const json = JSON.stringify(contents);
  const bytes = path.endsWith(".gz") ? gzipSync(json) : json;
  const archive = path.replace(/^(data\/generated|public\/data)\//, `$1/scenarios/${scenario}/`);
  for (const target of values.arquivar ? [archive] : [archive, path]) {
    await mkdir(dirname(target), { recursive: true });
    const temporary = `${target}.tmp`;
    await writeFile(temporary, bytes);
    await rename(temporary, target);
  }
  console.log(`${archive}: ${(Buffer.byteLength(bytes) / 1024 / 1024).toFixed(2)} MB`);
};

const started = performance.now();
const { cadastros, listas } = BEHAVIORS.reduce(
  (generator, behavior) => generator.addBehavior(behavior),
  new PopulationGenerator({ semente: POPULATION_SEED, tamanho: STATE_HOUSEHOLDS, regioesAtendidas: regions }),
).generate();
const state = consolidateConsumers(cadastros, listas);
const users = state.filter((user) => user.usesApp);
await mkdir("data/generated", { recursive: true });
await mkdir("public/data/maps", { recursive: true });

await save("data/generated/cestinha.json.gz", {
  seed: POPULATION_SEED,
  scenario,
  companyRegions: regions,
  cadastros,
  listas: Object.fromEntries(Object.entries(listas).map(([key, value]) => [key, typeof value === "number" ? value : Array.from(value)])),
});
await save("public/data/population.json.gz", state);
const dashboard = buildDashboardData(users, regions, scenario, state);
await save("data/generated/dashboard.json", dashboard);
await save("public/data/company.json.gz", dashboard.company);
await save("data/generated/landing.json", buildLandingFacts(users));
for (const product of PRODUCTS) {
  const customers = getProductCustomers(users, product.id);
  await save(`public/data/maps/${product.id}.json.gz`, customers.map(({ municipality, lon, lat, lists }) => ({ municipality, lon, lat, lists })));
}

const tierByCode: Tier[] = ["premium", "premium", "popular", "outra"];
const examples = Array.from({ length: 12 }, (_, pick) => {
  const consumer = users[(pick * 7919) % users.length];
  const start = listas.consumidor.indexOf(consumer.id);
  return {
    cadastro: cadastros[consumer.id],
    consumer,
    lists: Array.from({ length: consumer.lists }, (_, offset) => {
      const row = start + offset;
      return {
        day: listas.dia[row], value: listas.valor[row], store: listas.loja[row],
        items: PRODUCTS.flatMap((product, column) => {
          const index = row * PRODUCTS.length + column;
          const code = listas.item[index];
          return code === 0 ? [] : [{ product: product.id, tier: tierByCode[code], units: listas.unidades[index] }];
        }),
      };
    }),
  };
});
await save("public/data/app-examples.json.gz", examples);
console.log(`${cadastros.length} domicílios, ${users.length} usuários do app, ${listas.quantidade} listas. ${(performance.now() - started).toFixed(0)} ms.`);
console.log(`Cenário ${scenario}: ${regions.map((code) => REGIONS[code]).join(", ")}. ${values.arquivar ? "Arquivado; o cenário ativo não foi alterado." : "Cenário ativo atualizado. Reinicie o servidor para recarregar os arquivos."}`);
