import { describe, expect, it } from "vitest";
import { built, builtPath } from "./helpers";

const SLUGS = ["citerag", "tinytrace", "nona", "quant"];

describe("home page", () => {
  it("has the approved headline, positioning and status lines", () => {
    const html = built("index.html");
    expect(html).toContain("A billion dreams, and a million ways to reach each one.");
    expect(html).toMatch(/I build AI systems, and I(&#39;|'|’)ve sat on the side that sells them\./);
    expect(html).toContain("Open to AI Engineer and FDE roles. Available now.");
  });

  it("links all four case studies and each page is built", () => {
    const html = built("index.html");
    for (const s of SLUGS) {
      expect(html).toContain(`href="/work/${s}"`);
      expect(builtPath(`work/${s}/index.html`), s).not.toBeNull();
    }
  });

  it("renders the agent console form", () => {
    expect(built("index.html")).toContain('id="agent-form"');
  });

  it("business band names the three anonymous agents and an email link", () => {
    const html = built("index.html");
    for (const t of ["WhatsApp assistant", "lead-finding agent", "content engine for a clipping studio"]) expect(html).toContain(t);
    expect(html).toContain('href="mailto:garvjhajharia@gmail.com"');
  });

  it("also-built grid lists voice-lab as in progress", () => {
    const html = built("index.html");
    expect(html).toContain("voice-lab/");
    expect(html).toContain("in progress");
  });
});

describe("case study page", () => {
  it("shows the CiteRAG caveat next to its numbers and links the repo", () => {
    const html = built("work/citerag/index.html");
    expect(html).toContain("88%");
    expect(html).toContain("n=30 development set, not held-out.");
    expect(html).toContain('href="https://github.com/garvj65/cite-rag"');
  });
});
