import { writeFileSync, unlinkSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { expect, test } from "vitest";
import { readGeneratedJson } from "./generated-data";

test("replacing a generated scenario invalidates cached server data without generating anything", () => {
  const path = `data/generated/read-cache-${randomUUID()}.json`;
  try {
    writeFileSync(path, '{"scenario":"serra"}');
    expect(readGeneratedJson(path)).toEqual({ scenario: "serra" });
    writeFileSync(path, '{"scenario":"porto-alegre"}');
    expect(readGeneratedJson(path)).toEqual({ scenario: "porto-alegre" });
  } finally {
    unlinkSync(path);
  }
});
