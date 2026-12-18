import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Shield, Search } from "lucide-react";
import * as api from "../api/client";
import { useLang } from "../store/useLang";
import { useWorkspace } from "../store/useWorkspace";
import SourcesPanel from "../components/admin/SourcesPanel";
import HistoryTable from "../components/admin/HistoryTable";
import WorkspaceCard from "../components/admin/WorkspaceCard";
import ConnectionPanel from "../components/admin/ConnectionPanel";
import UserInspector from "../components/admin/UserInspector";
import AuditTrail from "../components/admin/AuditTrail";
import type { Workspace, RequestRec } from "../types";
const FEATURES = ["tasks", "health", "spend", "settings", "identity", "admin", "other"];
const CATS = ["read", "create", "update", "delete", "other"];
const CAT_COLOR: Record<string, string> = { read: "var(--sky)", create: "var(--emerald)", update: "var(--amber)", delete: "var(--rose)", other: "var(--violet)" };
export default function Admin() {
  const t = useLang(s => s.t);
  const nickname = useWorkspace(s => s.nickname) || "Guest";
  const [ws, setWs] = useState<Workspace[]>([]);
  const [recs, setRecs] = useState<RequestRec[]>([]);
  const [feature, setFeature] = useState(""); const [category, setCategory] = useState(""); const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const pull = async () => {
    setBusy(true);
    try { const [w, r] = await Promise.all([api.adminOverview().catch(() => api.listWorkspaces()), api.adminRequests({ feature, category, q, limit: 200 })]); setWs(w); setRecs(r.items || []); } catch {}
    setBusy(false);
  };
  useEffect(() => { pull(); }, [feature, category, q]);
  const nick = useMemo(() => Object.fromEntries(ws.map(w => [w.id, w.nickname])), [ws]);
  const byFeature = useMemo(() => { const m: Record<string, number> = {}; for (const r of recs) { const f = r.feature || "other"; m[f] = (m[f] || 0) + 1; } return Object.entries(m).sort((a, b) => b[1] - a[1]); }, [recs]);
  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto pb-20 lg:pb-6 min-w-0 space-y-4">
      <div className="flex justify-between items-center gap-2">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Shield size={22} className="text-amber-500" /> {t("admin")} · {nickname}</h1>
        <button onClick={pull} disabled={busy} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-black text-white disabled:opacity-50"><RefreshCw size={14} className={busy ? "animate-spin" : ""} /> {t("refresh")}</button>
      </div>

      <SourcesPanel />
      <HistoryTable />
      <WorkspaceCard />
      <ConnectionPanel />
      <UserInspector ws={ws} />
      <AuditTrail ws={ws} />

      <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 overflow-x-auto">
        <p className="text-sm font-semibold mb-2">{t("workspaces")} ({ws.length})</p>
        <table className="w-full text-xs min-w-[640px]">
          <thead><tr className="text-left text-gray-400 border-b border-gray-100"><th className="py-1.5 pr-2">{t("nickname")}</th><th className="pr-2">{t("type")}</th><th className="pr-2">ID</th><th className="pr-2">{t("key")}</th><th className="pr-2">{t("tasks")}</th><th className="pr-2">{t("health")}</th><th className="pr-2">{t("spendCol")}</th><th>{t("lastSeen")}</th></tr></thead>
          <tbody>
            {ws.map(w => (
              <tr key={w.id} className="border-b border-gray-50">
                <td className="py-1.5 pr-2 font-medium">{w.nickname}</td>
                <td className="pr-2"><span className={`px-1.5 py-0.5 rounded-full text-white text-[10px] ${w.kind === "owner" ? "bg-amber-500" : "bg-sky-500"}`}>{w.kind}</span></td>
                <td className="pr-2 text-gray-400 font-mono text-[10px]">{w.id.slice(0, 10)}</td>
                <td className="pr-2 text-gray-400 font-mono text-[10px]">{(w as any).key ? String((w as any).key).slice(0, 8) + "…" : "—"}</td>
                <td className="pr-2">{w.tasks ?? 0}</td><td className="pr-2">{w.health ?? 0}</td><td className="pr-2">{w.spends ?? 0}</td>
                <td className="text-gray-400">{w.lastSeen ? new Date(w.lastSeen).toLocaleString() : "—"}</td>
              </tr>
            ))}
            {!ws.length && <tr><td colSpan={8} className="py-3 text-gray-400">{t("noWorkspaces")}</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 space-y-3">
        <p className="text-sm font-semibold">{t("requests")}</p>
        <div className="flex flex-wrap gap-1.5 min-w-0">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg px-2 py-1 flex-1 min-w-[140px]"><Search size={14} className="text-gray-400 shrink-0" /><input value={q} onChange={e => setQ(e.target.value)} placeholder={t("searchReq")} className="bg-transparent text-xs flex-1 min-w-0 outline-none" /></div>
          <select value={feature} onChange={e => setFeature(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5"><option value="">{t("everyFeature")}</option>{FEATURES.map(f => <option key={f}>{f}</option>)}</select>
          <select value={category} onChange={e => setCategory(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5"><option value="">{t("everyCategory")}</option>{CATS.map(c => <option key={c}>{c}</option>)}</select>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {byFeature.map(([f, n]) => <button key={f} onClick={() => setFeature(feature === f ? "" : f)} className={`text-[10px] px-2 py-0.5 rounded-full border ${feature === f ? "bg-black text-white border-black" : "bg-white border-gray-200 text-gray-600"}`}>{f} · {n}</button>)}
        </div>
        <div className="overflow-x-auto min-w-0">
          <table className="w-full text-xs min-w-[640px]">
            <thead><tr className="text-left text-gray-400 border-b border-gray-100"><th className="py-1.5 pr-2">{t("time")}</th><th className="pr-2">{t("user")}</th><th className="pr-2">{t("feature")}</th><th className="pr-2">{t("category")}</th><th className="pr-2">{t("method")}</th><th className="pr-2">{t("path")}</th><th className="pr-2">{t("status")}</th><th>ms</th></tr></thead>
            <tbody>
              {recs.map(r => (
                <tr key={r.id} className="border-b border-gray-50">
                  <td className="py-1.5 pr-2 text-gray-400 whitespace-nowrap">{new Date(r.ts).toLocaleTimeString()}</td>
                  <td className="pr-2 font-medium">{nick[r.ws] || r.ws}</td>
                  <td className="pr-2">{r.feature || "other"}</td>
                  <td className="pr-2"><span className="px-1.5 py-0.5 rounded-full text-white text-[10px]" style={{ background: CAT_COLOR[r.category || "other"] }}>{r.category || "other"}</span></td>
                  <td className="pr-2">{r.method}</td><td className="pr-2 truncate max-w-[180px]">{r.path}</td>
                  <td className={`pr-2 font-bold ${r.status < 400 ? "text-emerald-600" : "text-rose-500"}`}>{r.status}</td><td className="text-gray-400">{r.ms}</td>
                </tr>
              ))}
              {!recs.length && <tr><td colSpan={8} className="py-3 text-gray-400">{t("noRequests")}</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
