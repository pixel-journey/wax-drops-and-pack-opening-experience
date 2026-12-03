import { describe, expect, it } from "vitest";
import { demoOdds, maxChance, normalizeOdds } from "./engines";

describe("maxChance", () => {
  it("demo odds peak at 0.6 common", () => {
    expect(maxChance(demoOdds())).toBe(0.6);
    const renorm = normalizeOdds([
      { name: "a", chance: 2 },
      { name: "b", chance: 2 },
    ]);
    expect(maxChance(renorm.items)).toBe(0.5);
  });
});
