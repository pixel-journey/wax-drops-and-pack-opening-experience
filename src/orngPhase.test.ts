import { describe, expect, it } from "vitest";
import {
  mayClaim,
  mayShowRevealAnimation,
  phaseAfterTransfer,
  phaseFromTable,
  successLabel,
  transferIsNotReveal,
} from "./orngPhase";

describe("orng phases", () => {
  it("separates transfer, wait, claim", () => {
    expect(phaseAfterTransfer(true)).toBe("transfer-sent");
    expect(phaseFromTable(null, "transfer-sent")).toBe("awaiting-orng");
    expect(phaseFromTable({ originRollIds: [0, 1] }, "awaiting-orng")).toBe("rolls-ready");
    expect(mayClaim("rolls-ready", [0])).toBe(true);
    expect(mayClaim("awaiting-orng", [])).toBe(false);
    expect(mayShowRevealAnimation("transfer-sent")).toBe(false);
    expect(transferIsNotReveal()).toBe(true);
    expect(successLabel("awaiting-orng")).toMatch(/randomness/i);
  });
});
