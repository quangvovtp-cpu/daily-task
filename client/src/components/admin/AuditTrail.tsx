import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import * as api from "../../api/client";
import { useLang } from "../../store/useLang";
import type { Workspace } from "../../types";

export default function AuditTrail({ ws }: { ws: Workspace[] }) {
  const t = useLang((s: any) => s.t);
  const [loading, setLoading] = useState(true);
  const [recs, setRecs] = useState<any[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    setLoading(true);
    api.adminRequests({ q, limit: 20 }).then(r => setRecs(r.items || [])).catch(() => setRecs([])).finally(() => setLoading(false));
  }, [q]);

  const nick: Record<string, string> = Object.fromEntries(ws.map(w => [w.id, w.nickname]));

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4 min-w-0 space-y-2">
      <div className="flex justify-between items-center gap-2 min-w-0">
        <h3 className="font-semibold text-sm">{t("ad_audit")}</h3>
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg px-2 py-1 min-w-0">
          <Search size={13} className="text-gray-400 shrink-0" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={t("ad_search_ph")} className="bg-transparent text-xs outline-none min-w-0 w-28" />
        </div>
      </div>
      {!recs.length ? (
        <p className="text-xs text-gray-400 py-3">{loading ? t("ad_loading") : t("ad_empty_audit")}</p>
      ) : (
        <div className="space-y-1.5">
          {recs.map(r => (
            <div key={r.id} className="flex items-center justify-between gap-2 text-xs border-b border-gray-50 py-1 min-w-0">
              <span className="text-gray-400 shrink-0">{new Date(r.ts).toLocaleTimeString()}</span>
              <span className="font-medium truncate flex-1 min-w-0">{nick[r.ws] || r.nickname || r.ws}</span>
              <span className="text-gray-500 shrink-0">{r.method} {r.path}</span>
              <span className={`shrink-0 font-bold ${r.status < 400 ? "text-emerald-600" : "text-rose-500"}`}>{r.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
