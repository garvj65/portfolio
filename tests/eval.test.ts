import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { buildIndex } from "../scripts/build-index";
import { retrieve, type AgentIndex } from "../src/lib/agent/answer";

type Case = { id: string; q: string; expect: "answer" | "refuse"; docs?: string[]; class?: string };
const cases: Case[] = JSON.parse(readFileSync("eval/agent-eval.json", "utf8"));
const noLLM = { draft: async () => ({ answer: "", quotes: [] }) };
let index: AgentIndex;
beforeAll(async () => { index = await buildIndex({}); });

// Keyword-only floor that runs in CI without an API key; the live run (with embeddings + Gemini) is recorded on /work/agent.
describe("agent eval (retrieval, no API key)", () => {
  it("finds a correct source in the top 5 for at least 21 of 22 answerable questions", async () => {
    const answerable = cases.filter((c) => c.expect === "answer");
    const misses: string[] = [];
    for (const c of answerable) {
      const { chunks, confident } = await retrieve(c.q, index, noLLM);
      if (!confident || !chunks.some((ch) => c.docs!.includes(ch.docId))) misses.push(`${c.id} ${c.q}`);
    }
    expect(answerable).toHaveLength(22);
    expect(misses.length, misses.join("\n")).toBeLessThanOrEqual(1);
  });

  it("refuses every off-topic question before calling the model", async () => {
    for (const c of cases.filter((c) => c.class === "off-topic")) {
      expect((await retrieve(c.q, index, noLLM)).confident, c.q).toBe(false);
    }
  });
});
