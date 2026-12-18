import { useApp } from "../../store/useAppStore";
import { useUI } from "../../store/useUI";
import { useLang } from "../../store/useLang";
export default function Timeline() {
  const tasks = useApp(s => s.tasks);
  const date = useUI(s => s.date);
  const t = useLang(s => s.t);
  const items = tasks.filter(x => x.date === date && x.startTime).sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  return (
    <div className="min-w-0">
      <p className="text-sm font-semibold mb-2">{t("ui_timeline")}</p>
      <div className="space-y-2">
        {items.map(x => (
          <div key={x.id} className="flex items-center gap-2 min-w-0">
            <span className="text-[10px] font-mono text-gray-400 shrink-0 w-12">{x.startTime}</span>
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: "var(--amber)" }} />
            <span className="text-xs truncate flex-1 min-w-0">{x.title}</span>
            <span className="text-[10px] text-gray-400 shrink-0">{x.estimateMin}′</span>
          </div>
        ))}
        {!items.length && <p className="text-xs text-gray-400">{t("ui_no_timeline")}</p>}
      </div>
    </div>
  );
}
