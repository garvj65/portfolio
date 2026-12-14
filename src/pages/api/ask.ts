import type { APIRoute } from "astro";
import index from "../../generated/agent-index.json";
import { geminiLLM } from "../../lib/agent/gemini";
import { handleAsk } from "../../lib/agent/handler";
import type { AgentIndex } from "../../lib/agent/types";

export const prerender = false;

const llm = geminiLLM(
  process.env.GEMINI_API_KEY,
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001",
);

export const POST: APIRoute = ({ request }) => handleAsk(request, index as AgentIndex, llm);
