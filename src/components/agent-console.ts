import type { AgentResponse } from "../lib/agent/types";

const safeUrl = (u: string) => u.startsWith("/") || u.startsWith("https://");

function line(log: HTMLElement, who: string, cls: string): HTMLParagraphElement {
  const p = document.createElement("p");
  p.className = `line ${cls}`;
  const tag = document.createElement("span");
  tag.className = "who";
  tag.textContent = `${who} › `;
  p.append(tag);
  log.append(p);
  return p;
}

export function renderQuestion(log: HTMLElement, q: string): void {
  line(log, "you", "q").append(document.createTextNode(q));
  log.scrollTop = log.scrollHeight;
}

export function renderResponse(log: HTMLElement, r: AgentResponse): void {
  const p = line(log, "agent", `a ${r.kind}`);
  if (r.kind === "fallback") {
    const label = document.createElement("span");
    label.className = "label";
    label.textContent = "direct quote · ";
    p.append(label);
  }
  const body = document.createElement("span");
  body.className = "text";
  body.textContent = r.text;
  p.append(body);
  const links = r.sources.filter((s) => safeUrl(s.url));
  if (links.length) {
    const src = document.createElement("span");
    src.className = "src";
    src.append(document.createTextNode("sources: "));
    links.forEach((s, i) => {
      const a = document.createElement("a");
      a.href = s.url;
      a.textContent = s.title;
      if (i) src.append(document.createTextNode(", "));
      src.append(a);
    });
    p.append(src);
  }
  if (r.evidence?.length) {
    const d = document.createElement("details");
    d.className = "evidence";
    const sum = document.createElement("summary");
    sum.textContent = `show evidence (${r.evidence.length} quote${r.evidence.length === 1 ? "" : "s"})`;
    d.append(sum);
    for (const e of r.evidence) {
      const q = document.createElement("blockquote");
      q.textContent = `“${e.text}”`;
      const cite = document.createElement("cite");
      cite.textContent = ` ${e.source.title}`;
      q.append(cite);
      d.append(q);
    }
    p.append(d);
  }
  log.scrollTop = log.scrollHeight;
}

export function mountConsole(root: Document = document): void {
  const form = root.getElementById("agent-form") as HTMLFormElement | null;
  const input = root.getElementById("agent-input") as HTMLInputElement | null;
  const submit = root.getElementById("agent-submit") as HTMLButtonElement | null;
  const log = root.getElementById("agent-log");
  if (!form || !input || !submit || !log) return;

  async function ask(q: string) {
    q = q.trim();
    if (q.length < 3) return;
    renderQuestion(log!, q);
    input!.value = "";
    input!.disabled = submit!.disabled = true;
    const wait = line(log!, "agent", "a wait");
    wait.append(document.createTextNode("thinking…"));
    try {
      const res = await fetch("/api/ask", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ question: q }) });
      const data = (await res.json()) as AgentResponse | { error: string };
      wait.remove();
      renderResponse(log!, "kind" in data ? data : { kind: "refusal", text: data.error, sources: [] });
    } catch {
      wait.remove();
      renderResponse(log!, { kind: "refusal", text: "I couldn't reach the server. Email Garv at garvjhajharia@gmail.com.", sources: [] });
    } finally {
      input!.disabled = submit!.disabled = false;
      input!.focus();
    }
  }

  form.addEventListener("submit", (e) => { e.preventDefault(); ask(input.value); });
  root.querySelectorAll<HTMLButtonElement>(".chip[data-q]").forEach((b) => b.addEventListener("click", () => ask(b.dataset.q ?? "")));
}
