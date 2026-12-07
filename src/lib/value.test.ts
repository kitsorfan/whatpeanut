import { describe, expect, it } from 'vitest';
import {
  compareOffers,
  evaluateOffer,
  parseNumber,
  parseWeightGrams,
  shelledMultiplier,
  weightLooksLikeKg,
} from './value';

describe('parseNumber', () => {
  it('accepts comma and dot decimals', () => {
    expect(parseNumber('3,49')).toBe(3.49);
    expect(parseNumber('3.49')).toBe(3.49);
    expect(parseNumber(' 12 ')).toBe(12);
    expect(parseNumber(',5')).toBe(0.5);
  });

  it('rejects garbage, zero and negatives', () => {
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('0')).toBeNull();
    expect(parseNumber('-3')).toBeNull();
    expect(parseNumber('1.2.3')).toBeNull();
  });
});

describe('parseWeightGrams', () => {
  it('reads plain grams', () => {
    expect(parseWeightGrams('400')).toBe(400);
    expect(parseWeightGrams('250,5')).toBe(250.5);
  });

  it('reads thousands separators', () => {
    expect(parseWeightGrams('1.000')).toBe(1000);
    expect(parseWeightGrams('1,500')).toBe(1500);
  });

  it('treats small numbers as kilograms', () => {
    expect(parseWeightGrams('1')).toBe(1000);
    expect(parseWeightGrams('0,5')).toBe(500);
    expect(parseWeightGrams('1.5')).toBe(1500);
    expect(weightLooksLikeKg('0,5')).toBe(true);
    expect(weightLooksLikeKg('400')).toBe(false);
    expect(weightLooksLikeKg('1.000')).toBe(false);
  });
});

describe('shelledMultiplier', () => {
  it('matches the classic rules of thumb', () => {
    expect(shelledMultiplier(50)).toBe(2);
    expect(shelledMultiplier(53)).toBeCloseTo(1.887, 3); // pistachios ≈ ×1.9
    expect(shelledMultiplier(70)).toBeCloseTo(1.429, 3); // peanuts ≈ ×1.4
  });
});

describe('evaluateOffer', () => {
  it('counts only the nut part of an in-shell pack', () => {
    const r = evaluateOffer({ id: 'a', price: '4', weight: '1000', shelled: false }, 0, 70)!;
    expect(r.edibleG).toBe(700);
    expect(r.labelPerKg).toBe(4);
    expect(r.nutPerKg).toBeCloseTo(5.714, 3);
  });

  it('counts a shelled pack fully', () => {
    const r = evaluateOffer({ id: 'b', price: '3', weight: '600', shelled: true }, 1, 70)!;
    expect(r.edibleG).toBe(600);
    expect(r.nutPerKg).toBe(5);
  });

  it('returns null for incomplete input', () => {
    expect(evaluateOffer({ id: 'c', price: '', weight: '400', shelled: true }, 0, 70)).toBeNull();
  });
});

describe('compareOffers', () => {
  it('needs at least two complete packs', () => {
    const c = compareOffers([{ id: 'a', price: '3', weight: '400', shelled: true }], 70);
    expect(c.best).toBeNull();
  });

  it('picks the cheapest per kg of real nut, not per kg on the label', () => {
    // A: 400 g in shell for 2.00 € → 5.00 €/kg label, but 7.14 €/kg of nut
    // B: 600 g shelled for 4.00 €  → 6.67 €/kg label and of nut
    const c = compareOffers(
      [
        { id: 'a', price: '2', weight: '400', shelled: false },
        { id: 'b', price: '4', weight: '600', shelled: true },
      ],
      70,
    );
    expect(c.best?.id).toBe('b');
    expect(c.runnerUp?.id).toBe('a');
    expect(c.tie).toBe(false);
    expect(c.savingsPct).toBeCloseTo((1 - 6.6667 / 7.1429) * 100, 1);
    // A would need to cost 280 g × 6.667 €/kg = 1.87 € to tie
    expect(c.verdicts.a.breakEvenPrice).toBeCloseTo(1.867, 2);
    expect(c.verdicts.b.pctMoreExpensive).toBe(0);
  });

  it('calls near-equal packs a tie', () => {
    const c = compareOffers(
      [
        { id: 'a', price: '7', weight: '1000', shelled: false }, // 10.00 €/kg nut at 70 %
        { id: 'b', price: '10,1', weight: '1000', shelled: true }, // 10.10 €/kg
      ],
      70,
    );
    expect(c.best?.id).toBe('a');
    expect(c.tie).toBe(true);
  });

  it('keeps the earlier pack first on an exact tie', () => {
    const c = compareOffers(
      [
        { id: 'a', price: '5', weight: '500', shelled: true },
        { id: 'b', price: '5', weight: '500', shelled: true },
      ],
      70,
    );
    expect(c.best?.id).toBe('a');
    expect(c.tie).toBe(true);
  });
});
