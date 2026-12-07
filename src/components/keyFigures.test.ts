import { describe, expect, it } from 'vitest';
import { fig, salesPair, unitsTile, uomTile } from '../views/common';
import { buildWorkbook } from '../lib/xlsx';
import type { Tile } from './Blocks';
import { KEY_FIGURES_HEAD, keyFiguresSheet } from './keyFigures';

const tiles: Tile[] = [
  { label: 'Promo Sales $', info: '', pair: salesPair(1_234_567.891, 1_100_000.4, 'net') },
  { label: 'Promo Units', info: '', ...unitsTile({ ea: 52_340, lb: 1_240.456 }) },
  { label: 'Sales Lift %', info: '', ...fig('+29.8 %', 0.29812, '%'), pending: 4 },
  { label: 'Unit Lift %', info: '', ...uomTile({ ea: 0.31, lb: null }, true) },
  { label: 'Net Incremental GM $', info: '', ...fig('—', null, '$'), sub: '3 of 12 below zero' },
];

describe('Download all: Key figures tab', () => {
  const sheet = keyFiguresSheet('Last 13 weeks · 12 Hot Buys', tiles);

  it('has one row per tile with KPI, value, secondary value, unit, detail and note', () => {
    expect(sheet.head).toEqual(KEY_FIGURES_HEAD);
    expect(sheet.rows.map((r) => r[0])).toEqual(tiles.map((t) => t.label));
  });

  it('keeps exact numbers, not the compact text on screen', () => {
    const [sales, units, lift, unitLift, netInc] = sheet.rows;
    expect(sales.slice(1, 3)).toEqual([1_100_000.4, 1_234_567.89]);
    expect(sales[3]).toBe('$ (value: Net Customer Sales; secondary value: Gross Sales)');
    expect(units.slice(1, 4)).toEqual([52_340, 1_240.46, 'ea / lb (value: Units (each); secondary value: Pounds)']);
    expect(lift.slice(1, 4)).toEqual([29.812, null, '%']);
    expect(unitLift[1]).toBe(31);
    expect(netInc[1]).toBeNull();
    for (const r of sheet.rows) expect(r[1] === null || typeof r[1] === 'number').toBe(true);
  });

  it('notes Definition pending with its question number and keeps the line under the value', () => {
    expect(sheet.rows[2][5]).toBe('Definition pending (#4)');
    expect(sheet.rows[4][4]).toBe('3 of 12 below zero');
    expect(sheet.rows[0][5]).toBe('');
  });

  it('writes the values as numeric cells', () => {
    const text = new TextDecoder().decode(buildWorkbook([{ sheet, name: 'Key figures' }]));
    expect(text).toContain('<v>1100000.4</v>');
    expect(text).toContain('<v>29.812</v>');
    expect(text).not.toContain('$1.1M');
  });
});
