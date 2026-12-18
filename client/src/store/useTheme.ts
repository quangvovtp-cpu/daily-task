import { create } from "zustand";
type T = "light" | "dark";
const load = (): T => (localStorage.getItem("theme") === "dark" ? "dark" : "light");
document.documentElement.dataset.theme = load();
export const useTheme = create<{ theme: T; toggle: () => void }>((set, get) => ({
  theme: load(),
  toggle: () => { const theme = get().theme === "dark" ? "light" : "dark"; localStorage.setItem("theme", theme); document.documentElement.dataset.theme = theme; set({ theme }); },
}));
