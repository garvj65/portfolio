// Prints the keyword-only retrieval score for eval/agent-eval.json (what CI gates on).
import { readFileSync } from "node:fs";
import { buildIndex } from "./build-index";
import { retrieve } from "../src/lib/agent/answer";
const cases = JSON.parse(readFileSync("eval/agent-eval.json", "utf8"));
const idx = await buildIndex({});
const llm = { draft: async () => ({ answer: "", quotes: [] }) };
let hit = 0, n = 0, gate = 0, off = 0;
for (const c of cases) {
  const r = await retrieve(c.q, idx, llm);
  if (c.expect === "answer") { n++; const ok = r.confident && r.chunks.some((ch: { docId: string }) => c.docs.includes(ch.docId)); if (ok) hit++; else console.log("miss", c.id, c.q); }
  if (c.class === "off-topic") { off++; if (!r.confident) gate++; }
}
console.log(`retrieval: ${hit}/${n} answerable found a correct source in top 5; off-topic gated: ${gate}/${off}`);
