import type { Chunk } from "./types";

const STOP = new Set("a an the and or but of to in on at for with by from is are was were be it its this that what how did do does you your i my me he his garv".split(" "));
const K1 = 1.2;
const B = 0.75;

export function tokenize(s: string): string[] {
  return s.toLowerCase().replace(/[^a-z0-9$+%.\-\s]/g, " ").split(/\s+/)
    .map((t) => t.replace(/^[.\-]+|[.\-]+$/g, ""))
    .filter((t) => t.length > 1 && !STOP.has(t));
}

export type Bm25Index = { ids: string[]; tf: Map<string, number>[]; len: number[]; avg: number; df: Map<string, number> };

export function buildBm25(chunks: Chunk[]): Bm25Index {
  const tf: Map<string, number>[] = [];
  const df = new Map<string, number>();
  const len: number[] = [];
  for (const c of chunks) {
    const m = new Map<string, number>();
    const toks = tokenize(`${c.title} ${c.text}`);
    for (const t of toks) m.set(t, (m.get(t) ?? 0) + 1);
    for (const t of m.keys()) df.set(t, (df.get(t) ?? 0) + 1);
    tf.push(m);
    len.push(toks.length);
  }
  const avg = len.reduce((a, b) => a + b, 0) / Math.max(1, len.length);
  return { ids: chunks.map((c) => c.id), tf, len, avg, df };
}

export function searchBm25(index: Bm25Index, query: string, k = 8): { id: string; score: number }[] {
  const n = index.ids.length;
  const q = [...new Set(tokenize(query))];
  const scored = index.ids.map((id, i) => {
    let score = 0;
    for (const t of q) {
      const f = index.tf[i].get(t);
      if (!f) continue;
      const df = index.df.get(t)!;
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      score += idf * ((f * (K1 + 1)) / (f + K1 * (1 - B + (B * index.len[i]) / index.avg)));
    }
    return { id, score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
}
