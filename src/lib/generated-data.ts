import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";

const cache = new Map<string, { modified: number; size: number; contents: unknown }>();

/** Reads a snapshot and refreshes the cached JSON when the file changes. Missing files require the data script. */
export function readGeneratedJson<T>(path: string): T {
  try {
    if (!path.startsWith("public/data/") && !path.startsWith("data/generated/")) throw new Error("Caminho fora dos diretórios de dados gerados.");
    // Literal roots keep Next's file tracing scoped to generated data instead of the whole project.
    const stats = path.startsWith("public/data/")
      ? statSync(join(process.cwd(), "public/data", path.slice("public/data/".length)))
      : statSync(join(process.cwd(), "data/generated", path.slice("data/generated/".length)));
    const cached = cache.get(path);
    if (cached && cached.modified === stats.mtimeMs && cached.size === stats.size) return cached.contents as T;
    const bytes = path.startsWith("public/data/")
      ? readFileSync(join(process.cwd(), "public/data", path.slice("public/data/".length)))
      : readFileSync(join(process.cwd(), "data/generated", path.slice("data/generated/".length)));
    const contents = JSON.parse((path.endsWith(".gz") ? gunzipSync(bytes) : bytes).toString("utf8"));
    cache.set(path, { modified: stats.mtimeMs, size: stats.size, contents });
    return contents as T;
  } catch (error) {
    throw new Error(`Não foi possível carregar ${path}. Execute pnpm data:cestinha antes de iniciar o app.`, { cause: error });
  }
}
