import { useEffect, useState } from "react";
import { Search, RefreshCw, FilterX, ScrollText } from "lucide-react";
import * as api from "../../api/client";
import { useLang } from "../../store/useLang";
import type { Workspace, AuditRec } from "../../types";

const FEATURES = ["tasks", "health", "spend", "settings", "identity", "admin", "other"];
const CATS = ["create", "update", "delete"];
const CAT_COLOR: Record<string, string> = { create: "var(--emerald)", update: "var(--amber)", delete: "var(--rose)" };

export default function AuditTrail({ ws }: { ws: Workspace[] }) {
  const t = useLang(s => s.t);
  const [recs, setRecs] = useState<AuditRec[]>([]);
  const [loading, setLoading] = useState(false);
  const [wsf, setWsf] = useState(""); const [feature, setFeature] = useState(""); const [category, setCategory] = useState(""); const [q, setQ] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    const tm = setTimeout(() => {
      setLoading(true);
      api.adminAudit({ ws: wsf, feature, category, q, limit: 100 })
        .then(r => { if (alive) setRecs(r.items || []); })
        .catch(() => { if (alive) setRecs([]); })
        .finally(() => { if (alive) setLoading(false); });
    }, 250);
    return () => { alive = false; clearTimeout(tm); };
  }, [wsf, feature, category, q, tick]);

  const active = !!(wsf || feature || category || q);
  const clear = () => { setWsf(""); setFeature(""); setCategory(""); setQ(""); };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2 min-w-0">
        <p className="text-sm font-semibold flex items-center gap-2 min-w-0">
          <ScrollText size={16} style={{ color: "var(--violet)" }} />
          <span className="truncate">{t("ad_audit")}</span>
          <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-500 shrink-0">{recs.length}</span>
        </p>
        <div className="flex items-center gap-1.5 shrink-0">
          {active && <button onClick={clear} className="flex items-center gap-1 text-[10px] px-2 py-1 rounded-full bg-gray-100 text-gray-600"><FilterX size={12} /> {t("ad_clear_filter")}</button>}
          <button onClick={() => setTick(x => x + 1)} disabled={loading} className="w-8 h-8 grid place-items-center rounded-lg bg-gray-100 text-gray-600 disabled:opacity-40">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 min-w-0">
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg px-2 py-1.5 flex-1 min-w-[150px]">
          <Search size={13} className="text-gray-400 shrink-0" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={t("ad_search_ph")} className="bg-transparent text-xs flex-1 min-w-0 outline-none" />
        </div>
        <select value={wsf} onChange={e => setWsf(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5 max-w-[150px]">
          <option value="">{t("ad_all_users")}</option>{ws.map(w => <option key={w.id} value={w.id}>{w.nickname}</option>)}
        </select>
        <select value={feature} onChange={e => setFeature(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5">
          <option value="">{t("everyFeature")}</option>{FEATURES.map(f => <option key={f}>{f}</option>)}
        </select>
        <select value={category} onChange={e => setCategory(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5">
          <option value="">{t("ad_all_ops")}</option>{CATS.map(c => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="space-y-1.5 max-h-96 overflow-y-auto pr-1 min-w-0">
        {recs.map(r => (
          <details key={r.id} className="rounded-xl border border-gray-100 bg-gray-50 px-3 py-2 min-w-0 group">
            <summary className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs cursor-pointer min-w-0 list-none">
              <span className="text-gray-400 shrink-0">{new Date(r.ts).toLocaleTimeString()}</span>
              <span className="font-semibold shrink-0">{r.nickname || r.ws}</span>
              <span className="px-1.5 py-0.5 rounded-full text-white text-[10px] shrink-0" style={{ background: CAT_COLOR[r.category] || "var(--violet)" }}>{r.category}</span>
              <span className="text-gray-500 shrink-0">{r.feature}</span>
              <span className="text-gray-400 truncate flex-1 min-w-[80px]">{r.method} {r.path}</span>
              <span className={`font-bold shrink-0 ${r.status < 400 ? "text-emerald-600" : "text-rose-500"}`}>{r.status}</span>
              <span className="text-gray-300 shrink-0">{r.ms}ms</span>
            </summary>
            <pre className="mt-2 text-[10px] text-gray-600 whitespace-pre-wrap break-words bg-white rounded-lg p-2 border border-gray-100 max-h-52 overflow-y-auto">{JSON.stringify(r.body ?? {}, null, 2)}</pre>
          </details>
        ))}
        {!recs.length && <p className="text-xs text-gray-400 py-3">{loading ? t("ad_loading") : t("ad_empty_audit")}</p>}
      </div>
    </div>
  );
}
