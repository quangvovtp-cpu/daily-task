import { create } from "zustand";
import { DICT, type Lang } from "../i18n";
interface L { lang: Lang; setLang: (l: Lang) => void; t: (k: string, vars?: Record<string, string | number>) => string; }
const load = (): Lang => { const v = localStorage.getItem("lang"); return v && v in DICT ? (v as Lang) : "vi"; };
export const useLang = create<L>((set, get) => ({
  lang: load(),
  setLang: (lang) => { localStorage.setItem("lang", lang); set({ lang }); },
  t: (k, vars) => { let s = DICT[get().lang][k] ?? DICT.en[k] ?? k; if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace("{" + a + "}", String(b)); return s; },
}));
