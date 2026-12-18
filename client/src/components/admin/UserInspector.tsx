import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Search, Database } from "lucide-react";
import * as api from "../../api/client";
import type { Workspace, UserData } from "../../types";

const HFIELDS: { k: string; u: string }[] = [
  { k: "sleepHours", u: "giờ" }, { k: "sleepQuality", u: "/5" }, { k: "steps", u: "bước" },
  { k: "exerciseMin", u: "phút" }, { k: "waterMl", u: "ml" }, { k: "mealsCount", u: "bữa" },
  { k: "caloriesKcal", u: "kcal" }, { k: "mealsQuality", u: "/5" }, { k: "mood", u: "/5" }, { k: "stress", u: "/5" },
];
type Tab = "tasks" | "health" | "spends" | "results";
const TABS: { k: Tab; label: string }[] = [
  { k: "tasks", label: "Tasks" }, { k: "health", label: "Check-in" },
  { k: "spends", label: "Chi tiêu" }, { k: "results", label: "Kết quả" },
];

export default function UserInspector({ ws }: { ws: Workspace[] }) {
  const [id, setId] = useState("");
  const [d, setD] = useState<UserData | null>(null);
  const [tab, setTab] = useState<Tab>("tasks");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => { if (!id && ws.length) setId(ws[0].id); }, [ws, id]);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try { setD(await api.adminUserData(id)); } catch { setD(null); }
    setLoading(false);
  }, [id]);
  useEffect(() => { load(); }, [load, tick]);

  const match = (row: any) => !q || JSON.stringify(row).toLowerCase().includes(q.toLowerCase());
  const counts: Record<Tab, number> = {
    tasks: d?.tasks.length ?? 0, health: d?.healthlogs.length ?? 0,
    spends: d?.spends.length ?? 0, results: d?.results.length ?? 0,
  };
  const rows: any[] = (tab === "tasks" ? d?.tasks : tab === "health" ? d?.healthlogs : tab === "spends" ? d?.spends : d?.results) || [];
  const shown = rows.filter(match);
  const selected = ws.find(w => w.id === id);

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2 min-w-0">
        <p className="text-sm font-semibold flex items-center gap-2 min-w-0">
          <Database size={16} style={{ color: "var(--sky)" }} />
          <span className="truncate">Soi dữ liệu từng người dùng</span>
        </p>
        <div className="flex items-center gap-1.5 shrink-0">
          <select value={id} onChange={e => setId(e.target.value)} className="text-xs bg-gray-100 rounded-lg px-2 py-1.5 max-w-[170px]">
            {!ws.length && <option value="">— chưa có —</option>}
            {ws.map(w => <option key={w.id} value={w.id}>{w.nickname} · {w.kind}</option>)}
          </select>
          <button onClick={() => setTick(t => t + 1)} disabled={loading || !id}
            className="w-8 h-8 grid place-items-center rounded-lg bg-gray-100 text-gray-600 disabled:opacity-40">
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {selected && (
        <div className="flex flex-wrap gap-1.5 text-[10px]">
          <span className="px-2 py-0.5 rounded-full text-white" style={{ background: selected.kind === "owner" ? "var(--amber)" : "var(--sky)" }}>{selected.kind}</span>
          <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 font-mono">{selected.id}</span>
          {selected.lastSeen && <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">seen {new Date(selected.lastSeen).toLocaleString()}</span>}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 items-center min-w-0">
        {TABS.map(t => (
          <button key={t.k} onClick={() => setTab(t.k)}
            className={`text-xs px-2.5 py-1.5 rounded-lg border ${tab === t.k ? "bg-black text-white border-black" : "bg-white border-gray-200 text-gray-600"}`}>
            {t.label} <span className="opacity-60">{counts[t.k]}</span>
          </button>
        ))}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg px-2 py-1.5 flex-1 min-w-[130px]">
          <Search size={13} className="text-gray-400 shrink-0" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Lọc trong bảng..." className="bg-transparent text-xs flex-1 min-w-0 outline-none" />
        </div>
      </div>

      <div className="overflow-x-auto min-w-0">
        {tab === "tasks" && (
          <table className="w-full text-xs min-w-[560px]">
            <thead><tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="py-1.5 pr-2">Title</th><th className="pr-2">Status</th><th className="pr-2">Priority</th><th className="pr-2">Est</th><th className="pr-2">Date</th><th>Subtasks</th>
            </tr></thead>
            <tbody>{shown.map(t => (
              <tr key={t.id} className="border-b border-gray-50">
                <td className="py-1.5 pr-2 font-medium">{t.title}</td>
                <td className="pr-2"><span className="px-1.5 py-0.5 rounded-full text-white text-[10px]" style={{ background: t.status === "done" ? "var(--emerald)" : t.status === "doing" ? "var(--amber)" : "var(--sky)" }}>{t.status}</span></td>
                <td className="pr-2">{t.priority}</td><td className="pr-2">{t.estimateMin}′</td><td className="pr-2">{t.date}</td><td>{(t.subtasks || []).length}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
        {tab === "health" && (
          <table className="w-full text-xs min-w-[720px]">
            <thead><tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="py-1.5 pr-2">Ngày</th>{HFIELDS.map(f => <th key={f.k} className="pr-2 whitespace-nowrap">{f.k}<span className="text-gray-300"> {f.u}</span></th>)}
            </tr></thead>
            <tbody>{shown.map(h => (
              <tr key={h.id} className="border-b border-gray-50">
                <td className="py-1.5 pr-2 font-medium">{h.date}</td>
                {HFIELDS.map(f => <td key={f.k} className="pr-2">{h[f.k] ?? 0}</td>)}
              </tr>
            ))}</tbody>
          </table>
        )}
        {tab === "spends" && (
          <table className="w-full text-xs min-w-[460px]">
            <thead><tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="py-1.5 pr-2">Khoản</th><th className="pr-2">Số tiền</th><th className="pr-2">Loại</th><th className="pr-2">Nhóm</th><th>Ngày</th>
            </tr></thead>
            <tbody>{shown.map(s => (
              <tr key={s.id} className="border-b border-gray-50">
                <td className="py-1.5 pr-2 font-medium">{s.label}</td>
                <td className={`pr-2 font-bold ${s.kind === "income" ? "text-emerald-600" : ""}`}>{s.kind === "income" ? "+" : "−"}{s.amount}</td>
                <td className="pr-2">{s.kind}</td><td className="pr-2">{s.category}</td><td>{s.date}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
        {tab === "results" && (
          <table className="w-full text-xs min-w-[460px]">
            <thead><tr className="text-left text-gray-400 border-b border-gray-100">
              <th className="py-1.5 pr-2">Task</th><th className="pr-2">Outcome</th><th className="pr-2">Thực tế</th><th className="pr-2">Đúng hạn</th><th>Hoàn thành</th>
            </tr></thead>
            <tbody>{shown.map(r => (
              <tr key={r.id} className="border-b border-gray-50">
                <td className="py-1.5 pr-2 font-mono">{String(r.taskId || "").slice(0, 8)}</td>
                <td className="pr-2">{r.outcome}</td><td className="pr-2">{r.actualMin}′</td>
                <td className={`pr-2 font-bold ${r.onTime ? "text-emerald-600" : "text-rose-500"}`}>{r.onTime ? "✓" : "✕"}</td>
                <td>{String(r.completedAt || "").slice(0, 10)}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
        {!shown.length && <p className="text-xs text-gray-400 py-3">{loading ? "Đang tải…" : "Không có bản ghi nào khớp."}</p>}
      </div>
    </div>
  );
}
