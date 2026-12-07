/**
 * "Download all (Excel)" (HB5, prototype review): the first tab of the workbook lists the filters and calculation
 * settings applied to the view, so the file can be read on its own (for example uploaded to Copilot).
 */
import { AS_OF_DAY, formatDay } from '../data/calendar';
import { BRANDS, CATEGORY_MANAGERS, CATS, DEPTS, ITEMS, itemCode, PRICE_GROUPS, SUBS, VENDORS } from '../data/products';
import { AD_TYPES, DEPTH_BANDS, EVENTS, eventLabel, PROMO_LABEL } from '../data/promos';
import { baselineText, effectiveBaseline } from './baseline';
import { effectiveTime, offReason, promoTypesFor, resolveTime, TABS, type FilterKey, type FilterState } from './filters';
import { CANN_LEVELS } from './metrics';
import { barSettings, BLOCK_LABEL, blockSettings, type BlockId, type SettingKey } from './settings';
import { WEIGHT_SETS } from './scoring';
import type { XSheet } from './xlsx';

const NOT_USED = 'Not a filter of this view';
const ALL = 'All';

/** Settings a view shows anywhere (settings bar or a block header). */
function viewSettings(state: FilterState): Set<SettingKey> {
  const out = new Set<SettingKey>(barSettings(state.tab));
  for (const b of Object.keys(BLOCK_LABEL) as BlockId[])
    for (const k of blockSettings(state.tab, b)) out.add(k);
  return out;
}

/** Rows "Filter | Value" for the Filters tab. Product and promotion filters a view does not use say so. */
export function filterRows(state: FilterState): [string, string][] {
  const tab = TABS.find((t) => t.id === state.tab)!;
  const range = resolveTime(effectiveTime(state), state.tab);
  const used = (k: FilterKey, value: string) => (offReason(state.tab, k) ? NOT_USED : value);
  const vb = state.vb.startsWith('v:') ? `Vendor: ${VENDORS[Number(state.vb.slice(2))]}` : state.vb.startsWith('b:') ? `Brand: ${BRANDS[Number(state.vb.slice(2))]}` : ALL;
  const types = promoTypesFor(state.tab);
  const promoType = state.promoType !== 'all' && types.includes(state.promoType) ? PROMO_LABEL[state.promoType] : types.length === 1 ? PROMO_LABEL[types[0]] : ALL;
  const places = [state.districts.length ? `Districts ${state.districts.join(', ')}` : '', state.stores.length ? `Stores ${state.stores.join(', ')}` : ''].filter(Boolean).join('; ') || ALL;
  const rows: [string, string][] = [
    ['View', tab.label],
    ['Period', `${range.name} (${range.label})`],
    ['Category manager', used('cm', state.cm >= 0 ? CATEGORY_MANAGERS[state.cm] : ALL)],
    ['Department', used('dept', state.dept >= 0 ? DEPTS[state.dept].name : ALL)],
    ['Category', used('cat', state.cat >= 0 ? CATS[state.cat].name : ALL)],
    ['Subcategory', used('sub', state.sub >= 0 ? SUBS[state.sub].name : ALL)],
    ['Price Group', used('pg', state.pg >= 0 ? PRICE_GROUPS[state.pg].name : ALL)],
    ['Pasted UPC / PLU list', used('pg', state.codes.length ? state.codes.map((i) => itemCode(ITEMS[i])).join(', ') : 'None')],
    ['SKU Number', used('item', state.item >= 0 ? `${ITEMS[state.item].sku} · ${ITEMS[state.item].name}` : ALL)],
    ['Include price group', offReason(state.tab, 'pg') && offReason(state.tab, 'item') ? NOT_USED : state.pgLinks ? 'On' : 'Off'],
    ['Vendor / Brand', used('vb', vb)],
    ['Promo Type', used('promoType', promoType)],
    ['Promo Event', used('event', state.event >= 0 ? eventLabel(EVENTS[state.event]) : ALL)],
    ['Ad Type / Vehicle', used('adType', state.adType === 'all' ? ALL : AD_TYPES.find((a) => a.id === state.adType)!.label)],
    ['Promo Depth Band', used('depthBand', state.depthBand === 'all' ? ALL : DEPTH_BANDS.find((d) => d.id === state.depthBand)!.label)],
    ['Region', used('location', state.region > 0 ? `Region ${state.region}` : ALL)],
    ['District & Store', used('location', places)],
  ];
  const settings = viewSettings(state);
  if (settings.has('baseline')) rows.push(['Baseline window', baselineText(effectiveBaseline(state.tab, state.baseline))]);
  if (settings.has('basis')) rows.push(['Sales basis', state.basis === 'net' ? 'Net Customer Sales' : 'Gross Sales']);
  if (settings.has('cann')) rows.push(['Cannibalization level', CANN_LEVELS.find((l) => l.id === state.level)!.label]);
  if (settings.has('weights')) rows.push(['Hot Buy Score weights', WEIGHT_SETS.find((w) => w.id === state.weights)!.label]);
  rows.push(['Data', `Illustrative data only (simulated), as of ${formatDay(AS_OF_DAY)}`]);
  return rows;
}

export function filtersSheet(state: FilterState): XSheet {
  const tab = TABS.find((t) => t.id === state.tab)!;
  return {
    title: `${tab.label} · Filters`,
    subtitle: 'Filters and calculation settings applied to every tab of this workbook',
    head: ['Filter', 'Value'],
    rows: filterRows(state),
  };
}
