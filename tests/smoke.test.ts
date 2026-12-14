import { describe, expect, it } from "vitest";
import { built, forbiddenHits } from "./helpers";

describe("smoke", () => {
  it("home page is built with Garv's name and no forbidden terms", () => {
    const html = built("index.html");
    expect(html).toContain("Garv Jhajharia");
    expect(forbiddenHits(html)).toEqual([]);
  });
});
