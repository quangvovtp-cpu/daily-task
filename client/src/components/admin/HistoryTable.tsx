import { useEffect, useState } from "react";
import { History, Sparkles } from "lucide-react";
import * as api from "../../api/client";
import { useLang } from "../../store/useLang";
const RANGES = ["day", "week", "month", "year"] as const;
type Range = typeof RANGES[number];
export default function HistoryTable() {
  const t = useLang(s => s.t);
  const [range, setRange] = useState<Range>("day");
  const [rows, setRows] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  useEffect(() => {
    api.adminHistory(range).then(r => setRows(r.rows || [])).catch(() => setRows([]));
    api.adminOffers().then(r => setOffers(r.rows || [])).catch(() => setOffers([]));
  }, [range]);
  const offerMap = Object.fromEntries(offers.map(o => [o.ws, o]));
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2 min-w-0">
        <p className="text-sm font-semibold flex items-center gap-2"><History size={16} style={{ color: "var(--emerald)" }} /> {t("ad_history")}</p>
        <div className="flex gap-1">
          {RANGES.map(r => (
            <button key={r} onClick={() => setRange(r)} className={`text-[10px] px-2 py-1 rounded-lg border ${range === r ? "bg-black text-white border-black" : "bg-white border-gray-200 text-gray-600"}`}>{t("hi_" + r)}</button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto min-w-0">
        <table className="w-full text-xs min-w-[760px]">
          <thead><tr className="text-left text-gray-400 border-b border-gray-100">
            <th className="py-1.5 pr-2">{t("nickname")}</th><th className="pr-2">{t("hi_tasks")}</th><th className="pr-2">{t("hi_done")}</th><th className="pr-2">{t("hi_ontime")}</th><th className="pr-2">{t("hi_checkins")}</th><th className="pr-2">{t("hi_sleep")}</th><th className="pr-2">{t("hi_spend")}</th><th className="pr-2">{t("hi_req")}</th><th className="pr-2">{t("ad_offers")}</th><th>Xu hướng done</th>
          </tr></thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.ws} className="border-b border-gray-50">
                <td className="py-1.5 pr-2 font-medium">{r.nickname}</td>
                <td className="pr-2">{r.totals.tasks}</td><td className="pr-2 font-bold text-emerald-600">{r.totals.done}</td>
                <td className="pr-2">{r.totals.onTime}</td><td className="pr-2">{r.totals.checkins}</td>
                <td className="pr-2">{r.totals.sleepAvg}h</td><td className="pr-2">{Math.round(r.totals.spend)}</td><td className="pr-2">{r.totals.req}</td>
                <td className="pr-2"><span className="flex items-center gap-1 text-[10px]"><Sparkles size={11} style={{ color: "var(--amber)" }} />{offerMap[r.ws]?.count ?? 0}</span></td>
                <td>
                  <span className="flex items-end gap-0.5 h-6">
                    {(r.series || []).map((v: number, i: number) => (
                      <span key={i} className="w-1 rounded-t" style={{ height: `${Math.min(100, v * 20)}%`, minHeight: v ? 3 : 1, background: "var(--emerald)" }} />
                    ))}
                  </span>
                </td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={10} className="py-3 text-gray-400">{t("ad_empty_rows")}</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
