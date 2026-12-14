import { describe, expect, it } from "vitest";
import { fetchRecentActivity } from "../src/lib/now";

const NOW = new Date("2026-12-14T12:00:00Z");
const push = (repo: string, at: string, n: number, msg: string) => ({
  type: "PushEvent", created_at: at, repo: { name: `garvj65/${repo}` },
  payload: { size: n, commits: Array.from({ length: n }, (_, i) => ({ message: i === n - 1 ? msg : "x" })) },
});
const ok = (body: unknown) => (async () => new Response(JSON.stringify(body), { status: 200 })) as unknown as typeof fetch;

describe("fetchRecentActivity", () => {
  it("groups push events by repo, sums commits, newest first", async () => {
    const r = await fetchRecentActivity("garvj65", ok([
      push("nona", "2026-12-13T10:00:00Z", 2, "fix watchdog"),
      push("cite-rag", "2026-12-12T10:00:00Z", 1, "eval tweak"),
      push("nona", "2026-12-11T10:00:00Z", 3, "older"),
    ]), NOW);
    expect(r.status).toBe("ok");
    expect(r.items.map((i) => [i.repo, i.commits])).toEqual([["nona", 5], ["cite-rag", 1]]);
    expect(r.items[0].lastMessage).toBe("fix watchdog");
    expect(r.items[0].url).toBe("https://github.com/garvj65/nona");
  });

  it("still counts pushes when GitHub omits commit details", async () => {
    const bare = { type: "PushEvent", created_at: "2026-12-13T10:00:00Z", repo: { name: "garvj65/nona" }, payload: {} };
    const r = await fetchRecentActivity("garvj65", ok([bare, bare]), NOW);
    expect(r.items).toEqual([{ repo: "nona", url: "https://github.com/garvj65/nona", commits: 0, pushes: 2, lastMessage: "", lastAt: "2026-12-13T10:00:00Z" }]);
  });

  it("drops events older than 14 days", async () => {
    const r = await fetchRecentActivity("garvj65", ok([push("old", "2026-11-20T10:00:00Z", 1, "m")]), NOW);
    expect(r.items).toEqual([]);
  });

  it("drops excluded repos", async () => {
    const r = await fetchRecentActivity("garvj65", ok([push("DocElla", "2026-12-13T10:00:00Z", 1, "m")]), NOW);
    expect(r.items).toEqual([]);
  });

  it("returns unavailable instead of throwing on network error or 403", async () => {
    const boom = (async () => { throw new Error("net"); }) as unknown as typeof fetch;
    const forbidden = (async () => new Response("rate limited", { status: 403 })) as unknown as typeof fetch;
    for (const f of [boom, forbidden]) {
      const r = await fetchRecentActivity("garvj65", f, NOW);
      expect(r).toMatchObject({ status: "unavailable", items: [] });
      expect(typeof r.fetchedAt).toBe("string");
    }
  });
});
