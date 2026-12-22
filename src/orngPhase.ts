/**
 * Educational ORNG phases for pack open UX.
 * orng.wax is not called. Random values are not generated here.
 *
 * A successful unbox transfer is not a reveal. Claim only after rolls exist.
 */

export type OrngPhase =
  | "idle"
  | "transfer-sent"
  | "awaiting-orng"
  | "rolls-ready"
  | "claim-sent"
  | "done";

export type UnboxRow = {
  /** origin_roll_ids still present in unboxassets for this pack */
  originRollIds: readonly number[];
};

export function phaseAfterTransfer(transferPushed: boolean): OrngPhase {
  return transferPushed ? "transfer-sent" : "idle";
}

export function phaseFromTable(row: UnboxRow | null, prior: OrngPhase): OrngPhase {
  if (prior === "done" || prior === "claim-sent") return prior;
  if (!row) return prior === "transfer-sent" || prior === "awaiting-orng" ? "awaiting-orng" : prior;
  if (row.originRollIds.length > 0) return "rolls-ready";
  return prior === "transfer-sent" ? "awaiting-orng" : prior;
}

/** Animation or transfer success is not the open. */
export function transferIsNotReveal(): true {
  return true;
}

export function mayClaim(phase: OrngPhase, originRollIds: readonly number[]): boolean {
  return phase === "rolls-ready" && originRollIds.length > 0;
}

export function mayShowRevealAnimation(phase: OrngPhase): boolean {
  return phase === "rolls-ready" || phase === "claim-sent" || phase === "done";
}

/** UI copy: never say "opened" until claim is irreversible on your finality policy. */
export function successLabel(phase: OrngPhase): string {
  switch (phase) {
    case "idle":
      return "Ready to unbox";
    case "transfer-sent":
    case "awaiting-orng":
      return "Waiting for randomness";
    case "rolls-ready":
      return "Rolls ready — claim required";
    case "claim-sent":
      return "Claim submitted";
    case "done":
      return "Claim complete";
  }
}
