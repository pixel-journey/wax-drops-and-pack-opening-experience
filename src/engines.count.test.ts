import { describe, expect, it } from "vitest";
import { demoOdds, itemCount, maxChance } from "./engines";

describe("itemCount / maxChance", () => {
  it("demo odds has 3 rows and max 0.6", () => {
    const demo = demoOdds();
    expect(itemCount(demo)).toBe(3);
    expect(maxChance(demo)).toBeCloseTo(0.6, 12);
  });
});
