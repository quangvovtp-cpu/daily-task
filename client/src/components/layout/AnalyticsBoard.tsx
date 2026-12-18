import { useEffect, useState } from "react";
import { Users, BarChart3 } from "lucide-react";
import * as api from "../../api/client";
import { useLang } from "../../store/useLang";
import { useWorkspace } from "../../store/useWorkspace";

export default function AnalyticsBoard() {
  const t = useLang(s => s.t);
  const isAdmin = useWorkspace(s => s.kind) === "owner";
  const [rows, setRows] = useState<any[]>([]);
  const [self, setSelf] = useState<any>(null);

  useEffect(() => {
    if (isAdmin) api.adminHistory("day").then(r => setRows(r.rows || [])).catch(() => setRows([]));
    else api.meHistory("day").then(setSelf).catch(() => setSelf(null));
  }, [isAdmin]);

  const ser: any[] = self?.series || [];
  const tot = ser.reduce((a, s) => ({ tasks: a.tasks + s.tasks, done: a.done + s.done, checkins: a.checkins + s.checkins, spend: a.spend + s.spend }), { tasks: 0, done: 0, checkins: 0, spend: 0 });
  const maxDone = Math.max(1, ...ser.map(s => s.done));

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 space-y-3">
      <p className="text-sm font-semibold flex items-center gap-2 min-w-0">
        {isAdmin ? <Users size={16} style={{ color: "var(--sky)" }} /> : <BarChart3 size={16} style={{ color: "var(--violet)" }} />}
        <span className="truncate">{isAdmin ? `${t("an_per_user")} (${rows.length} ${t("an_users")})` : t("an_self")}</span>
      </p>

      {isAdmin ? (
        <div className="overflow-x-auto min-w-0">
          <table className="w-full text-xs min-w-[560px]">
            <thead><tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="py-1.5 pr-2">{t("nickname")}</th><th className="pr-2">{t("hi_tasks")}</th><th className="pr-2">{t("hi_done")}</th><th className="pr-2">{t("hi_checkins")}</th><th className="pr-2">{t("hi_sleep")}</th><th className="pr-2">{t("hi_spend")}</th><th className="pr-2">{t("hi_req")}</th><th>Xu hướng</th>
            </tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.ws} className="border-b border-gray-50">
                  <td className="py-1.5 pr-2 font-medium truncate max-w-[120px]">{r.nickname}</td>
                  <td className="pr-2">{r.totals.tasks}</td>
                  <td className="pr-2 font-bold text-emerald-600">{r.totals.done}</td>
                  <td className="pr-2">{r.totals.checkins}</td>
                  <td className="pr-2">{r.totals.sleepAvg}h</td>
                  <td className="pr-2">{Math.round(r.totals.spend)}</td>
                  <td className="pr-2">{r.totals.req}</td>
                  <td><span className="flex items-end gap-0.5 h-6">{(r.series || []).map((v: number, i: number) => (<span key={i} className="w-1 rounded-t" style={{ height: `${Math.min(100, v * 20)}%`, minHeight: v ? 3 : 1, background: "var(--emerald)" }} />))}</span></td>
                </tr>
              ))}
              {!rows.length && <tr><td colSpan={8} className="py-3 text-gray-400">{t("ad_empty_rows")}</td></tr>}
            </tbody>
          </table>
        </div>
      ) : (
        <>
          <div className="flex items-end gap-1 h-16 min-w-0">
            {ser.map(s => (
              <div key={s.key} className="flex-1 flex flex-col items-center gap-1 min-w-0" title={`${s.key}: ${s.done}`}>
                <div className="w-full rounded-t" style={{ height: `${(s.done / maxDone) * 100}%`, minHeight: s.done ? 4 : 1, background: "linear-gradient(180deg,var(--amber),var(--rose))" }} />
                <span className="text-[8px] text-gray-400 truncate w-full text-center">{String(s.key).slice(8)}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-4 gap-2 min-w-0">
            {[["hi_tasks", tot.tasks], ["hi_done", tot.done], ["hi_checkins", tot.checkins], ["hi_spend", Math.round(tot.spend)]].map(([k, v]) => (
              <div key={String(k)} className="rounded-xl bg-gray-50 p-2 text-center min-w-0">
                <p className="text-base font-black truncate">{v}</p><p className="text-[9px] text-gray-500 truncate">{t(String(k))}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
