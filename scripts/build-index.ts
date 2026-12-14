import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, basename } from "node:path";
import { pathToFileURL } from "node:url";
import matter from "gray-matter";
import { chunkDoc } from "../src/lib/agent/chunk";
import type { AgentIndex, Chunk } from "../src/lib/agent/types";

type Opts = { embed?: (texts: string[]) => Promise<number[][]>; embedModel?: string };

const DIRS: { dir: string; prefix: string; url: (slug: string, fm: Record<string, unknown>) => string }[] = [
  { dir: "src/content/work", prefix: "work", url: (s) => `/work/${s}` },
  { dir: "src/content/notes", prefix: "notes", url: (s) => `/notes/${s}` },
  { dir: "src/content/sources", prefix: "sources", url: (_s, fm) => String(fm.url) },
];

export function loadDocs() {
  return DIRS.flatMap(({ dir, prefix, url }) =>
    readdirSync(dir).filter((f) => f.endsWith(".md")).map((f) => {
      const { data, content } = matter(readFileSync(join(dir, f), "utf8"));
      const slug = basename(f, ".md");
      const head = [data.title, data.headline].filter(Boolean).join(". ");
      return { id: `${prefix}/${slug}`, title: String(data.title), url: url(slug, data), markdown: `${head}\n\n${content}` };
    }),
  );
}

export async function buildIndex(opts: Opts): Promise<AgentIndex> {
  const chunks: Chunk[] = loadDocs().flatMap((d) => chunkDoc(d));
  let embedModel: string | null = null;
  if (opts.embed) {
    try {
      const vectors: number[][] = [];
      for (let i = 0; i < chunks.length; i += 50) vectors.push(...(await opts.embed(chunks.slice(i, i + 50).map((c) => c.text))));
      chunks.forEach((c, i) => (c.embedding = vectors[i]));
      embedModel = opts.embedModel ?? "unknown";
    } catch (e) {
      console.warn(`[agent-index] embeddings skipped, BM25 only: ${(e as Error).message}`);
      chunks.forEach((c) => delete c.embedding);
    }
  }
  return { builtAt: new Date().toISOString(), embedModel, chunks };
}

async function main() {
  const key = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001";
  let embed: Opts["embed"];
  if (key) {
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: key });
    embed = async (texts) => {
      const r = await ai.models.embedContent({ model, contents: texts, config: { taskType: "RETRIEVAL_DOCUMENT", outputDimensionality: 768 } });
      return (r.embeddings ?? []).map((e) => e.values ?? []);
    };
  } else {
    console.warn("[agent-index] GEMINI_API_KEY not set, BM25 only");
  }
  const idx = await buildIndex({ embed, embedModel: model });
  mkdirSync("src/generated", { recursive: true });
  writeFileSync("src/generated/agent-index.json", JSON.stringify(idx));
  console.log(`[agent-index] ${idx.chunks.length} chunks, embeddings: ${idx.embedModel ?? "none"}`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
