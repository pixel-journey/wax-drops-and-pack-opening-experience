import { describe, expect, it } from "vitest";
import { isEmptyOdds, isSingleItem, itemCount, maxChance } from "./engines";

describe("isSingleItem", () => {
  it("is true for one guaranteed row", () => {
    const items = [{ name: "Only", chance: 1 }];
    expect(itemCount(items)).toBe(1);
    expect(isSingleItem(items)).toBe(true);
    expect(maxChance(items)).toBeCloseTo(1, 12);
    expect(isEmptyOdds(items)).toBe(false);
  });
});
