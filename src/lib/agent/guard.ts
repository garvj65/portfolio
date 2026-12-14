import type { AgentResponse } from "./types";

export const LIMITED = "That's the limit for now. Try again in an hour, or email garvjhajharia@gmail.com.";
const PER_HOUR = 12;
const HOUR = 3_600_000;
const hits = new Map<string, number[]>();

export function resetGuard() { hits.clear(); }

export function checkRequest(ip: string, question: string, now: number): { ok: true } | { ok: false; response: AgentResponse } {
  const q = question.trim();
  if (q.length < 3 || q.length > 300) {
    return { ok: false, response: { kind: "refusal", text: "Ask a question between 3 and 300 characters.", sources: [] } };
  }
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < HOUR);
  if (recent.length >= PER_HOUR) {
    hits.set(ip, recent);
    return { ok: false, response: { kind: "limited", text: LIMITED, sources: [] } };
  }
  recent.push(now);
  hits.set(ip, recent);
  return { ok: true };
}
