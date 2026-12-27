import { describe, expect, it } from "vitest";
import {
  openPlanHonesty,
  planAfterTransferPoll,
  planClaimUnboxed,
  planUnboxTransfer,
} from "./openPlan";

describe("openPlan", () => {
  it("builds transfer, waits for rolls, refuses early claim", () => {
    const t = planUnboxTransfer({
      from: "alice",
      packAssetId: "1100003553120",
    });
    expect(t.ok).toBe(true);
    if (t.ok) {
      expect(t.step.step).toBe("transfer");
      expect(t.step.executed).toBe(false);
    }

    const waiting = planAfterTransferPoll({
      transferPushed: true,
      row: null,
    });
    expect(waiting.mayClaim).toBe(false);
    expect(waiting.step.step).toBe("await-orng");

    expect(
      planClaimUnboxed({
        claimer: "alice",
        packAssetId: "1100003553120",
        originRollIds: [],
        phase: "awaiting-orng",
      }).ok
    ).toBe(false);

    const ready = planAfterTransferPoll({
      transferPushed: true,
      row: { originRollIds: [0, 1] },
      prior: "awaiting-orng",
    });
    expect(ready.mayClaim).toBe(true);

    const claim = planClaimUnboxed({
      claimer: "alice",
      packAssetId: "1100003553120",
      originRollIds: [0, 1],
      phase: "rolls-ready",
    });
    expect(claim.ok).toBe(true);
    if (claim.ok) expect(claim.step.step).toBe("claim");

    expect(openPlanHonesty().transferIsNotReveal).toBe(true);
  });
});
