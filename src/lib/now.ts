export type NowItem = { repo: string; url: string; commits: number; pushes: number; lastMessage: string; lastAt: string };
export type NowResult = { status: "ok" | "unavailable"; fetchedAt: string; items: NowItem[] };

const WINDOW_DAYS = 14;
const EXCLUDE = new Set(["docella"]);

type PushEvent = {
  type: string;
  created_at: string;
  repo: { name: string };
  payload?: { size?: number; commits?: { message: string }[] };
};

export async function fetchRecentActivity(user: string, fetchFn: typeof fetch, now: Date): Promise<NowResult> {
  const fetchedAt = now.toISOString();
  let events: PushEvent[];
  try {
    const res = await fetchFn(`https://api.github.com/users/${user}/events/public?per_page=100`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "garvj-portfolio" },
    });
    if (!res.ok) return { status: "unavailable", fetchedAt, items: [] };
    events = (await res.json()) as PushEvent[];
  } catch {
    return { status: "unavailable", fetchedAt, items: [] };
  }

  const cutoff = now.getTime() - WINDOW_DAYS * 86_400_000;
  const byRepo = new Map<string, NowItem>();
  for (const e of events) {
    if (e.type !== "PushEvent" || Date.parse(e.created_at) < cutoff) continue;
    const repo = e.repo.name.split("/")[1] ?? e.repo.name;
    if (EXCLUDE.has(repo.toLowerCase())) continue;
    const commits = e.payload?.size ?? e.payload?.commits?.length ?? 0;
    const msg = e.payload?.commits?.at(-1)?.message?.split("\n")[0] ?? "";
    const cur = byRepo.get(repo);
    if (!cur) {
      byRepo.set(repo, { repo, url: `https://github.com/${e.repo.name}`, commits, pushes: 1, lastMessage: msg, lastAt: e.created_at });
    } else {
      cur.commits += commits;
      cur.pushes += 1;
      if (e.created_at > cur.lastAt) Object.assign(cur, { lastMessage: msg, lastAt: e.created_at });
    }
  }
  const items = [...byRepo.values()].sort((a, b) => b.lastAt.localeCompare(a.lastAt));
  return { status: "ok", fetchedAt, items };
}
