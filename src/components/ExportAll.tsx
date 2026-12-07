/* eslint-disable react-refresh/only-export-components -- the registry provider, its hook and the button belong together */
import { FileDown } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, type ReactNode, type RefObject } from 'react';
import { filtersSheet } from '../lib/exportAll';
import { TABS } from '../lib/filters';
import { useFilters } from '../lib/filterStore';
import { downloadWorkbook, type NamedSheet, type XSheet } from '../lib/xlsx';

/**
 * "Download all (Excel)" (HB5, prototype review): every chart and table of the view registers how it exports itself
 * (the same sheet as its own Excel button); the button builds one workbook with a Filters tab first, then one tab per
 * chart and table in the order they appear on the page.
 */
interface Entry {
  el: RefObject<HTMLElement | null>;
  name: string;
  get: () => XSheet;
  /** Lower ranks come first (Key figures: 0, right after Filters); same rank: page order. */
  rank: number;
}

interface Registry {
  set: (id: string, entry: Entry) => void;
  remove: (id: string) => void;
  entries: () => Entry[];
}

const RegistryContext = createContext<Registry | null>(null);

export function ExportRegistryProvider({ children }: { children: ReactNode }) {
  const map = useRef(new Map<string, Entry>());
  const api = useMemo<Registry>(
    () => ({
      set: (id, entry) => void map.current.set(id, entry),
      remove: (id) => void map.current.delete(id),
      entries: () => [...map.current.values()],
    }),
    [],
  );
  return <RegistryContext.Provider value={api}>{children}</RegistryContext.Provider>;
}

/** Registers a chart or table sheet while it is mounted (no-op outside a provider). */
export function useRegisterSheet(el: RefObject<HTMLElement | null>, name: string, get: () => XSheet, rank = 1) {
  const registry = useContext(RegistryContext);
  const id = useId();
  const latest = useRef(get);
  latest.current = get;
  useEffect(() => {
    if (!registry) return;
    registry.set(id, { el, name, get: () => latest.current(), rank });
    return () => registry.remove(id);
  }, [registry, id, el, name, rank]);
}

/** Registered sheets by rank, then in page order (document position of each block). */
export function sheetsInPageOrder(entries: Entry[]): Entry[] {
  return entries.filter((e) => e.el.current && e.el.current.isConnected).sort((a, b) => a.rank - b.rank || (a.el.current!.compareDocumentPosition(b.el.current!) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
}

export function DownloadAllButton() {
  const registry = useContext(RegistryContext);
  const { state } = useFilters();
  const onClick = useCallback(() => {
    if (!registry) return;
    const tab = TABS.find((t) => t.id === state.tab)!;
    const sheets: NamedSheet[] = [
      { sheet: filtersSheet(state), name: 'Filters' },
      ...sheetsInPageOrder(registry.entries()).map((e) => ({
        sheet: e.get(),
        name: e.name,
      })),
    ];
    downloadWorkbook(sheets, `${tab.label} all ${new Date().toISOString().slice(0, 10)}`);
  }, [registry, state]);
  return (
    <button type="button" className="btn-outline download-all" onClick={onClick} title="One Excel workbook: a Filters tab, then one tab per chart and table of this view, with the current filters">
      <FileDown size={15} aria-hidden="true" />
      Download all (Excel)
    </button>
  );
}
