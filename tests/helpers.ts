import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The Vercel adapter writes static output to .vercel/output/static; plain builds use dist/.
const ROOTS = [".vercel/output/static", "dist"];

export function builtPath(rel: string): string | null {
  for (const r of ROOTS) {
    const p = join(r, rel);
    if (existsSync(p)) return p;
  }
  return null;
}

export function built(rel: string): string {
  const p = builtPath(rel);
  if (!p) throw new Error(`not built: ${rel}`);
  return readFileSync(p, "utf8");
}

// Single words match on word boundaries; "Ark" is case-sensitive so "dark"/"market" never trip.
export const FORBIDDEN: RegExp[] = [
  /\bArk\b/,
  /relocat/i,
  /\bvisa\b/i,
  /docella/i,
  /sanatani/i,
  /chronicles of the ages/i,
  /\bbunty\b/i,
];

export function forbiddenHits(text: string): string[] {
  return FORBIDDEN.filter((re) => re.test(text)).map(String);
}
