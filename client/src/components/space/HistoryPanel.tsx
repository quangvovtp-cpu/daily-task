import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import * as api from "../../api/client";
import { useLang } from "../../store/useLang";
const RANGES = ["day", "week", "month", "year"] as const;
type Range = typeof RANGES[number];
export default function HistoryPanel() {
  const t = useLang(s => s.t);
  const [range, setRange] = useState<Range>("day");
  const [h, setH] = useState<any>(null);
  useEffect(() => { api.meHistory(range).then(setH).catch(() => setH(null)); }, [range]);
  const ser: any[] = h?.series || [];
  const tot = ser.reduce((a, s) => ({ tasks: a.tasks + s.tasks, done: a.done + s.done, onTime: a.onTime + s.onTime, checkins: a.checkins + s.checkins, spend: a.spend + s.spend, sleep: a.sleep + s.sleep }), { tasks: 0, done: 0, onTime: 0, checkins: 0, spend: 0, sleep: 0 });
  const maxDone = Math.max(1, ...ser.map(s => s.done));
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2 min-w-0">
        <p className="text-sm font-semibold flex items-center gap-2"><BarChart3 size={16} style={{ color: "var(--violet)" }} /> {t("hi_title")}</p>
        <div className="flex gap-1">
          {RANGES.map(r => (
            <button key={r} onClick={() => setRange(r)} className={`text-[10px] px-2 py-1 rounded-lg border ${range === r ? "bg-black text-white border-black" : "bg-white border-gray-200 text-gray-600"}`}>{t("hi_" + r)}</button>
          ))}
        </div>
      </div>
      <div className="flex items-end gap-1 h-20 min-w-0">
        {ser.map(s => (
          <div key={s.key} className="flex-1 flex flex-col items-center gap-1 min-w-0" title={`${s.key}: ${s.done}`}>
            <div className="w-full rounded-t" style={{ height: `${(s.done / maxDone) * 100}%`, minHeight: s.done ? 4 : 1, background: "linear-gradient(180deg,var(--amber),var(--rose))" }} />
            <span className="text-[8px] text-gray-400 truncate w-full text-center">{String(s.key).slice(5)}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 min-w-0">
        {[["hi_tasks", tot.tasks], ["hi_done", tot.done], ["hi_ontime", tot.onTime], ["hi_checkins", tot.checkins], ["hi_spend", Math.round(tot.spend)], ["hi_sleep", tot.checkins ? (tot.sleep / tot.checkins).toFixed(1) : 0]].map(([k, v]) => (
          <div key={String(k)} className="rounded-xl bg-gray-50 p-2 text-center min-w-0">
            <p className="text-base font-black truncate">{v}</p><p className="text-[9px] text-gray-500 truncate">{t(String(k))}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
