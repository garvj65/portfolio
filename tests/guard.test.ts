import { beforeEach, describe, expect, it } from "vitest";
import { checkRequest, LIMITED, resetGuard } from "../src/lib/agent/guard";

beforeEach(() => resetGuard());

describe("checkRequest", () => {
  it("allows 30 questions per IP per hour, then limits", () => {
    const t = 1_000_000;
    for (let i = 0; i < 30; i++) expect(checkRequest("1.1.1.1", "what is nona?", t + i).ok).toBe(true);
    const r = checkRequest("1.1.1.1", "what is nona?", t + 31);
    expect(r).toEqual({ ok: false, response: { kind: "limited", text: LIMITED, sources: [] } });
    expect(checkRequest("2.2.2.2", "what is nona?", t + 31).ok).toBe(true);
    expect(checkRequest("1.1.1.1", "what is nona?", t + 3_600_001).ok).toBe(true);
  });

  it("rejects questions under 3 or over 300 characters", () => {
    expect(checkRequest("3.3.3.3", "a", 0).ok).toBe(false);
    expect(checkRequest("3.3.3.3", "x".repeat(301), 0).ok).toBe(false);
    expect(checkRequest("3.3.3.3", "   hi   ", 0).ok).toBe(false);
  });
});
