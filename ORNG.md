# ORNG and pack open phases

> **Trust:** `educational-reference`. `src/orngPhase.ts` does not call `orng.wax`.

| Phase | Meaning |
| --- | --- |
| `transfer-sent` | Pack transferred with memo `unbox` — **not** opened |
| `awaiting-orng` | Waiting for `orng.wax` / table rows |
| `rolls-ready` | `origin_roll_ids` present — **claim required** |
| `claim-sent` / `done` | Claim path |

**Rules locked**

- `transferIsNotReveal` is always true.
- `mayClaim` only when phase is `rolls-ready` and roll ids are non-empty.
- Reveal animation only from `rolls-ready` onward — not on transfer success.

Contract builders and exact refusal strings stay in `src/wharf/`. Poll `unboxassets` / `unboxpacks` before claim. Finality for “done”: [wax-offline-transaction-queue](https://github.com/pixel-journey/wax-offline-transaction-queue).

## What this page will not claim

- A live ORNG job id or seed.
- That every pack platform uses the same table names.
- A broadcast.
