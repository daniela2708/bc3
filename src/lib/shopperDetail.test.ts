import { describe, expect, it } from 'vitest';
import { CAT_ITEMS } from '../data/generate';
import { PRICE_GROUPS } from '../data/products';
import { EVENTS } from '../data/promos';
import { INTENSITY, intensityBand } from './fatigue';
import { categorySummaryRequested, DEFAULT_STATE, fromQuery, toQuery } from './filters';
import { categoryIntensity } from './shopperDetail';

const hb = EVENTS.find((e) => e.type === 'HB' && e.start > 400 && e.end + 40 < 1000)!;

describe('Promo Shopper Impact: old links with sp (subtabs removed Dec 7)', () => {
  it('sp is no longer part of the filters: old links read without error and the app never writes it back', () => {
    for (const sp of ['A', 'B', 'current', 'C', '%3Cscript%3E', '']) {
      const s = fromQuery(`tab=shopper&sp=${sp}`, EVENTS.length);
      expect(s.tab).toBe('shopper');
      expect('sp' in s).toBe(false);
      expect(toQuery(s)).not.toMatch(/(^|&)sp=/);
    }
    expect(toQuery({ ...DEFAULT_STATE, tab: 'shopper' })).not.toMatch(/(^|&)sp=/);
  });

  it('only sp=A on the Shopper Impact tab asks to open the Category summary', () => {
    expect(categorySummaryRequested('?tab=shopper&sp=A')).toBe(true);
    expect(categorySummaryRequested('tab=shopper&sp=A')).toBe(true);
    for (const q of ['?tab=shopper&sp=B', '?tab=shopper', '?tab=hotbuy&sp=A', '?sp=A', '?tab=shopper&sp=a', '?tab=shopper&sp=A%00']) expect(categorySummaryRequested(q), q).toBe(false);
  });
});

describe('Promo Shopper Impact category metrics', () => {
  it('promo intensity per category = item-days on offer ÷ (items × days); overlapping promos count a day once', () => {
    const cat = PRICE_GROUPS[hb.pg].cat;
    const items = CAT_ITEMS[cat];
    const from = hb.start - 27;
    const to = hb.end;
    let itemDays = 0;
    for (const i of items)
      for (let d = from; d <= to; d++) if (EVENTS.some((e) => PRICE_GROUPS[e.pg].cat === cat && PRICE_GROUPS[e.pg].items.includes(i) && e.start <= d && e.end >= d)) itemDays++;
    const v = categoryIntensity(cat, from, to)!;
    expect(v).toBeCloseTo(itemDays / (items.length * (to - from + 1)), 12);
    expect(v).toBeGreaterThan(0); // the event's own items are on offer
    expect(v).toBeLessThanOrEqual(1);
    // Only the event's own days: its items are on offer every day.
    expect(categoryIntensity(cat, hb.start, hb.end)!).toBeGreaterThanOrEqual(PRICE_GROUPS[hb.pg].items.length / items.length - 1e-12);
    expect(categoryIntensity(cat, -100, -50)).toBe(0); // before the data
    expect(categoryIntensity(cat, 10, 5)).toBeNull(); // empty period
    expect(INTENSITY).toEqual({ watch: 0.15, flag: 0.25 });
    expect(intensityBand(0.149)).toBe('ok');
    expect(intensityBand(0.15)).toBe('watch');
    expect(intensityBand(0.249)).toBe('watch');
    expect(intensityBand(0.25)).toBe('flag');
    expect(intensityBand(null)).toBeNull();
  });
});
