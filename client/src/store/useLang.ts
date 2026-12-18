import { create } from "zustand";
import { DICT, type Lang } from "../i18n";
import { EXTRA } from "../i18n-extra";
import { OFFERS } from "../i18n-offers";
import { DASH } from "../i18n-dash";

type TFn = (k: string, vars?: Record<string, string | number>) => string;

const makeT = (lang: Lang): TFn => (k, vars) => {
  let s = DASH[lang]?.[k] ?? OFFERS[lang]?.[k] ?? EXTRA[lang]?.[k] ?? DICT[lang]?.[k] ?? DASH.en[k] ?? OFFERS.en[k] ?? EXTRA.en[k] ?? DICT.en[k] ?? k;
  if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace("{" + a + "}", String(b));
  return s;
};

const load = (): Lang => {
  const v = localStorage.getItem("lang");
  return v && v in DICT ? (v as Lang) : "vi";
};

interface L { lang: Lang; t: TFn; setLang: (l: Lang) => void; }

const initial = load();
document.documentElement.lang = initial;

export const useLang = create<L>((set) => ({
  lang: initial,
  t: makeT(initial),
  setLang: (l) => {
    localStorage.setItem("lang", l);
    document.documentElement.lang = l;
    set({ lang: l, t: makeT(l) });
  },
}));
