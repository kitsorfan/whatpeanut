/**
 * The whole idea in one line:
 *   € per kg of real nut = price ÷ (package weight × share of the weight that is nut)
 * Shelled packs are 100% nut; in-shell packs are only `yieldPct`% nut.
 */

export interface Offer {
  id: string;
  /** Raw text the user typed, e.g. "3,49" */
  price: string;
  /** Raw text the user typed, in grams (small numbers are read as kg) */
  weight: string;
  shelled: boolean;
}

export interface OfferResult {
  id: string;
  index: number;
  price: number;
  weightG: number;
  shelled: boolean;
  /** Grams of actual nut you take home */
  edibleG: number;
  /** € per kg as printed on the shelf label (whole package weight) */
  labelPerKg: number;
  /** € per kg of actual nut, the number that matters */
  nutPerKg: number;
}

export interface Verdict {
  /** How much more this pack costs per kg of nut than the best one, in % */
  pctMoreExpensive: number;
  /** Price at which this pack would match the best one */
  breakEvenPrice: number;
}

export interface Comparison {
  results: OfferResult[];
  best: OfferResult | null;
  runnerUp: OfferResult | null;
  /** How much cheaper the best is than the runner-up, per kg of nut, in % */
  savingsPct: number;
  tie: boolean;
  verdicts: Record<string, Verdict>;
}

/** Packs closer than this (in %) are called a tie */
export const TIE_THRESHOLD_PCT = 2;

/** Weights below this are assumed to be typed in kg ("0,5" → 500 g) */
const KG_GUESS_LIMIT = 20;

/** Parses "3,49", "3.49", " 12 " → number. Returns null for empty, invalid or ≤ 0. */
export function parseNumber(raw: string): number | null {
  const s = raw.replace(/\s/g, '').replace(',', '.');
  if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Parses a weight in grams, forgiving the ways people actually type it:
 *   "400" → 400, "1.000" / "1,000" → 1000 (thousands separator),
 *   "0,5" / "1.5" → kg → 500 / 1500.
 */
export function parseWeightGrams(raw: string): number | null {
  const s = raw.replace(/\s/g, '');
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) {
    const n = Number(s.replace(/[.,]/g, ''));
    return n > 0 ? n : null;
  }
  const n = parseNumber(s);
  if (n === null) return null;
  return n < KG_GUESS_LIMIT ? n * 1000 : n;
}

/** True when the typed weight was interpreted as kilograms */
export function weightLooksLikeKg(raw: string): boolean {
  const s = raw.replace(/\s/g, '');
  if (/^\d{1,3}([.,]\d{3})+$/.test(s)) return false;
  const n = parseNumber(s);
  return n !== null && n < KG_GUESS_LIMIT;
}

/** "Shelled is worth it below in-shell €/kg × this" */
export function shelledMultiplier(yieldPct: number): number {
  return 100 / yieldPct;
}

export function evaluateOffer(offer: Offer, index: number, yieldPct: number): OfferResult | null {
  const price = parseNumber(offer.price);
  const weightG = parseWeightGrams(offer.weight);
  if (price === null || weightG === null || yieldPct <= 0) return null;

  const edibleG = offer.shelled ? weightG : (weightG * yieldPct) / 100;
  return {
    id: offer.id,
    index,
    price,
    weightG,
    shelled: offer.shelled,
    edibleG,
    labelPerKg: price / (weightG / 1000),
    nutPerKg: price / (edibleG / 1000),
  };
}

export function compareOffers(offers: Offer[], yieldPct: number): Comparison {
  const results = offers
    .map((o, i) => evaluateOffer(o, i, yieldPct))
    .filter((r): r is OfferResult => r !== null);

  const empty: Comparison = { results, best: null, runnerUp: null, savingsPct: 0, tie: false, verdicts: {} };
  if (results.length < 2) return empty;

  // Stable sort: on an exact tie the earlier pack stays first.
  const ranked = [...results].sort((a, b) => a.nutPerKg - b.nutPerKg || a.index - b.index);
  const best = ranked[0];
  const runnerUp = ranked[1];

  const verdicts: Record<string, Verdict> = {};
  for (const r of results) {
    verdicts[r.id] = {
      pctMoreExpensive: (r.nutPerKg / best.nutPerKg - 1) * 100,
      breakEvenPrice: best.nutPerKg * (r.edibleG / 1000),
    };
  }

  const savingsPct = (1 - best.nutPerKg / runnerUp.nutPerKg) * 100;
  const tie = verdicts[runnerUp.id].pctMoreExpensive < TIE_THRESHOLD_PCT;

  return { results, best, runnerUp, savingsPct, tie, verdicts };
}
