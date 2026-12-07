/**
 * Promo Shopper Impact (one view since the prototype review of Dec 7): the category summary and the default order of the
 * events table. Club card aggregates only (totals and averages per event or category, never a customer or card).
 */
import { CATS, PRICE_GROUPS } from '../data/products';
import { EVENTS } from '../data/promos';
import type { EventCtx } from './metrics';
import { shopperOf, type ShopperMetrics } from './shopper';

/**
 * Default order of the All events table: Promo Buyer Spend Change %, lowest first, so the promotions that did not work
 * come first (prototype review, Dec 7). No single shopper KPI is defined as "the" underperformance measure yet, so the
 * business's fallback applies; noted in CAMBIOS_PROTOTIPO_30NOV.md.
 */
export const SHOPPER_DEFAULT_SORT = { key: 'spend', dir: 'asc' } as const;

export interface CategoryRow {
  cat: number;
  label: string;
  events: number[];
  m: ShopperMetrics;
}

/** Category summary: club card aggregates per category (ratio of totals over its events), most buyers first. */
export function categorySummary(events: number[], ctx: EventCtx): CategoryRow[] {
  const byCat = new Map<number, number[]>();
  for (const e of events) {
    const c = PRICE_GROUPS[EVENTS[e].pg].cat;
    byCat.set(c, [...(byCat.get(c) ?? []), e]);
  }
  return [...byCat.entries()].map(([cat, list]) => ({ cat, label: CATS[cat].name, events: list, m: shopperOf(list, ctx) })).sort((a, b) => b.m.buyers - a.m.buyers || a.label.localeCompare(b.label));
}
