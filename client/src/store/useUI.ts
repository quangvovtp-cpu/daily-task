import { create } from "zustand";
type Tab = "Recently"|"Today"|"Upcoming"|"Later";
interface UI {
  query: string; tab: Tab; date: string; categoryId: string; showForm: boolean;
  setQuery: (s: string) => void; setTab: (t: Tab) => void; setDate: (d: string) => void;
  setCategory: (c: string) => void; setShowForm: (b: boolean) => void;
}
export const useUI = create<UI>((set) => ({
  query: "", tab: "Recently", date: new Date().toISOString().slice(0,10), categoryId: "all", showForm: false,
  setQuery: (query) => set({ query }), setTab: (tab) => set({ tab }), setDate: (date) => set({ date }),
  setCategory: (categoryId) => set({ categoryId }), setShowForm: (showForm) => set({ showForm }),
}));
