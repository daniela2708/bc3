import { describe, expect, it } from 'vitest';
import { KPI_DEFINITIONS, withRandomWeightNote } from '../lib/definitions';
import { METRIC_COLS } from './common';

/** Open-question numbers cited more than once in one text. */
const repeated = (text: string) => {
  const counts = new Map<string, number>();
  for (const m of text.matchAll(/#(\d+)\b/g)) counts.set(m[1], (counts.get(m[1]) ?? 0) + 1);
  return [...counts].filter(([, n]) => n > 1).map(([q]) => `#${q}`);
};

describe('tooltips name each open question once', () => {
  it('Category Incremental GM $ says once that funding is pending (#7) and that it is before vendor funding', () => {
    const t = METRIC_COLS.catIncGm.title ?? '';
    expect(t.match(/#7/g)?.length).toBe(1);
    expect(t).toContain('Category level, before vendor funding. Whether to include funding is pending (#7).');
  });

  it('Promo GM $ and Promo GM % cite #15 once and keep the random weight note', () => {
    for (const key of ['gm', 'gmPct'] as const) {
      const t = METRIC_COLS[key].title ?? '';
      expect(t.match(/#15/g)?.length, key).toBe(1);
      expect(t, key).toContain('Random weight cost is being corrected; meat scope pending');
    }
  });

  it('no column tooltip repeats an open-question number', () => {
    const bad = Object.values(METRIC_COLS)
      .map((c) => [c.key, repeated(c.title ?? '')] as const)
      .filter(([, r]) => r.length);
    expect(bad).toEqual([]);
  });

  it('no KPI definition note repeats an open-question number', () => {
    const bad = KPI_DEFINITIONS.map((d) => [d.id, repeated(d.note ?? '')] as const).filter(([, r]) => r.length);
    expect(bad).toEqual([]);
  });

  it('the random weight note names #15 only when the text does not', () => {
    expect(withRandomWeightNote('Units.')).toBe('Units. Random weight cost is being corrected; meat scope pending (#15).');
    expect(withRandomWeightNote('Cost (#15).')).toBe('Cost (#15). Random weight cost is being corrected; meat scope pending.');
  });
});
