import { useEffect, useState } from "react";
import { RefreshCw, Server, Database, Globe, ExternalLink, Activity } from "lucide-react";
import * as api from "../api/client";

const API_BASE = import.meta.env.VITE_API_URL || "(same-origin proxy)";
const RENDER = "https://daily-task-4lej.onrender.com";

export default function System() {
  const [h, setH] = useState<any>(null);
  const [d, setD] = useState<any>(null);
  const [counts, setCounts] = useState<any>(null);
  const [m, setM] = useState<any>(null);
  const [ms, setMs] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const probe = async () => {
    setBusy(true);
    const t0 = performance.now();
    try {
      const [health, debug, tasks, spend, summary, metrics] = await Promise.all([
        api.health(), api.debug().catch(() => null), api.fetchTasks(),
        api.fetchSpend().catch(() => ({ entries: [] })), api.fetchHealthSummary().catch(() => ({ responses: 0 })),
        api.fetchRequestMetrics().catch(() => null),
      ]);
      setH(health); setD(debug); setM(metrics);
      setCounts({ tasks: tasks.tasks.length, results: tasks.results.length, spends: spend.entries.length, responses: summary.responses });
      setMs(Math.round(performance.now() - t0));
    } catch { setH(null); }
    setBusy(false);
  };
  useEffect(() => { probe(); }, []);

  const Row = ({ label, value }: any) => (
    <div className="flex justify-between text-xs py-1 border-b border-gray-50"><span className="text-gray-500">{label}</span><span className="font-medium">{value}</span></div>
  );
  const maxDaily = m ? Math.max(1, ...m.daily.map((x: any) => x.count)) : 1;

  return (
    <div className="p-4 lg:p-6 max-w-3xl mx-auto pb-20 lg:pb-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">System</h1>
        <button onClick={probe} disabled={busy} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-black text-white disabled:opacity-50">
          <RefreshCw size={14} className={busy ? "animate-spin" : ""} /> Probe
        </button>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-gray-100 p-4 bg-white">
          <div className="flex items-center gap-2 mb-2"><Globe size={16} className="text-sky-500" /><p className="text-sm font-semibold">Frontend</p></div>
          <Row label="Host" value="github.io (static)" />
          <Row label="API base" value={API_BASE} />
        </div>
        <div className="rounded-2xl border border-gray-100 p-4 bg-white">
          <div className="flex items-center gap-2 mb-2"><Server size={16} className="text-amber-500" /><p className="text-sm font-semibold">Backend</p></div>
          <Row label="Status" value={h ? "online" : "offline"} />
          <Row label="Latency" value={ms !== null ? `${ms} ms` : "—"} />
          <Row label="Uptime" value={h ? `${h.uptimeSec}s` : "—"} />
        </div>
        <div className="rounded-2xl border border-gray-100 p-4 bg-white">
          <div className="flex items-center gap-2 mb-2"><Database size={16} className="text-emerald-500" /><p className="text-sm font-semibold">Database</p></div>
          <Row label="Engine" value={h?.db || "—"} />
          <Row label="Tasks" value={counts?.tasks ?? "—"} />
          <Row label="Spends" value={counts?.spends ?? "—"} />
          <Row label="Check-ins" value={counts?.responses ?? "—"} />
        </div>
      </div>

      {m && (
        <div className="rounded-2xl border border-gray-100 p-4 bg-white space-y-3">
          <div className="flex items-center gap-2"><Activity size={16} className="text-rose-500" /><p className="text-sm font-semibold">Người dùng tiếp cận sản phẩm</p></div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-gray-50 p-2"><p className="text-xl font-black">{m.total}</p><p className="text-[10px] text-gray-500">requests</p></div>
            <div className="rounded-xl bg-gray-50 p-2"><p className="text-xl font-black text-amber-500">{m.today}</p><p className="text-[10px] text-gray-500">hôm nay</p></div>
            <div className="rounded-xl bg-gray-50 p-2"><p className="text-xl font-black text-emerald-600">{m.uniqueVisitors}</p><p className="text-[10px] text-gray-500">người dùng</p></div>
          </div>
          <div className="flex items-end gap-1 h-16">
            {m.daily.map((x: any) => (
              <div key={x.date} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full rounded-t" style={{ height: `${(x.count / maxDaily) * 100}%`, minHeight: x.count ? 4 : 1, background: "linear-gradient(180deg,var(--amber),var(--rose))" }} />
                <span className="text-[9px] text-gray-400">{x.date.slice(8)}</span>
              </div>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <p className="text-xs font-semibold mb-1">Endpoint nóng</p>
              {m.top.map((t: any) => (
                <div key={t.path} className="flex justify-between text-[11px] py-0.5"><span className="text-gray-600 truncate">{t.path}</span><span className="font-bold">{t.count}</span></div>
              ))}
            </div>
            <div>
              <p className="text-xs font-semibold mb-1">Request gần nhất</p>
              <div className="max-h-32 overflow-y-auto space-y-0.5">
                {m.recent.map((r: any) => (
                  <div key={r.id} className="text-[10px] text-gray-500 flex gap-1">
                    <span className={r.status < 400 ? "text-emerald-600" : "text-rose-500"}>{r.status}</span>
                    <span>{r.method}</span><span className="truncate flex-1">{r.path}</span><span>{r.ms}ms</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-gray-100 p-4 bg-white space-y-2">
        <p className="text-sm font-semibold">Mục đích từng đường link</p>
        <a className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100" href={`${RENDER}/api/health`} target="_blank" rel="noreferrer"><span>{RENDER}/api/health</span><ExternalLink size={14} /></a>
        <a className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100" href={`${RENDER}/api/metrics/requests`} target="_blank" rel="noreferrer"><span>{RENDER}/api/metrics/requests — nhật ký truy cập</span><ExternalLink size={14} /></a>
        <a className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100" href="https://cloud.mongodb.com" target="_blank" rel="noreferrer"><span>cloud.mongodb.com — admin database</span><ExternalLink size={14} /></a>
        <a className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100" href="https://quangvovtp-cpu.github.io/daily-task/" target="_blank" rel="noreferrer"><span>github.io/daily-task — link chia sẻ</span><ExternalLink size={14} /></a>
        {d && <p className="text-[10px] text-gray-400">Node {d.node} · pid {d.pid}</p>}
      </div>
    </div>
  );
}
