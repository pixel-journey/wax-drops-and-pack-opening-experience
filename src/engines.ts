/**
 * Pure drop/pack probability helpers — no network, no wallet.
 */

import type { ProbabilityItem } from "./types";

export interface NormalizedOdds {
  items: ProbabilityItem[];
  /** Sum of input chances before normalization (may be ≠ 1) */
  rawSum: number;
  /** True if rawSum was outside [0.99, 1.01] */
  wasRenormalized: boolean;
  methodologyNote: string;
}

/**
 * One odds unit is 0.0001 percentage point (1e-6 of a whole).
 * 100% === 1_000_000 units. Integer sums catch a 100.0001% table
 * that a loose float compare would miss, and they ignore IEEE noise
 * such as 0.6 + 0.3 + 0.1 === 0.9999999999999999.
 */
export const ODDS_UNITS_PER_WHOLE = 1_000_000;

/** Convert a unit-interval chance to integer odds units. */
export function chanceToOddsUnits(chance: number): number {
  if (!Number.isFinite(chance) || chance <= 0) return 0;
  return Math.round(chance * ODDS_UNITS_PER_WHOLE);
}

/** Sum of chances in integer odds units (0.0001 percentage-point steps). */
export function sumOddsUnits(items: ProbabilityItem[]): number {
  return items.reduce((sum, it) => sum + chanceToOddsUnits(it.chance), 0);
}

/** True when integer odds units add to exactly 100%. */
export function oddsUnitsSumToWhole(items: ProbabilityItem[]): boolean {
  return items.length > 0 && sumOddsUnits(items) === ODDS_UNITS_PER_WHOLE;
}

/** Clamp negative to 0; renormalize so chances sum to 1 when possible. */
export function normalizeOdds(items: ProbabilityItem[]): NormalizedOdds {
  const cleaned = items.map((it) => ({
    ...it,
    chance: Number.isFinite(it.chance) ? Math.max(0, it.chance) : 0,
  }));
  const rawSum = cleaned.reduce((s, it) => s + it.chance, 0);
  if (rawSum <= 0) {
    return {
      items: cleaned.map((it) => ({ ...it, chance: 0 })),
      rawSum,
      wasRenormalized: false,
      methodologyNote: "All chances zero or invalid — cannot normalize.",
    };
  }
  const alreadyWhole = oddsUnitsSumToWhole(cleaned);
  const wasRenormalized = rawSum < 0.99 || rawSum > 1.01;
  // Keep published chances when they already add to 100% in integer units.
  // Dividing 0.6 by the IEEE sum 0.9999999999999999 invents 0.6000000000000001.
  const itemsOut = alreadyWhole
    ? cleaned
    : cleaned.map((it) => ({
        ...it,
        chance: it.chance / rawSum,
      }));
  return {
    items: itemsOut,
    rawSum,
    wasRenormalized,
    methodologyNote: wasRenormalized
      ? `Input sum was ${rawSum.toFixed(4)}; renormalized to 1.0 for fair display/roll.`
      : alreadyWhole
        ? "Input probabilities already sum to 100% in integer odds units."
        : "Input probabilities already sum ≈ 1.0.",
  };
}

/**
 * Parse human pack "contents" strings like:
 * "65% Common - 20% Uncommon - 8% Rare" or typo forms "%1 Mythic".
 */
export function parseContentsOdds(text: string): ProbabilityItem[] {
  if (!text || typeof text !== "string") return [];
  const items: ProbabilityItem[] = [];
  const re = /^(?:(\d+(?:\.\d+)?)\s*%\s*(.+)|%\s*(\d+(?:\.\d+)?)\s*(.+))$/;
  for (const chunk of text.split(/\s+[-\u2013\u2014]\s+/)) {
    const match = re.exec(chunk.trim());
    if (!match) continue;
    const pct = match[1] ?? match[3];
    const name = (match[2] ?? match[4] ?? "").trim();
    if (!pct || !name) continue;
    const chance = Number(pct) / 100;
    if (!Number.isFinite(chance)) continue;
    items.push({ name, chance });
  }
  return items;
}

/** Deterministic roll: pick index from cumulative odds using u in [0,1). */
export function rollFromOdds(
  items: ProbabilityItem[],
  u: number
): { index: number; item: ProbabilityItem | null } {
  const { items: norm } = normalizeOdds(items);
  if (norm.length === 0 || norm.every((i) => i.chance <= 0)) {
    return { index: -1, item: null };
  }
  const x = Math.min(Math.max(u, 0), 0.999999999);
  let acc = 0;
  for (let i = 0; i < norm.length; i++) {
    acc += norm[i].chance;
    if (x < acc) return { index: i, item: norm[i] };
  }
  const last = norm.length - 1;
  return { index: last, item: norm[last] };
}

/** Demo table matching educational common/rare/legendary split. */
export function demoOdds(): ProbabilityItem[] {
  return [
    { name: "Common Item", chance: 0.6, color: "#22c55e" },
    { name: "Rare Item", chance: 0.3, color: "#eab308" },
    { name: "Legendary Item", chance: 0.1, color: "#a855f7" },
  ];
}

export function formatChancePct(chance: number, digits = 1): string {
  return `${(chance * 100).toFixed(digits)}%`;
}

/** Highest chance after normalizeOdds (0 when empty / all zero). */
export function maxChance(items: ProbabilityItem[]): number {
  const { items: norm } = normalizeOdds(items);
  if (norm.length === 0) return 0;
  return norm.reduce((m, it) => (it.chance > m ? it.chance : m), 0);
}

/** Lowest chance after normalizeOdds (0 when empty / all zero). */
export function minChance(items: ProbabilityItem[]): number {
  const { items: norm } = normalizeOdds(items);
  if (norm.length === 0) return 0;
  return norm.reduce((m, it) => (it.chance < m ? it.chance : m), Number.POSITIVE_INFINITY);
}

/** How many rows after normalizeOdds. */
export function itemCount(items: ProbabilityItem[]): number {
  return normalizeOdds(items).items.length;
}

/** True when input chances already sum ≈ 1.0 (no renormalization needed). */
export function isAlreadyNormalized(items: ProbabilityItem[]): boolean {
  const row = normalizeOdds(items);
  return row.rawSum > 0 && !row.wasRenormalized;
}

/** True when the odds table has no rows. */
export function isEmptyOdds(items: ProbabilityItem[]): boolean {
  return itemCount(items) === 0;
}

/** True when the odds table has exactly one row. */
export function isSingleItem(items: ProbabilityItem[]): boolean {
  return itemCount(items) === 1;
}

/** True when one positive row carries the whole chance after normalize. */
export function isCertainOdds(items: ProbabilityItem[]): boolean {
  return isSingleItem(items) && maxChance(items) === 1;
}
