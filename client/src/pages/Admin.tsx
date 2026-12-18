import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Shield, Search } from "lucide-react";
import * as api from "../api/client";
import type { Workspace, RequestRec } from "../types";

const FEATURES = ["tasks", "health", "spend", "settings", "identity", "admin", "other"];
const CATS = ["read", "create", "update", "delete", "other"];
const CAT_COLOR: Record<string, string> = { read: "var(--sky)", create: "var(--emerald)", update: "var(--amber)", delete: "var(--rose)", other: "var(--violet)" };

export default function Admin() {
  const [ws, setWs] = useState<Workspace[]>([]);
  const [recs, setRecs] = useState<RequestRec[]>([]);
  const [feature, setFeature] = useState("");
  const [category, setCategory] = useState("");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);

  const pull = async () => {
    setBusy(true);
    try {
      const [w, r] = await Promise.all([api.adminOverview().catch(() => api.listWorkspaces()), api.adminRequests({ feature, category, q, limit: 200 })]);
      setWs(w); setRecs(r.items || []);
    } catch {}
    setBusy(false);
  };
  useEffect(() => { pull(); }, [feature, category, q]);

  const nick = useMemo(() => Object.fromEntries(ws.map(w => [w.id, w.nickname])), [ws]);
  const byFeature = useMemo(() => {
    const m: Record<string, number> = {};
    for (const r of recs) m[r.feature] = (m[r.feature] || 0) + 1;
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  }, [recs]);

  return (
    <div className="p-4 lg:p-6 max-w-5xl mx-auto pb-20 lg:pb-6 min-w-0 space-y-4">
      <div className="flex justify-between items-center gap-2">
        <h1 className="text-2xl font-bold flex items-center gap-2"><Shield size={22} className="text-amber-500" /> Admin</h1>
        <button onClick={pull} disabled={busy} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-black text-white disabled:opacity-50">
          <RefreshCw size={14} className={busy ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 overflow-x-auto">
        <p className="text-sm font-semibold mb-2">Workspaces ({ws.length})</p>
        <table className="w-full text-xs min-w-[560px]">
          <thead><tr className="text-left text-gray-400 border-b border-gray-100">
            <th className="py-1.5 pr-2">Nickname</th><th className="pr-2">Loại</th><th className="pr-2">Tasks</th><th className="pr-2">Health</th><th className="pr-2">Spend</th><th className="pr-2">Results</th><th>Hoạt động cuối</th>
          </tr></thead>
          <tbody>
            {ws.map(w => (
              <tr key={w.id} className="border-b border-gray-50">
                <td className="py-1.5 pr-2 font-medium">{w.nickname}</td>
                <td className="pr-2"><span className={`px-1.5 py-0.5 rounded-full text-white text-[10px] ${w.kind === "owner" ? "bg-amber-500" : "bg-sky-500"}`}>{w.kind}</span></td>
                <td className="pr-2">{w.tasks ?? "—"}</td><td className="pr-2">{w.health ?? "—"}</td><td className="pr-2">{w.spends ?? "—"}</td><td className="pr-2">{w.results ?? "—"}</td>
                <td className="text-gray-400">{w.lastSeen ? new Date(w.lastSeen).toLocaleString() : "—"}</td>
              </tr>
            ))}
            {!ws.length && <tr><td colSpan={7} className="py-3 text-gray-400">Chưa có workspace.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 space-y-3">
        <p className="text-sm font-semibold">Bảng nhận request người dùng</p>
        <div className="flex flex-wrap gap-1.5 min-w-0">
          <div className="flex items-center gap-1 bg-gray-100 rounded-lg px-2 py-1 flex-1 min-w-[140px]">
            <Search size={14} className="text-gray-400 shrink-0" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm path / workspace..." className="bg-transparent text-xs flex-1 min-w-0 outline-none" />
          </div>
          <select value={feature} onChange={e => setFeature(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5">
            <option value="">Mọi feature</option>{FEATURES.map(f => <option key={f}>{f}</option>)}
          </select>
          <select value={category} onChange={e => setCategory(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5">
            <option value="">Mọi category</option>{CATS.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {byFeature.map(([f, n]) => (
            <button key={f} onClick={() => setFeature(feature === f ? "" : f)} className={`text-[10px] px-2 py-0.5 rounded-full border ${feature === f ? "bg-black text-white border-black" : "bg-white border-gray-200 text-gray-600"}`}>{f} · {n}</button>
          ))}
        </div>
        <div className="overflow-x-auto min-w-0">
          <table className="w-full text-xs min-w-[640px]">
            <thead><tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="py-1.5 pr-2">Thời gian</th><th className="pr-2">Người dùng</th><th className="pr-2">Feature</th><th className="pr-2">Category</th><th className="pr-2">Method</th><th className="pr-2">Path</th><th className="pr-2">Status</th><th>ms</th>
            </tr></thead>
            <tbody>
              {recs.map(r => (
                <tr key={r.id} className="border-b border-gray-50">
                  <td className="py-1.5 pr-2 text-gray-400 whitespace-nowrap">{new Date(r.ts).toLocaleTimeString()}</td>
                  <td className="pr-2 font-medium">{nick[r.ws] || r.ws}</td>
                  <td className="pr-2">{r.feature}</td>
                  <td className="pr-2"><span className="px-1.5 py-0.5 rounded-full text-white text-[10px]" style={{ background: CAT_COLOR[r.category] || CAT_COLOR.other }}>{r.category}</span></td>
                  <td className="pr-2">{r.method}</td>
                  <td className="pr-2 truncate max-w-[180px]">{r.path}</td>
                  <td className={`pr-2 font-bold ${r.status < 400 ? "text-emerald-600" : "text-rose-500"}`}>{r.status}</td>
                  <td className="text-gray-400">{r.ms}</td>
                </tr>
              ))}
              {!recs.length && <tr><td colSpan={8} className="py-3 text-gray-400">Chưa có request khớp bộ lọc.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
