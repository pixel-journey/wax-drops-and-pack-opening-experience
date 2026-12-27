/**
 * Educational multi-step pack open plan.
 * Does not call orng.wax. Does not broadcast.
 */

import {
  mayClaim,
  phaseAfterTransfer,
  phaseFromTable,
  transferIsNotReveal,
  type OrngPhase,
  type UnboxRow,
} from "./orngPhase";
import { buildUnboxTransferAction } from "./wharf/unboxTransfer";
import { buildClaimUnboxedAction } from "./wharf/claimUnboxed";

export type OpenPlanStep =
  | { step: "transfer"; action: unknown; executed: false }
  | { step: "await-orng"; phase: OrngPhase; executed: false }
  | { step: "claim"; action: unknown; originRollIds: number[]; executed: false };

export function planUnboxTransfer(input: {
  from: string;
  packAssetId: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; step: OpenPlanStep } {
  const built = buildUnboxTransferAction({
    from: input.from,
    assetIds: [input.packAssetId],
    permission: input.permission,
  });
  if (!built.ok) return built;
  return {
    ok: true,
    step: { step: "transfer", action: built.action, executed: false },
  };
}

export function planAfterTransferPoll(input: {
  transferPushed: boolean;
  row: UnboxRow | null;
  prior?: OrngPhase;
}): { ok: true; phase: OrngPhase; mayClaim: boolean; step: OpenPlanStep } {
  const prior = input.prior ?? phaseAfterTransfer(input.transferPushed);
  const phase = phaseFromTable(input.row, prior);
  const rolls = input.row?.originRollIds ?? [];
  if (!mayClaim(phase, rolls)) {
    return {
      ok: true,
      phase,
      mayClaim: false,
      step: { step: "await-orng", phase, executed: false },
    };
  }
  return {
    ok: true,
    phase,
    mayClaim: true,
    step: {
      step: "claim",
      action: null,
      originRollIds: [...rolls],
      executed: false,
    },
  };
}

export function planClaimUnboxed(input: {
  claimer: string;
  packAssetId: string;
  originRollIds: readonly number[];
  phase: OrngPhase;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; step: OpenPlanStep } {
  if (!mayClaim(input.phase, input.originRollIds)) {
    return { ok: false, reason: "claim refused until phase is rolls-ready with non-empty origin_roll_ids" };
  }
  const built = buildClaimUnboxedAction({
    claimer: input.claimer,
    packAssetId: input.packAssetId,
    originRollIds: input.originRollIds,
    permission: input.permission,
  });
  if (!built.ok) return built;
  return {
    ok: true,
    step: {
      step: "claim",
      action: built.action,
      originRollIds: [...input.originRollIds],
      executed: false,
    },
  };
}

export function openPlanHonesty(): {
  transferIsNotReveal: true;
  orngNotCalledHere: true;
} {
  return { transferIsNotReveal: transferIsNotReveal(), orngNotCalledHere: true };
}
