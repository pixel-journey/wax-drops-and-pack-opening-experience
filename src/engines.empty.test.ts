import { describe, expect, it } from "vitest";
import { demoOdds, isAlreadyNormalized, isEmptyOdds } from "./engines";

describe("isEmptyOdds", () => {
  it("is true on [] and false on demoOdds", () => {
    expect(isEmptyOdds([])).toBe(true);
    expect(isEmptyOdds(demoOdds())).toBe(false);
    expect(isAlreadyNormalized(demoOdds())).toBe(true);
  });
});
