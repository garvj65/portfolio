export type Chunk = { id: string; docId: string; title: string; url: string; text: string; embedding?: number[] };
export type Quote = { chunkId: string; text: string };
export type AgentDraft = { answer: string; quotes: Quote[] };
export type AgentIndex = { builtAt: string; embedModel: string | null; chunks: Chunk[] };
export type Source = { title: string; url: string };
export type Evidence = { text: string; source: Source };
export type AgentResponse = { kind: "answer" | "refusal" | "fallback" | "limited"; text: string; sources: Source[]; evidence?: Evidence[] };
