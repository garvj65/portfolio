import { describe, expect, it } from "vitest";
import { buildIndex } from "../scripts/build-index";
import { forbiddenHits } from "./helpers";

describe("buildIndex", () => {
  it("chunks work, notes and sources with linkable urls and no forbidden terms", async () => {
    const idx = await buildIndex({});
    expect(idx.embedModel).toBeNull();
    const docIds = new Set(idx.chunks.map((c) => c.docId));
    for (const d of ["work/citerag", "work/quant", "notes/backtest-on-noise", "sources/about", "sources/resume", "sources/readme-citerag"]) expect(docIds).toContain(d);
    for (const c of idx.chunks) {
      expect(c.url, c.id).toMatch(/^(\/|https:\/\/github\.com\/garvj65\/)/);
      expect(forbiddenHits(c.text), c.id).toEqual([]);
      expect(c.text, c.id).not.toMatch(/\[\]\(|!\[|<\/?[a-z]+[ >]/);
    }
  });

  it("attaches embeddings when an embed function is given", async () => {
    const idx = await buildIndex({ embed: async (texts) => texts.map(() => [1, 0]), embedModel: "fake" });
    expect(idx.embedModel).toBe("fake");
    expect(idx.chunks.every((c) => c.embedding?.length === 2)).toBe(true);
  });

  it("waits and retries when the embedding API rate-limits a batch", async () => {
    let calls = 0;
    const waits: number[] = [];
    const embed = async (texts: string[]) => {
      calls++;
      if (calls === 2) throw Object.assign(new Error("429 quota"), { status: 429 });
      return texts.map(() => [1, 0]);
    };
    const idx = await buildIndex({ embed, embedModel: "fake", sleep: async (ms) => { waits.push(ms); } });
    expect(idx.embedModel).toBe("fake");
    expect(idx.chunks.every((c) => c.embedding?.length === 2)).toBe(true);
    expect(waits.some((ms) => ms >= 30_000)).toBe(true);
  });

  it("falls back to BM25-only when embedding throws", async () => {
    const idx = await buildIndex({ embed: async () => { throw new Error("boom"); }, embedModel: "fake", sleep: async () => {} });
    expect(idx.embedModel).toBeNull();
    expect(idx.chunks.every((c) => c.embedding === undefined)).toBe(true);
  });
});
