import { Sun, Moon, User } from "lucide-react";
import { useTheme } from "../../store/useTheme";
import { useLang } from "../../store/useLang";
import { useWorkspace } from "../../store/useWorkspace";
import { LANGS } from "../../i18n";

export default function TopBar() {
  const { theme, toggle } = useTheme();
  const { lang, setLang, t } = useLang();
  const nickname = useWorkspace(s => s.nickname);
  return (
    <header className="fixed top-0 inset-x-0 z-50 h-12 flex items-center gap-2 px-3 bg-white/90 backdrop-blur border-b border-gray-100">
      <div className="w-7 h-7 rounded-lg bg-black text-white grid place-items-center font-bold text-sm shrink-0">t.</div>
      <span className="font-bold text-sm truncate">{t("app")}</span>
      <div className="flex-1" />
      <span className="flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600 max-w-[110px] truncate shrink-0">
        <User size={12} className="shrink-0" /><span className="truncate">{nickname || "Guest"}</span>
      </span>
      <button onClick={toggle} title={t("theme")} className="w-8 h-8 grid place-items-center rounded-lg bg-gray-100 text-gray-600 shrink-0">
        {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
      </button>
      <select value={lang} onChange={e => setLang(e.target.value as any)} title={t("lang")}
        className="text-xs bg-gray-100 rounded-lg px-1.5 py-1.5 border-0 shrink-0 max-w-[92px]">
        {LANGS.map(l => <option key={l.code} value={l.code}>{l.flag} {l.code.toUpperCase()}</option>)}
      </select>
    </header>
  );
}
