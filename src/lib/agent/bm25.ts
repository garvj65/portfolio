import type { Chunk } from "./types";

// Function words, question words and contraction tails carry no topic; "garv" is in every doc.
const STOP = new Set(("a an the and or but of to in on at for with by from as is are was were be been it its this that these those " +
  "what whats how did do does done you your yours i my me he his him she her they them we us our who whom where when which why " +
  "can could would should will shall may might about tell know please any some there here than then so if not no yes " +
  "ve ll re s t d m garv garvs").split(" "));
const K1 = 1.2;
const B = 0.75;

// Light suffix stripping so "studied"/"study" and "tests"/"test" meet.
function stem(t: string): string {
  if (t.length > 4 && /(ies|ied)$/.test(t)) return t.slice(0, -3) + "y";
  if (t.length > 5 && t.endsWith("ing")) return t.slice(0, -3);
  if (t.length > 4 && t.endsWith("ed")) return t.slice(0, -2);
  if (t.length > 3 && t.endsWith("s") && !t.endsWith("ss")) return t.slice(0, -1);
  return t;
}

export function tokenize(s: string): string[] {
  return s.toLowerCase().replace(/[^a-z0-9$+%.\-\s]/g, " ").split(/\s+/)
    .map((t) => t.replace(/^[.\-]+|[.\-]+$/g, ""))
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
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
