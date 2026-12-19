import { create } from "zustand";

export type Page = "dashboard" | "analytics" | "documents" | "settings" | "checkup" | "system" | "admin" | "space" | "data";
const PAGES: Page[] = ["dashboard", "analytics", "documents", "settings", "checkup", "system", "admin", "space", "data"];

const isPage = (v: string): v is Page => (PAGES as string[]).includes(v);
const fromHash = (): Page | null => {
  const h = location.hash.replace(/^#\/?/, "").trim();
  return isPage(h) ? h : null;
};
const initial = (): Page => {
  const h = fromHash();
  if (h) return h;
  const saved = localStorage.getItem("page") || "";
  return isPage(saved) ? saved : "dashboard";
};

export const useRoute = create<{ page: Page; go: (p: Page) => void; sync: () => void }>((set, get) => ({
  page: initial(),
  go: (p) => {
    localStorage.setItem("page", p);
    if (location.hash !== "#" + p) history.replaceState(null, "", "#" + p);
    set({ page: p });
    window.scrollTo({ top: 0, behavior: "smooth" });
  },
  sync: () => {
    const h = fromHash();
    if (h && h !== get().page) { localStorage.setItem("page", h); set({ page: h }); }
  },
}));
