import { beforeEach, describe, expect, it } from "vitest";
import { handleAsk } from "../src/lib/agent/handler";
import { resetGuard } from "../src/lib/agent/guard";
import { buildIndex } from "../scripts/build-index";
import type { LLM } from "../src/lib/agent/answer";

const req = (body: string) => new Request("http://x/api/ask", { method: "POST", body, headers: { "content-type": "application/json", "x-forwarded-for": "9.9.9.9, 10.0.0.1" } });
const llm: LLM = { draft: async () => { throw Object.assign(new Error("no key"), { status: 401 }); } };
beforeEach(() => resetGuard());

describe("handleAsk", () => {
  it("returns 400 for a malformed body", async () => {
    const idx = await buildIndex({});
    expect((await handleAsk(req("{nope"), idx, llm)).status).toBe(400);
    expect((await handleAsk(req(JSON.stringify({ q: "x" })), idx, llm)).status).toBe(400);
  });

  it("answers with a fallback quote when the model is unavailable", async () => {
    const idx = await buildIndex({});
    const res = await handleAsk(req(JSON.stringify({ question: "What does NONA do?" })), idx, llm);
    expect(res.status).toBe(200);
    expect((await res.json()).kind).toBe("fallback");
  });
});
