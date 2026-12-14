import type { AgentDraft, Chunk, Quote } from "./types";

const MIN_WORDS = 6;

export function normalize(s: string): string {
  return s.normalize("NFKC")
    .replace(/[‘’‛′]/g, "'")
    .replace(/[“”‟″]/g, '"')
    .replace(/[–—−]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/(\.\.\.|…)$/, "")
    .trim()
    .toLowerCase();
}

export function verifyDraft(draft: AgentDraft, chunks: Map<string, Chunk>): { ok: boolean; failed: Quote[] } {
  if (!draft.quotes?.length) return { ok: false, failed: [] };
  const failed = draft.quotes.filter((q) => {
    const c = chunks.get(q.chunkId);
    const nq = normalize(q.text);
    return !c || nq.split(" ").length < MIN_WORDS || !normalize(c.text).includes(nq);
  });
  return { ok: failed.length === 0, failed };
}
