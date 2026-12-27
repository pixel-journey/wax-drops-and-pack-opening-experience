# Claim an Atomic drop (`claimdrop`)

> **Trust:** `educational-reference` / `recommended-for-new-value` per drop.  
> `src/wharf/claimDrop.ts` builds the action; it does not invent payment rules.

| Field | Rule in this lab |
| --- | --- |
| `claimer` | Antelope name |
| `drop_id` | **Decimal string** |
| `claim_amount` | Integer **1…100** (teaching max — re-check the drop row) |
| `intended_delphi_median` | Decimal string; `"0"` only when symbols match |
| `referrer` | Empty or Antelope name |
| `country` | Empty or ≤2 chars |
| `executed` | Always **false** on the builder result |

Many drops also require a **payment transfer** in the same transaction or just before. This lab does **not** auto-build that transfer — the host reads the drop’s price and token from the contract / Atomic API.

## Host submit

```ts
import { buildClaimDropAction, formatClaimDropSummary } from "../src/wharf/claimDrop";

const built = buildClaimDropAction({
  claimer: "alice",
  dropId: "1001",
  claimAmount: 1,
  intendedDelphiMedian: "0",
});
if (!built.ok) throw new Error(built.reason);

// Show formatClaimDropSummary(...) in the confirm UI.
// Attach any required eosio.token::transfer (or other) actions the drop demands.
await session.transact({ actions: [/* payment?, */ built.action] });
```

Pack path (different contract): transfer memo `unbox` → wait RNG → `claimunboxed` — [ACTION-RECIPES.md](../ACTION-RECIPES.md).

## What this page will not claim

- Live drop inventory, price, or remaining supply.
- That every drop uses `intended_delphi_median` `0`.
- A recommended list of “safe” drops.
- A silent broadcast from this repository.

Related recovery platforms (claim existing only): Nefty / NFTHive — same recipes file. Official Atomic docs: verify ABI on the explorer for `atomicdropsx` before production.
