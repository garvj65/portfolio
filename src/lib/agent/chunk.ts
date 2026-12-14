import type { Chunk } from "./types";

type Doc = { id: string; title: string; url: string; markdown: string };

// Split on headings, then pack paragraphs up to maxChars; an over-long paragraph is cut on sentence/word boundaries.
export function chunkDoc(doc: Doc, maxChars = 900): Chunk[] {
  const sections = doc.markdown.split(/\n(?=#{1,6} )/);
  const pieces: string[] = [];
  for (const section of sections) {
    let buf = "";
    for (const para of section.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)) {
      for (const part of splitLong(para, maxChars)) {
        if (buf && buf.length + 2 + part.length > maxChars) { pieces.push(buf); buf = ""; }
        buf = buf ? `${buf}\n\n${part}` : part;
      }
    }
    if (buf) pieces.push(buf);
  }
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
