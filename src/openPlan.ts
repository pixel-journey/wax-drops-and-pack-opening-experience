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
import type { TransactAction } from "./wharf/types";

export type OpenPlanStep =
  | { step: "transfer"; action: TransactAction; executed: false }
  | { step: "await-orng"; phase: OrngPhase; executed: false }
  | {
      step: "claim";
      action: TransactAction | null;
      originRollIds: number[];
      executed: false;
    };

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

export function planUnboxTransfer(input: {
  from: string;
  packAssetId: string;
  permission?: string;
}): { ok: false; reason: string } | { ok: true; step: OpenPlanStep } {
  try {
    const action = buildUnboxTransferAction(
      { assetIds: [input.packAssetId] },
      { actor: input.from, permission: input.permission }
    );
    return {
      ok: true,
      step: { step: "transfer", action, executed: false },
    };
  } catch (e) {
    return fail(e instanceof Error ? e.message : "unbox transfer refused");
  }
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
    return fail(
      "claim refused until phase is rolls-ready with non-empty origin_roll_ids"
    );
  }
  try {
    const action = buildClaimUnboxedAction(
      {
        packAssetId: input.packAssetId,
        originRollIds: [...input.originRollIds],
      },
      { actor: input.claimer, permission: input.permission }
    );
    return {
      ok: true,
      step: {
        step: "claim",
        action,
        originRollIds: [...input.originRollIds],
        executed: false,
      },
    };
  } catch (e) {
    return fail(e instanceof Error ? e.message : "claimunboxed refused");
  }
}

export function openPlanHonesty(): {
  transferIsNotReveal: true;
  orngNotCalledHere: true;
} {
  return { transferIsNotReveal: transferIsNotReveal(), orngNotCalledHere: true };
}
