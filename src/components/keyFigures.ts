import type { XCell, XSheet } from '../lib/xlsx';
import type { Tile } from './Blocks';
import { nodeText } from './ExportButton';

export const KEY_FIGURES_SHEET = 'Key figures';
export const KEY_FIGURES_HEAD = ['KPI', 'Value', 'Secondary value', 'Unit', 'Detail', 'Note'];

/** Unit column: one unit, or both values named when the tile shows two (Net Customer and Gross, ea and lb). */
function unitText(t: Tile): string {
  if (!t.pair) return t.unit ?? '';
  const [a, b] = t.pair;
  const units = a.unit === b.unit ? (a.unit ?? '') : `${a.unit ?? ''} / ${b.unit ?? ''}`;
  return `${units} (value: ${a.spoken}; secondary value: ${b.spoken})`;
}

/** "Definition pending (#N)", or the tile's status chip when it says something is pending. */
function noteText(t: Tile): string {
  if (t.pending !== undefined) return `Definition pending (#${t.pending})`;
  const chip = nodeText(t.chip);
  return /pending/i.test(chip) ? chip : '';
}

/**
 * Download all's "Key figures" tab (prototype review, Dec 7): one row per tile with its exact numbers (not the
 * compact text on screen), the unit, the line under the value and the pending note.
 */
export function keyFiguresSheet(caption: string, tiles: Tile[]): XSheet {
  const rows: XCell[][] = tiles.map((t) => {
    const main = t.pair ? t.pair[0].num : t.num;
    const value: XCell = main === undefined ? nodeText(t.value) : main;
    const secondary: XCell = t.pair ? (t.pair[1].num ?? null) : null;
    return [t.label, value, secondary, unitText(t), nodeText(t.sub), noteText(t)];
  });
  return { title: KEY_FIGURES_SHEET, subtitle: `${caption} · percentages in percent (29.8 = 29.8 %)`, head: KEY_FIGURES_HEAD, rows };
}
