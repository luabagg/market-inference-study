import { gzipSync } from "node:zlib";
import { afterEach, expect, test, vi } from "vitest";
import { loadGeneratedJson } from "./load-generated";

afterEach(() => vi.unstubAllGlobals());

test("compressed snapshots are decoded and reused when returning to a category", async () => {
  const payload = [{ municipality: 1, lon: -51, lat: -30, lists: 4 }];
  const fetch = vi.fn(async () => new Response(new Uint8Array(gzipSync(JSON.stringify(payload)))));
  vi.stubGlobal("fetch", fetch);
  expect(await loadGeneratedJson("/test/cafe.json.gz")).toEqual(payload);
  expect(await loadGeneratedJson("/test/cafe.json.gz")).toEqual(payload);
  expect(fetch).toHaveBeenCalledTimes(1);
});

test("failed downloads can be retried instead of permanently caching the error", async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(new Response(new Uint8Array(gzipSync("[]"))));
  vi.stubGlobal("fetch", fetch);
  await expect(loadGeneratedJson("/test/retry.json.gz")).rejects.toThrow("404");
  await expect(loadGeneratedJson("/test/retry.json.gz")).resolves.toEqual([]);
  expect(fetch).toHaveBeenCalledTimes(2);
});
