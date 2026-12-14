import { describe, expect, it } from "vitest";
import { chunkDoc } from "../src/lib/agent/chunk";
import { buildBm25, searchBm25 } from "../src/lib/agent/bm25";
import { rrf } from "../src/lib/agent/rrf";
import { normalize, verifyDraft } from "../src/lib/agent/verify";
import type { Chunk } from "../src/lib/agent/types";

const doc = {
  id: "notes/noise",
  title: "Noise",
  url: "/notes/noise",
  markdown: "# Intro\n\nBefore trusting any strategy, I run its backtests on random data where no edge can exist.\n\n## Candles\n\nA candle only gives you 4 prices, so stops that bounce inside a candle never trigger.\n\n## Ticks\n\nSame 900 random trades, re-run tick by tick: +$423 became +$3, so the profit was the bug.",
};

describe("chunkDoc", () => {
  it("splits on headings with stable ids and a size cap", () => {
    const a = chunkDoc(doc);
    expect(a.length).toBeGreaterThanOrEqual(3);
    expect(a.every((c) => c.text.length <= 900)).toBe(true);
    expect(a.map((c) => c.id)).toEqual(chunkDoc(doc).map((c) => c.id));
    expect(a[0].id).toBe("notes/noise#0");
    expect(a.every((c) => c.url === "/notes/noise" && c.title === "Noise")).toBe(true);
  });

  it("splits a long section into several chunks under the cap", () => {
    const long = { ...doc, markdown: "## Big\n\n" + Array.from({ length: 30 }, (_, i) => `Paragraph ${i} ` + "word ".repeat(30)).join("\n\n") };
    const a = chunkDoc(long, 400);
    expect(a.length).toBeGreaterThan(3);
    expect(a.every((c) => c.text.length <= 400)).toBe(true);
  });

  it("never leaves a title-only scrap as its own chunk", () => {
    const d = { ...doc, markdown: "NONA README\n\n# NONA\n\n**Your phone is the controller.** NONA turns an Android phone into a low-latency game controller for Windows." };
    const a = chunkDoc(d);
    expect(a.every((c) => c.text.length >= 80)).toBe(true);
    expect(a[0].text).toContain("NONA README");
  });
});

describe("bm25", () => {
  it("ranks the tick-by-tick chunk first for a tick question", () => {
    const chunks = chunkDoc(doc);
    const hits = searchBm25(buildBm25(chunks), "re-run tick by tick");
    expect(chunks.find((c) => c.id === hits[0].id)!.text).toContain("tick by tick");
  });

  it("returns nothing for a query with no shared terms", () => {
    expect(searchBm25(buildBm25(chunkDoc(doc)), "poem about the sea")).toEqual([]);
  });
});

describe("rrf", () => {
  it("fuses rankings by reciprocal rank", () => {
    expect(rrf([["a", "b"], ["b", "c"]])).toEqual(["b", "a", "c"]);
  });
});

describe("verifyDraft", () => {
  const chunk: Chunk = { id: "n#2", docId: "n", title: "N", url: "/n", text: 'Same 900 random trades, re-run tick by tick: +$423 became +$3. It\'s "real".' };
  const map = new Map([[chunk.id, chunk]]);

  it("normalizes quotes, dashes, whitespace and trailing ellipsis", () => {
    expect(normalize("  It’s  “real”…  ")).toBe('it\'s "real"');
  });

  it("passes a quote with curly quotes, double spaces and a trailing ellipsis", () => {
    const r = verifyDraft({ answer: "x", quotes: [{ chunkId: "n#2", text: "Same 900  random trades, re-run tick by tick…" }] }, map);
    expect(r).toEqual({ ok: true, failed: [] });
  });

  it("fails when one word is changed", () => {
    const q = { chunkId: "n#2", text: "Same 900 random trades, re-run candle by candle" };
    expect(verifyDraft({ answer: "x", quotes: [q] }, map)).toEqual({ ok: false, failed: [q] });
  });

  it("fails with no quotes, an unknown chunk, or a quote under 6 words", () => {
    expect(verifyDraft({ answer: "x", quotes: [] }, map).ok).toBe(false);
    expect(verifyDraft({ answer: "x", quotes: [{ chunkId: "zz", text: "Same 900 random trades, re-run tick" }] }, map).ok).toBe(false);
    expect(verifyDraft({ answer: "x", quotes: [{ chunkId: "n#2", text: "tick by tick" }] }, map).ok).toBe(false);
  });
});
