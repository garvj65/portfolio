import type { Chunk } from "./types";

const MIN_CHARS = 80;

type Doc = { id: string; title: string; url: string; markdown: string };

// Headings start a new chunk only once the current one has real content (>= MIN_CHARS), so a lone title or
// heading never becomes its own chunk. Paragraphs pack up to maxChars; an over-long paragraph is cut on words.
export function chunkDoc(doc: Doc, maxChars = 900): Chunk[] {
  const pieces: string[] = [];
  let buf = "";
  const flush = () => { if (buf) pieces.push(buf); buf = ""; };
  for (const para of doc.markdown.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)) {
    if (/^#{1,6} /.test(para) && buf.length >= MIN_CHARS) flush();
    for (const part of splitLong(para, maxChars)) {
      if (buf && buf.length + 2 + part.length > maxChars) flush();
      buf = buf ? `${buf}\n\n${part}` : part;
    }
  }
  if (buf.length < MIN_CHARS && pieces.length && pieces[pieces.length - 1].length + 2 + buf.length <= maxChars) {
    pieces[pieces.length - 1] += `\n\n${buf}`;
  } else flush();
  return pieces.map((text, n) => ({ id: `${doc.id}#${n}`, docId: doc.id, title: doc.title, url: doc.url, text }));
}

function splitLong(text: string, max: number): string[] {
  if (text.length <= max) return [text];
  const out: string[] = [];
  let buf = "";
  for (const word of text.split(/\s+/)) {
    if (buf && buf.length + 1 + word.length > max) { out.push(buf); buf = ""; }
    buf = buf ? `${buf} ${word}` : word.slice(0, max);
  }
  if (buf) out.push(buf);
  return out;
}
