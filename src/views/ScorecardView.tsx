import { useMemo, useState } from 'react';
import { SectionHeading, ViewSummary } from '../components/Blocks';
import { HierTable, type HierCol, type HierRow } from '../components/HierTable';
import { Term } from '../components/Term';
import { InfoTip, Pending, Segmented } from '../components/ui';
import { CATEGORY_MANAGERS, CATS, PRICE_GROUPS } from '../data/products';
import { EVENTS, PROMO_LABEL } from '../data/promos';
import { useFilters } from '../lib/filterStore';
import { signedMoney } from '../lib/format';
import { derive, eventAgg, sumAggs, type Agg, type Metrics } from '../lib/metrics';
import { getScope } from '../lib/selectors';
import { VIEW_INFO } from '../lib/viewInfo';
import { basisWord, EmptyState, eventDates, METRIC_COLS, SettingTags, ViewControls } from './common';

/** The four measures of the scorecard (prototype review, Nov 30), with their usual column definitions. */
const MEASURES = ['catIncSales', 'cannSales', 'netIncSales', 'netIncGm'].map((k) => METRIC_COLS[k]);

const COLUMNS: HierCol[] = [
  { key: 'cm', label: 'Category manager', left: true, title: 'Fictional labels, one per category (dummy data). Group the rows by category manager and sort Net Incremental GM $ ascending to see each manager’s worst promotions first.' },
  { key: 'type', label: 'Promo Type', left: true },
  { key: 'dates', label: 'Dates', left: true },
  ...MEASURES,
];

type Grouping = 'promo' | 'cm';

const cmOfEvent = (e: number) => CATS[PRICE_GROUPS[EVENTS[e].pg].cat].cm;

function measureCells(m: Metrics) {
  const cells: HierRow['cells'] = {};
  const sort: HierRow['sort'] = {};
  for (const c of MEASURES) {
    cells[c.key] = c.cell(m);
    sort[c.key] = c.sort(m);
  }
  return { cells, sort };
}

/**
 * Scorecard: every promotion in the selection at price group level, one row each, with the four category measures.
 * Every column sorts (both ways); grouped by category manager, sorting also orders the promotions inside each group,
 * so Net Incremental GM $ ascending lists each manager's worst promotions first.
 */
export default function ScorecardView() {
  const { state } = useFilters();
  const scope = useMemo(() => getScope(state), [state]);
  const basis = state.basis;
  const [grouping, setGrouping] = useState<Grouping>('promo');

  const data = useMemo(() => {
    const aggs = new Map<number, Agg>();
    for (const e of scope.events) aggs.set(e, eventAgg(EVENTS[e], scope.ctx));
    const row = (e: number): HierRow => {
      const ev = EVENTS[e];
      const m = derive(aggs.get(e)!, basis);
      const { cells, sort } = measureCells(m);
      const cm = CATEGORY_MANAGERS[cmOfEvent(e)];
      return {
        id: `e${e}`,
        label: PRICE_GROUPS[ev.pg].name,
        sub: `${ev.id} · ${CATS[PRICE_GROUPS[ev.pg].cat].name}`,
        cells: { ...cells, cm, type: PROMO_LABEL[ev.type], dates: eventDates(ev) },
        sort: { ...sort, label: PRICE_GROUPS[ev.pg].name, cm, type: PROMO_LABEL[ev.type], dates: ev.start },
      };
    };
    const total = derive(sumAggs([...aggs.values()]), basis);
    const t = measureCells(total);
    const totalRow: HierRow = { id: 'total', label: 'Total', sub: `${scope.events.length} promotion${scope.events.length === 1 ? '' : 's'}`, cells: t.cells, sort: t.sort };
    if (grouping === 'promo') return { rows: scope.events.map(row), total: totalRow, all: total };
    const byCm = new Map<number, number[]>();
    for (const e of scope.events) byCm.set(cmOfEvent(e), [...(byCm.get(cmOfEvent(e)) ?? []), e]);
    const rows: HierRow[] = [...byCm.entries()].map(([cm, list]) => {
      const { cells, sort } = measureCells(derive(sumAggs(list.map((e) => aggs.get(e)!)), basis));
      return {
        id: `cm${cm}`,
        label: CATEGORY_MANAGERS[cm],
        sub: `${list.length} promotion${list.length === 1 ? '' : 's'}`,
        // The group row already names the manager; its Category manager cell stays empty (the promotion rows show it).
        cells: { ...cells, cm: '' },
        sort: { ...sort, label: CATEGORY_MANAGERS[cm], cm: CATEGORY_MANAGERS[cm] },
        children: list.map(row),
      };
    });
    return { rows, total: totalRow, all: total };
  }, [scope, basis, grouping]);

  if (scope.events.length === 0)
    return (
      <>
        <Heading />
        <ViewControls />
        <EmptyState>No promotions start in {scope.range.label} for the current filters. Try a longer period or clear a filter.</EmptyState>
      </>
    );

  const worst = data.rows.length && grouping === 'promo' ? [...data.rows].sort((a, b) => Number(a.sort.netIncGm ?? 0) - Number(b.sort.netIncGm ?? 0))[0] : null;

  return (
    <>
      <Heading />
      <ViewControls />
      <ViewSummary>
        {scope.events.length} promotions starting {scope.range.label} ({basisWord(basis)}): Category Incremental Sales <b>{signedMoney(data.all.catIncSales)}</b>, Net Incremental GM <b>{signedMoney(data.all.netIncGm)}</b>.
        {worst && (
          <>
            {' '}
            Lowest Net Incremental GM: <b>{String(worst.label)}</b> ({String(worst.cells.cm)}).
          </>
        )}
      </ViewSummary>
      <section className="card table-card scorecard-card" aria-label="Scorecard">
        <header className="table-head">
          <div>
            <h3 className="chart-title">
              Every promotion by <Term id="priceGroup">price group</Term> <Pending q={3} />
            </h3>
            <p className="block-tags">
              <SettingTags block="table" />
            </p>
            <p className="chart-sub">
              One row per <Term id="event">event</Term>, all promo types. Sort any column; group by category manager to rank each manager&apos;s promotions.
            </p>
          </div>
          <span className="toggle-group rows-control">
            <span className="toggle-label">
              Rows <InfoTip text="Affects: this table only (how its rows are grouped). Totals stay the same." label="Rows: what it affects" />
            </span>
            <Segmented<Grouping>
              small
              label="Scorecard rows"
              value={grouping}
              onChange={setGrouping}
              options={[
                { value: 'promo', label: 'Promotion' },
                { value: 'cm', label: 'Category manager' },
              ]}
            />
          </span>
        </header>
        <HierTable hierarchy="Price group · event" columns={COLUMNS} rows={data.rows} total={data.total} defaultSort={{ key: 'netIncGm', dir: 'desc' }} tableId="score" exportTitle="Scorecard" maxHeight={900} />
      </section>
    </>
  );
}

function Heading() {
  return <SectionHeading title="Scorecard" objective={VIEW_INFO.scorecard.objective} />;
}
