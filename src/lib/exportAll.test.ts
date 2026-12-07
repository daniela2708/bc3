import { describe, expect, it } from 'vitest';
import { CATEGORY_MANAGERS } from '../data/products';
import { filterRows, filtersSheet } from './exportAll';
import { AD_TYPES } from '../data/promos';
import { DEFAULT_STATE, offReason, TABS, type FilterState } from './filters';

const state = (over: Partial<FilterState>): FilterState => ({ ...structuredClone(DEFAULT_STATE), ...over });
const value = (rows: [string, string][], label: string) => rows.find((r) => r[0] === label)?.[1];

describe('Download all: Filters tab (HB5)', () => {
  it('lists the view, the period, every filter and the data note', () => {
    const rows = filterRows(state({ tab: 'hotbuy' }));
    expect(rows[0]).toEqual(['View', 'Hot Buy Performance']);
    for (const label of ['Period', 'Category manager', 'Department', 'Category', 'Subcategory', 'Price Group', 'SKU Number', 'Vendor / Brand', 'Promo Type', 'Region', 'District & Store'])
      expect(value(rows, label), label).toBeDefined();
    expect(value(rows, 'Category manager')).toBe('All');
    expect(rows.at(-1)![0]).toBe('Data');
  });

  it('shows the chosen category manager and the settings the view uses', () => {
    const rows = filterRows(state({ tab: 'scorecard', cm: 1 }));
    expect(value(rows, 'Category manager')).toBe(CATEGORY_MANAGERS[1]);
    expect(value(rows, 'Baseline window')).toBeTruthy();
    expect(value(rows, 'Sales basis')).toMatch(/Sales/);
    expect(value(rows, 'Cannibalization level')).toBeTruthy();
  });

  it('marks filters a view does not use instead of showing a stale value', () => {
    const adType = AD_TYPES[0].id;
    const off = TABS.find((t) => offReason(t.id, 'adType'))!.id;
    expect(value(filterRows(state({ tab: off, adType })), 'Ad Type / Vehicle')).toBe('Not a filter of this view');
    expect(value(filterRows(state({ tab: 'history', adType })), 'Ad Type / Vehicle')).toBe(AD_TYPES[0].label);
  });

  it('builds a two-column sheet with plain-text values', () => {
    const sheet = filtersSheet(state({ tab: 'post' }));
    expect(sheet.head).toEqual(['Filter', 'Value']);
    expect(sheet.rows.every((r) => r.length === 2 && r.every((c) => typeof c === 'string'))).toBe(true);
  });
});
