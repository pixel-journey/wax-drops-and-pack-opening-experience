import { describe, expect, it } from "vitest";
import { demoOdds, maxChance, normalizeOdds } from "./engines";

describe("maxChance", () => {
  it("demo odds peak at 0.6 common", () => {
    expect(maxChance(demoOdds())).toBeCloseTo(0.6, 12);
    const renorm = normalizeOdds([
      { name: "a", chance: 2 },
      { name: "b", chance: 2 },
    ]);
    expect(maxChance(renorm.items)).toBeCloseTo(0.5, 12);
  });
});
