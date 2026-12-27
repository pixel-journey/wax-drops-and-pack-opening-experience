import { describe, expect, it } from "vitest";
import {
  badgeIsNotClaim,
  buildClaimDropAction,
  formatClaimDropSummary,
} from "./claimDrop";

describe("claimdrop", () => {
  it("builds claimdrop and refuses invalid ids/amounts", () => {
    const ok = buildClaimDropAction({
      claimer: "alice",
      dropId: "1001",
      claimAmount: 1,
      intendedDelphiMedian: "0",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.action.account).toBe("atomicdropsx");
      expect(ok.action.name).toBe("claimdrop");
      expect(ok.action.data.drop_id).toBe("1001");
      expect(ok.action.data.claim_amount).toBe(1);
      expect(ok.action.data.intended_delphi_median).toBe("0");
    }

    expect(
      buildClaimDropAction({
        claimer: "alice",
        dropId: "not-a-number",
        claimAmount: 1,
      }).ok
    ).toBe(false);

    expect(
      buildClaimDropAction({
        claimer: "alice",
        dropId: "1001",
        claimAmount: 0,
      }).ok
    ).toBe(false);

    expect(
      buildClaimDropAction({
        claimer: "alice",
        dropId: "1001",
        claimAmount: 101,
      }).ok
    ).toBe(false);

    expect(formatClaimDropSummary({
      claimer: "alice",
      dropId: "1001",
      claimAmount: 1,
    })).toContain("atomicdropsx");

    expect(badgeIsNotClaim()).toBe(true);
  });
});
