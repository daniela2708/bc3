import { describe, expect, it } from 'vitest';
import { monthOfDay } from '../data/calendar';
import { PRICE_GROUPS } from '../data/products';
import { EVENTS } from '../data/promos';
import { buildHeatmap, priceText } from './heatmap';
import { eventAgg, sumAggs, type EventCtx } from './metrics';

const ctx: EventCtx = { baselineWeeks: 4, level: 'category', itemMask: null, storeShare: null };
const all = EVENTS.map((e) => e.idx);
const aggOf = (e: number) => eventAgg(EVENTS[e], ctx);

describe('PH1 · heat map price and discount', () => {
  it('average retail = promo sales (selected basis, Net Customer by default) ÷ promo units of the events in the block; discount = mean Promo Depth %', () => {
    const map = buildHeatmap(all, aggOf, 'net', 'pg', 'lift');
    const row = map.rows[0];
    const m = row.cells.findIndex((c) => c.n > 0);
    const evs = all.filter((e) => EVENTS[e].pg === row.key && monthOfDay(EVENTS[e].start) - 1 === m);
    const a = sumAggs(evs.map(aggOf));
    const units = a.units.ea + a.units.lb;
    expect(row.cells[m].avgRetail).toBeCloseTo(a.net / units, 6);
    const gross = buildHeatmap(all, aggOf, 'gross', 'pg', 'lift').rows.find((r) => r.key === row.key)!.cells[m];
    expect(gross.avgRetail).toBeCloseTo(a.gross / units, 6);
    expect(row.cells[m].avgDepth).toBeCloseTo(evs.reduce((s, e) => s + EVENTS[e].depth, 0) / evs.length, 9);
    expect(row.cells[m].retailUom).toBe(PRICE_GROUPS[row.key].uom);
  });
  it('a block that mixes each and pound items has no average retail (never added together)', () => {
    const map = buildHeatmap(all, aggOf, 'net', 'cat', 'lift');
    const mixed = map.rows.flatMap((r) => r.cells).filter((c) => c.n > 0 && c.avgRetail === null);
    for (const c of mixed) {
      expect(c.retailUom).toBeNull();
      expect(priceText(c)).toBeNull();
      expect(c.avgDepth).not.toBeNull();
    }
  });
  it('empty months carry no price or discount', () => {
    const map = buildHeatmap(all.slice(0, 5), aggOf, 'net', 'pg', 'lift');
    for (const c of map.rows.flatMap((r) => r.cells).filter((x) => x.n === 0)) expect([c.avgRetail, c.avgDepth, c.retailUom]).toEqual([null, null, null]);
  });
  it('price text: per unit, per lb, or nothing', () => {
    expect(priceText({ avgRetail: 6.006, retailUom: 'ea' })).toBe('$6.01');
    expect(priceText({ avgRetail: 5.49, retailUom: 'lb' })).toBe('$5.49/lb');
    expect(priceText({ avgRetail: null, retailUom: null })).toBeNull();
    expect(priceText({ avgRetail: Number.NaN, retailUom: 'ea' })).toBeNull();
  });
});
