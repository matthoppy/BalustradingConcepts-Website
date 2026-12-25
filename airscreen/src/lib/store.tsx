import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { DesignName, Dims } from "../data/covers";
import type { Axis } from "./fit";
import type { Photo } from "./photos";

export type Method = "photo" | "model" | "tape";

export interface Selection {
  method: Method;
  /** The heat pump as it sits, or null until something is measured or looked up. */
  unit: Dims | null;
  /** Which of the three sizes they measured themselves. The rest come from the maker's data sheet. */
  measured: Axis[];
  /** The model the size came from, or what they typed. */
  model: string;
  design: DesignName | "Not sure";
  colour: string;
}

interface Store extends Selection {
  photos: Photo[];
  update: (change: Partial<Selection>) => void;
  setPhotos: (change: (photos: Photo[]) => Photo[]) => void;
}

const empty: Selection = { method: "photo", unit: null, measured: [], model: "", design: "Louvre", colour: "Black" };
const KEY = "airscreen-selection";
const StoreContext = createContext<Store | null>(null);

/** What the visitor has picked so far. Kept for the visit so it follows them from page to page. */
export function StoreProvider({ children, start }: { children: ReactNode; start?: Partial<Selection> }) {
  const [selection, setSelection] = useState<Selection>({ ...empty, ...start });
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [restored, setRestored] = useState(false);

  // After the first paint, so the page matches the prerendered HTML.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Partial<Selection> | null;
      if (saved) setSelection((s) => ({ ...s, ...saved, ...start }));
    } catch {
      // Private browsing: nothing saved, nothing lost.
    }
    setRestored(true);
    // Once, on arrival.
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      sessionStorage.setItem(KEY, JSON.stringify(selection));
    } catch {
      // As above.
    }
  }, [selection, restored]);

  const store = useMemo<Store>(
    () => ({ ...selection, photos, setPhotos, update: (change) => setSelection((s) => ({ ...s, ...change })) }),
    [selection, photos],
  );
  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const store = useContext(StoreContext);
  if (!store) throw new Error("useStore outside StoreProvider");
  return store;
}
