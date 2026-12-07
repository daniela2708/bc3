import { describe, expect, it } from 'vitest';
import { METRIC_COLS } from './common';

describe('column tooltips', () => {
  it('Category Incremental GM $ says once that funding is pending (#7) and that it is before vendor funding', () => {
    const t = METRIC_COLS.catIncGm.title ?? '';
    expect(t.match(/#7/g)?.length).toBe(1);
    expect(t).toContain('Category level, before vendor funding. Whether to include funding is pending (#7).');
  });
});
