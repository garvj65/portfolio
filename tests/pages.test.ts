import { statSync } from "node:fs";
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

  it("keeps the grid at four cards and links the agent write-up from the console", () => {
    const html = built("index.html");
    expect(html.match(/class="card"/g)?.length).toBe(4);
    expect(html).toContain('href="/work/agent"');
    const page = builtPath("work/agent/index.html");
    expect(page).not.toBeNull();
    const agent = built("work/agent/index.html");
    for (const t of ["22/22", "8/8", "word for word"]) expect(agent).toContain(t);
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

describe("notes, now, 404, résumé", () => {
  it("notes index lists both posts and each links its LinkedIn post", () => {
    const html = built("notes/index.html");
    expect(html).toContain("My backtest made money on pure noise.");
    expect(html).toContain("I tested 12,290 gold trading strategies this week. None of them survived.");
    expect(built("notes/backtest-on-noise/index.html")).toContain("urn:li:activity:7529868824779689985");
    expect(built("notes/12290-strategies/index.html")).toContain("urn:li:activity:7527775067737554944");
  });

  it("now, 404 and résumé exist", () => {
    // /now renders on request (cached at the edge), so it is not prerendered
    expect(builtPath("now/index.html")).toBeNull();
    expect(builtPath("404.html")).not.toBeNull();
    const pdf = builtPath("resume.pdf");
    expect(pdf).not.toBeNull();
    expect(statSync(pdf!).size).toBeLessThan(1024 * 1024);
  });
});

describe("contact panel", () => {
  it("offers copy, Gmail and mail-app options wherever 'Book a call' or 'Get in touch' appears", () => {
    const html = built("index.html");
    expect(html).toContain('https://mail.google.com/mail/?view=cm&amp;fs=1&amp;to=garvjhajharia@gmail.com');
    expect(html).toMatch(/data-copy="garvjhajharia@gmail.com"/);
    expect((html.match(/class="contact"/g) ?? []).length).toBeGreaterThanOrEqual(2);
  });
});
