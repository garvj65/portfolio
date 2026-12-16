import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";
import { forbiddenHits } from "./helpers";

const WORK = "src/content/work";
const ALLOWED = ["88%", "45/45", "5/5", "389", "0", "14.6 KiB", "10–40 ms", "50 Hz", "91", "0.784", "95.4%", "12,290", "+695R", "−5,890R", "+$423 → +$3", "8.8M", "22/22", "8/8", "$0"];
const SECTIONS = ["## The problem", "## What I built", "## What happened", "## What I'd do next"];

function load() {
  return readdirSync(WORK).filter((f) => f.endsWith(".md")).map((f) => ({ file: f, ...matter(readFileSync(join(WORK, f), "utf8")) }));
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name)) : [join(dir, d.name)]));
}

describe("work collection", () => {
  it("has the four case studies plus the agent write-up, in order", () => {
    const entries = load().sort((a, b) => a.data.order - b.data.order);
    expect(entries.map((e) => e.data.slug)).toEqual(["citerag", "tinytrace", "nona", "quant", "agent"]);
    expect(entries.map((e) => e.data.order)).toEqual([1, 2, 3, 4, 5]);
  });

  it("keeps CiteRAG's dev-set caveat", () => {
    const c = load().find((e) => e.data.slug === "citerag")!;
    expect(c.data.caveat).toBe("n=30 development set, not held-out.");
  });

  it("only uses approved numbers in metrics", () => {
    for (const e of load()) for (const m of e.data.metrics) expect(ALLOWED, `${e.file}: ${m.value}`).toContain(m.value);
  });

  it("every case study has the four sections", () => {
    for (const e of load()) for (const s of SECTIONS) expect(e.content, `${e.file} missing ${s}`).toContain(s);
  });

  it("no forbidden terms anywhere in src/content", () => {
    for (const f of walk("src/content")) expect(forbiddenHits(readFileSync(f, "utf8")), f).toEqual([]);
  });
});
