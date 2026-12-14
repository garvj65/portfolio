import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("package scripts", () => {
  it("generates the agent index before dev and build, so a fresh clone runs", () => {
    const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
    expect(scripts.predev).toBe("tsx scripts/build-index.ts");
    expect(scripts.build).toMatch(/^tsx scripts\/build-index\.ts && astro build$/);
  });
});
