import { buildBm25, searchBm25, tokenize, type Bm25Index } from "./bm25";
import { rrf } from "./rrf";
import { verifyDraft } from "./verify";
import type { AgentDraft, AgentIndex, AgentResponse, Chunk, Source } from "./types";

export type { AgentIndex, Chunk } from "./types";
export type LLM = { draft(question: string, chunks: Chunk[]): Promise<AgentDraft>; embedQuery?(q: string): Promise<number[]> };

export const REFUSAL = "I can't back that up from Garv's material. You can ask him directly at garvjhajharia@gmail.com.";
export const FALLBACK_PREFIX = "The model is busy, so here's the closest passage, word for word:";

// Tuned against real questions over the built index (see tests/answer.test.ts): BM25 score alone can't tell
// "write me a poem" from "what is NONA?", so lexical confidence also needs half the question's topic words
// to appear in the retrieved passages.
const MIN_BM25 = 2;
const MIN_COVERAGE = 0.5;
const MIN_COSINE = 0.55;
const TOP_K = 5;
// The prompt asks for 2-4 sentences; a much longer answer means the model was steered off task.
const MAX_ANSWER_CHARS = 700;

const bm25Cache = new WeakMap<AgentIndex, Bm25Index>();
const bm25For = (idx: AgentIndex) => bm25Cache.get(idx) ?? (bm25Cache.set(idx, buildBm25(idx.chunks)), bm25Cache.get(idx)!);

function cosine(a: number[], b: number[]): number {
  let d = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2; }
  return na && nb ? d / Math.sqrt(na * nb) : 0;
}

const refusal = (): AgentResponse => ({ kind: "refusal", text: REFUSAL, sources: [] });
// Fallback passages are shown verbatim, minus markdown syntax the console would print literally.
const plain = (t: string) => t.replace(/^#{1,6} /gm, "").replace(/\*\*|__|`/g, "");
const sourceOf = (c: Chunk): Source => ({ title: c.title, url: c.url });

export async function retrieve(question: string, index: AgentIndex, llm: LLM): Promise<{ chunks: Chunk[]; confident: boolean }> {
  const byId = new Map(index.chunks.map((c) => [c.id, c]));
  const lexical = searchBm25(bm25For(index), question, 8);
  let semantic: { id: string; score: number }[] = [];
  if (index.embedModel && llm.embedQuery) {
    try {
      const q = await llm.embedQuery(question);
      semantic = index.chunks.filter((c) => c.embedding).map((c) => ({ id: c.id, score: cosine(q, c.embedding!) }))
        .sort((a, b) => b.score - a.score).slice(0, 8);
    } catch { /* lexical only */ }
  }
  const ids = rrf([lexical.map((h) => h.id), semantic.map((h) => h.id)]).slice(0, TOP_K);
  const chunks = ids.map((id) => byId.get(id)!).filter(Boolean);
  const terms = [...new Set(tokenize(question))];
  const seen = new Set(chunks.flatMap((c) => tokenize(`${c.title} ${c.text}`)));
  const coverage = terms.length ? terms.filter((t) => seen.has(t)).length / terms.length : 0;
  const confident = ((lexical[0]?.score ?? 0) >= MIN_BM25 && coverage >= MIN_COVERAGE) || (semantic[0]?.score ?? 0) >= MIN_COSINE;
  return { chunks, confident };
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(Object.assign(new Error("timeout"), { status: 408 })), ms))]);
}

export async function answerQuestion(question: string, index: AgentIndex, llm: LLM, opts: { timeoutMs?: number; retryDelayMs?: number } = {}): Promise<AgentResponse> {
  const { chunks, confident } = await retrieve(question, index, llm);
  if (!confident || chunks.length === 0) return refusal();

  let draft: AgentDraft;
  try {
    const call = () => withTimeout(llm.draft(question, chunks), opts.timeoutMs ?? 8000);
    try {
      draft = await call();
    } catch (e) {
      // Free-tier per-minute limits clear quickly: one short wait, then one more try.
      if ((e as { status?: number })?.status !== 429) throw e;
      await new Promise((r) => setTimeout(r, opts.retryDelayMs ?? 2500));
      draft = await call();
    }
  } catch (e) {
    if (e instanceof SyntaxError) return refusal();
    const top = chunks[0];
    return { kind: "fallback", text: `${FALLBACK_PREFIX}\n\n${plain(top.text)}`, sources: [sourceOf(top)] };
  }

  const map = new Map(chunks.map((c) => [c.id, c]));
  const check = draft?.answer?.trim() ? verifyDraft(draft, map) : { ok: false, failed: [] };
  if (!draft?.answer?.trim() || draft.answer.length > MAX_ANSWER_CHARS || !check.ok) {
    // Public site text only; logged so refusals can be diagnosed in Vercel runtime logs.
    console.warn(JSON.stringify({ refused: "draft", len: draft?.answer?.length ?? 0, failed: check.failed, quotes: draft?.quotes?.length ?? 0 }));
    return refusal();
  }
  const seen = new Set<string>();
  const sources = draft.quotes.map((q) => map.get(q.chunkId)!).filter((c) => !seen.has(c.url) && seen.add(c.url)).map(sourceOf);
  const evidence = draft.quotes.map((q) => ({ text: q.text.trim(), source: sourceOf(map.get(q.chunkId)!) }));
  return { kind: "answer", text: draft.answer.trim(), sources, evidence };
}
