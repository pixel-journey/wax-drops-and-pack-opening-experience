import { describe, expect, it } from "vitest";
import { demoOdds, isCertainOdds, isSingleItem, maxChance } from "./engines";

describe("isCertainOdds", () => {
  it("is true only when one row carries the whole chance", () => {
    const one = [{ name: "Only", chance: 1 }];
    expect(isSingleItem(one)).toBe(true);
    expect(maxChance(one)).toBeCloseTo(1, 12);
    expect(isCertainOdds(one)).toBe(true);
    expect(isCertainOdds(demoOdds())).toBe(false);
  });
});
