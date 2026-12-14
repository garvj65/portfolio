import { answerQuestion, type LLM } from "./answer";
import { checkRequest } from "./guard";
import type { AgentIndex } from "./types";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export async function handleAsk(request: Request, index: AgentIndex, llm: LLM): Promise<Response> {
  let question: unknown;
  try {
    question = ((await request.json()) as { question?: unknown }).question;
  } catch {
    return json({ error: "Send JSON like {\"question\": \"...\"}." }, 400);
  }
  if (typeof question !== "string") return json({ error: "Send JSON like {\"question\": \"...\"}." }, 400);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const gate = checkRequest(ip, question, Date.now());
  if (!gate.ok) return json(gate.response);
  return json(await answerQuestion(question.trim(), index, llm));
}
