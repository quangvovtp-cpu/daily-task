import { create } from "zustand";
import * as api from "../api/client";
import type { SpendEntry } from "../types";

interface S {
  date: string; entries: SpendEntry[]; loading: boolean; undo: SpendEntry[] | null;
  load: (date?: string) => Promise<void>;
  refresh: () => Promise<void>;
  adjust: (delta: number) => Promise<void>;
  add: (b: Partial<SpendEntry>) => Promise<void>;
  update: (id: string, b: Partial<SpendEntry>) => Promise<void>;
  remove: (ids: string[]) => Promise<void>;
  undoRemove: () => Promise<void>;
  reorder: (ids: string[]) => Promise<void>;
}
const today = () => new Date().toISOString().slice(0, 10);

export const useSpend = create<S>((set, get) => ({
  date: today(), entries: [], loading: false, undo: null,
  load: async (date) => {
    const d = date || get().date;
    set({ loading: true, date: d });
    try { const r = await api.fetchSpend(d); set({ entries: r.entries, loading: false }); }
    catch { set({ loading: false }); }
  },
  refresh: async () => { try { const r = await api.fetchSpend(get().date); set({ entries: r.entries }); } catch {} },
  adjust: async (delta) => {
    const prev = get().entries;
    set({ entries: prev.map(e => e.label === "Quick" ? { ...e, amount: Math.max(0, e.amount + delta) } : e) });
    try { const r = await api.adjustSpend(get().date, delta); set({ entries: r.entries }); }
    catch { set({ entries: prev }); }
  },
  add: async (b) => {
    const tmp: SpendEntry = { id: "tmp" + Date.now(), date: get().date, label: b.label || "Khoản chi",
      category: (b.category as any) || "other", amount: b.amount || 0, kind: (b.kind as any) || "expense",
      note: b.note, order: get().entries.length, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    set({ entries: [...get().entries, tmp] });
    try { const e = await api.addSpend({ ...b, date: get().date }); set({ entries: get().entries.map(x => x.id === tmp.id ? e : x) }); }
    catch { set({ entries: get().entries.filter(x => x.id !== tmp.id) }); }
  },
  update: async (id, b) => {
    const prev = get().entries;
    set({ entries: prev.map(e => e.id === id ? { ...e, ...b } : e) });
    try { await api.updateSpend(id, b); } catch { set({ entries: prev }); }
  },
  remove: async (ids) => {
    const prev = get().entries;
    const removed = prev.filter(e => ids.includes(e.id));
    set({ entries: prev.filter(e => !ids.includes(e.id)), undo: removed });
    try { for (const id of ids) await api.deleteSpend(id); } catch { set({ entries: prev, undo: null }); }
  },
  undoRemove: async () => {
    const u = get().undo; if (!u) return;
    set({ undo: null });
    for (const e of u) await api.addSpend({ ...e, date: get().date });
    await get().load();
  },
  reorder: async (ids) => {
    const map = new Map(get().entries.map(e => [e.id, e]));
    const next = ids.map(id => map.get(id)!).filter(Boolean);
    set({ entries: next });
    try { await api.reorderSpend(ids); } catch { await get().load(); }
  },
}));
