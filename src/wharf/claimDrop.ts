/**
 * Educational atomicdropsx::claimdrop shape.
 * Does not broadcast by itself. Optional session helper is explicit.
 * Host must verify drop rules, payment transfer, and intended_delphi_median
 * against the live drop row and ABI before the user signs.
 */

import {
  actorString,
  extractTransactionId,
  permissionString,
  type SessionLike,
  type TransactAction,
  type TransactResult,
} from "./types";

export const ATOMIC_DROPS_ACCOUNT = "atomicdropsx";
export const CLAIM_DROP_ACTION = "claimdrop";

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;
const DEC = /^\d+$/;

export type ClaimDropParams = {
  claimer: string;
  /** Decimal string preferred; numbers are stringified. */
  dropId: string | number;
  claimAmount: number;
  /** 0 when listing and settlement symbols match; host supplies real median otherwise. */
  intendedDelphiMedian?: string | number;
  referrer?: string;
  country?: string;
  permission?: string;
};

export type BuildClaimDropResult =
  | { ok: false; reason: string }
  | { ok: true; action: TransactAction; executed: false };

export function buildClaimDropAction(params: ClaimDropParams): BuildClaimDropResult {
  if (!NAME.test(params.claimer)) {
    return { ok: false, reason: "claimer must be an Antelope name" };
  }
  const drop_id = String(params.dropId).trim();
  if (!DEC.test(drop_id)) {
    return { ok: false, reason: "drop_id must be a decimal string" };
  }
  if (!Number.isInteger(params.claimAmount) || params.claimAmount < 1 || params.claimAmount > 100) {
    return {
      ok: false,
      reason: "claim_amount must be an integer from 1 to 100 (teaching max — re-check drop)",
    };
  }
  const referrer = params.referrer ?? "";
  if (referrer !== "" && !NAME.test(referrer)) {
    return { ok: false, reason: "referrer must be empty or an Antelope name" };
  }
  const country = params.country ?? "";
  if (country.length > 2) {
    return { ok: false, reason: "country should be empty or a short ISO-style code (≤2)" };
  }
  const intended = String(params.intendedDelphiMedian ?? "0");
  if (!DEC.test(intended)) {
    return { ok: false, reason: "intended_delphi_median must be a decimal string" };
  }

  return {
    ok: true,
    executed: false,
    action: {
      account: ATOMIC_DROPS_ACCOUNT,
      name: CLAIM_DROP_ACTION,
      authorization: [
        { actor: params.claimer, permission: params.permission ?? "active" },
      ],
      data: {
        claimer: params.claimer,
        drop_id,
        claim_amount: params.claimAmount,
        intended_delphi_median: intended,
        referrer,
        country,
      },
    },
  };
}

export function formatClaimDropSummary(params: ClaimDropParams): string {
  return [
    `Contract: ${ATOMIC_DROPS_ACCOUNT}`,
    `Action: ${CLAIM_DROP_ACTION}`,
    `claimer: ${params.claimer}`,
    `drop_id: ${params.dropId}`,
    `claim_amount: ${params.claimAmount}`,
    `intended_delphi_median: ${params.intendedDelphiMedian ?? "0"}`,
    `referrer: ${params.referrer ?? "(none)"}`,
    "",
    "Host must still attach any required payment transfer for this drop.",
  ].join("\n");
}

/** Optional: only after the user confirmed the summary. */
export async function claimDropWithSession(
  session: SessionLike,
  params: Omit<ClaimDropParams, "claimer"> & { claimer?: string }
): Promise<TransactResult> {
  const claimer = params.claimer ?? actorString(session);
  const permission = params.permission ?? permissionString(session);
  const built = buildClaimDropAction({ ...params, claimer, permission });
  if (!built.ok) throw new Error(built.reason);
  const raw = await session.transact({ actions: [built.action] });
  return {
    transactionId: extractTransactionId(raw),
    raw,
  };
}

/** A green "claimable" badge is not a successful claim until irreversible. */
export function badgeIsNotClaim(): true {
  return true;
}
