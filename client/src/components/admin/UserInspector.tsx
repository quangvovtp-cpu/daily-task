import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import * as api from "../../api/client";
import { useLang } from "../../store/useLang";
import type { Workspace, UserData } from "../../types";

export default function UserInspector({ ws }: { ws: Workspace[] }) {
  const t = useLang((s: any) => s.t);
  const [sel, setSel] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<UserData | null>(null);

  useEffect(() => {
    if (!sel) { setData(null); return; }
    setLoading(true);
    api.adminUserData(sel).then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, [sel]);

  const shown = data ? [...data.tasks, ...data.healthlogs, ...data.spends] : [];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 min-w-0 space-y-2">
      <div className="flex justify-between items-center gap-2 min-w-0">
        <h3 className="font-semibold text-sm flex items-center gap-1.5"><Search size={14} /> {t("ad_inspect")}</h3>
        <select value={sel} onChange={e => setSel(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5 min-w-0 max-w-[160px]">
          <option value="">{t("ad_all_users")}</option>
          {ws.map(w => <option key={w.id} value={w.id}>{w.nickname}</option>)}
        </select>
      </div>
      {!sel && <p className="text-xs text-gray-400 py-3">{t("ad_empty_rows")}</p>}
      {sel && !shown.length && <p className="text-xs text-gray-400 py-3">{loading ? t("ad_loading") : t("ad_empty_rows")}</p>}
      {data && shown.length > 0 && (
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-gray-50 p-2"><p className="text-lg font-black">{data.tasks.length}</p><p className="text-[10px] text-gray-500">{t("tasks")}</p></div>
          <div className="rounded-xl bg-gray-50 p-2"><p className="text-lg font-black">{data.healthlogs.length}</p><p className="text-[10px] text-gray-500">{t("health")}</p></div>
          <div className="rounded-xl bg-gray-50 p-2"><p className="text-lg font-black">{data.spends.length}</p><p className="text-[10px] text-gray-500">{t("spendCol")}</p></div>
        </div>
      )}
    </div>
  );
}
