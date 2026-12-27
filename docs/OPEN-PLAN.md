# Pack open plan (transfer → ORNG → claim)

> **Trust:** `educational-reference`. `src/openPlan.ts` does not call `orng.wax` and does not broadcast.

| Step | Builder |
| --- | --- |
| 1. Transfer | `planUnboxTransfer` → `atomicassets::transfer` memo **`unbox`** |
| 2. Wait | `planAfterTransferPoll` until `origin_roll_ids` exist |
| 3. Claim | `planClaimUnboxed` only when `phase === rolls-ready` |

Claim **before** rolls is refused. Transfer success is **not** a reveal ([ORNG.md](../ORNG.md)).

```ts
const t = planUnboxTransfer({ from: "alice", packAssetId });
// session.transact when user confirms
const poll = planAfterTransferPoll({ transferPushed: true, row });
if (poll.mayClaim) {
  const c = planClaimUnboxed({
    claimer: "alice",
    packAssetId,
    originRollIds: poll.step.step === "claim" ? poll.step.originRollIds : [],
    phase: poll.phase,
  });
}
```

Atomic drops (`claimdrop`) are a separate path — [docs/CLAIM-DROP.md](CLAIM-DROP.md).

## What this page will not claim

- Live ORNG latency.
- That every pack on a marketplace UI is `atomicpacksx`.
- A broadcast from this repository.
