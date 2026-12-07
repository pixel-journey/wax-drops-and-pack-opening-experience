import { describe, expect, it } from "vitest";
import { demoOdds, isAlreadyNormalized } from "./engines";

describe("isAlreadyNormalized", () => {
  it("is true for demo odds that sum to 1 and false for a 0.5 table", () => {
    expect(isAlreadyNormalized(demoOdds())).toBe(true);
    expect(isAlreadyNormalized([{ name: "Only", chance: 0.5 }])).toBe(false);
  });
});
