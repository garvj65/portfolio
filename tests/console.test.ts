// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { renderResponse, renderQuestion } from "../src/components/agent-console";

const log = () => { const el = document.createElement("div"); document.body.append(el); return el; };

describe("console rendering", () => {
  it("shows the question and the answer with source links", () => {
    const el = log();
    renderQuestion(el, "What is NONA?");
    renderResponse(el, { kind: "answer", text: "A phone controller.", sources: [{ title: "NONA", url: "/work/nona" }] });
    expect(el.textContent).toContain("you › What is NONA?");
    expect(el.textContent).toContain("agent › A phone controller.");
    const a = el.querySelector("a")!;
    expect(a.getAttribute("href")).toBe("/work/nona");
    expect(a.textContent).toBe("NONA");
  });

  it("inserts text, never markup", () => {
    const el = log();
    renderQuestion(el, '<img src=x onerror="alert(1)">');
    renderResponse(el, { kind: "answer", text: "<b>hi</b>", sources: [{ title: "<i>x</i>", url: "javascript:alert(1)" }] });
    expect(el.querySelector("img, b, i")).toBeNull();
    expect(el.textContent).toContain('<img src=x onerror="alert(1)">');
    expect(el.querySelector("a")).toBeNull();
  });

  it("puts verified quotes behind a 'show evidence' toggle", () => {
    const el = log();
    renderResponse(el, { kind: "answer", text: "x", sources: [{ title: "NONA", url: "/work/nona" }], evidence: [{ text: "Your phone is the controller.", source: { title: "NONA", url: "/work/nona" } }] });
    const d = el.querySelector("details")!;
    expect(d.querySelector("summary")!.textContent).toBe("show evidence (1 quote)");
    expect(d.textContent).toContain("“Your phone is the controller.”");
  });

  it("labels fallback passages as a direct quote", () => {
    const el = log();
    renderResponse(el, { kind: "fallback", text: "The model is busy...", sources: [{ title: "NONA README", url: "https://github.com/garvj65/nona" }] });
    expect(el.textContent).toContain("direct quote");
  });
});
