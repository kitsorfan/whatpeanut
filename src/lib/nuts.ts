export type NutId = 'peanut' | 'pistachio' | 'almond' | 'walnut' | 'hazelnut' | 'custom';

export interface NutInfo {
  id: NutId;
  /** Typical share of the in-shell weight that is edible kernel, in % */
  yieldPct: number;
  /** Typical range in %, shown as a hint */
  range: [number, number];
}

/**
 * Kernel share of in-shell weight. These are rough averages: real bags vary with
 * variety, size, moisture and salt. The app lets you override them with a slider.
 *  - Pistachio: shell ≈ 45–47 % of weight (UC Cooperative Extension) → ~53–55 % kernel
 *  - Peanut: US grade standards expect ≥ 65–69 % sound mature kernels; ~70 % is typical
 *  - Almond: depends hugely on shell hardness (hard ~30–40 %, soft/paper ~55–65 %)
 *  - Walnut / hazelnut: ~40–50 %
 */
export const NUTS: NutInfo[] = [
  { id: 'peanut', yieldPct: 70, range: [65, 75] },
  { id: 'pistachio', yieldPct: 53, range: [50, 56] },
  { id: 'almond', yieldPct: 35, range: [25, 65] },
  { id: 'walnut', yieldPct: 45, range: [40, 50] },
  { id: 'hazelnut', yieldPct: 48, range: [42, 52] },
  { id: 'custom', yieldPct: 50, range: [20, 90] },
];

export const YIELD_MIN = 20;
export const YIELD_MAX = 90;

export function getNut(id: NutId): NutInfo {
  return NUTS.find((n) => n.id === id) ?? NUTS[0];
}

export function isNutId(v: unknown): v is NutId {
  return typeof v === 'string' && NUTS.some((n) => n.id === v);
}
