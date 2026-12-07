import { describe, expect, it } from "vitest";
import { demoOdds, maxChance, minChance } from "./engines";

describe("minChance", () => {
  it("is 0.1 on the demo table", () => {
    const demo = demoOdds();
    expect(maxChance(demo)).toBe(0.6);
    expect(minChance(demo)).toBe(0.1);
  });
});
