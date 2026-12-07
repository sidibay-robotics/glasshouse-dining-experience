import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { findItem, type MenuItem } from "./menu";
import { defaultSelections, orderTotals, type BasketLine, type OrderMode, type Selections, type Totals } from "./pricing";
import { site } from "./site";

type Customising = { item: MenuItem; line?: BasketLine } | null;

type BasketValue = {
  lines: BasketLine[];
  count: number;
  mode: OrderMode;
  setMode: (mode: OrderMode) => void;
  totals: Totals;
  add: (item: MenuItem, selections?: Selections, note?: string, quantity?: number) => void;
  update: (lineId: string, patch: Partial<Omit<BasketLine, "lineId" | "itemId">>) => void;
  remove: (lineId: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  customising: Customising;
  customise: (item: MenuItem, line?: BasketLine) => void;
  closeCustomise: () => void;
};

const BasketContext = createContext<BasketValue | null>(null);
const STORAGE_KEY = "restaurant-basket-v1";

export function BasketProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<BasketLine[]>([]);
  const [mode, setMode] = useState<OrderMode>("collection");
  const [open, setOpen] = useState(false);
  const [customising, setCustomising] = useState<Customising>(null);
  const loaded = useRef(false);

  // The basket lives on this device only; it is read after the first paint.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { lines?: BasketLine[]; mode?: OrderMode };
        if (Array.isArray(parsed.lines)) setLines(parsed.lines.filter((l) => findItem(l.itemId)));
        if (parsed.mode === "delivery" || parsed.mode === "collection") setMode(parsed.mode);
      }
    } catch {
      // A corrupt saved basket is ignored.
    }
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, mode }));
  }, [lines, mode]);

  const add = useCallback<BasketValue["add"]>((item, selections, note = "", quantity = 1) => {
    const lineId = `${item.id}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    setLines((prev) => [
      ...prev,
      { lineId, itemId: item.id, quantity, selections: selections ?? defaultSelections(item), note },
    ]);
  }, []);

  const update = useCallback<BasketValue["update"]>((lineId, patch) => {
    setLines((prev) =>
      prev.flatMap((line) => {
        if (line.lineId !== lineId) return [line];
        const next = { ...line, ...patch };
        return next.quantity < 1 ? [] : [next];
      }),
    );
  }, []);

  const remove = useCallback((lineId: string) => {
    setLines((prev) => prev.filter((line) => line.lineId !== lineId));
  }, []);

  const clear = useCallback(() => setLines([]), []);
  const customise = useCallback((item: MenuItem, line?: BasketLine) => {
    setCustomising(line ? { item, line } : { item });
  }, []);
  const closeCustomise = useCallback(() => setCustomising(null), []);

  const value = useMemo<BasketValue>(() => {
    const totals = orderTotals(lines, findItem, mode, site);
    const count = lines.reduce((sum, line) => sum + line.quantity, 0);
    return { lines, count, mode, setMode, totals, add, update, remove, clear, open, setOpen, customising, customise, closeCustomise };
  }, [lines, mode, open, customising, add, update, remove, clear, customise, closeCustomise]);

  return <BasketContext.Provider value={value}>{children}</BasketContext.Provider>;
}

export function useBasket(): BasketValue {
  const value = useContext(BasketContext);
  if (!value) throw new Error("useBasket must be used inside BasketProvider");
  return value;
}
