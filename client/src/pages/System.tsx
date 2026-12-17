import { useEffect, useState } from "react";
import { RefreshCw, Server, Database, Globe, ExternalLink } from "lucide-react";
import * as api from "../api/client";

const API_BASE = import.meta.env.VITE_API_URL || "(same-origin proxy)";
const RENDER = "https://daily-task-4lej.onrender.com";

export default function System() {
  const [h, setH] = useState<any>(null);
  const [d, setD] = useState<any>(null);
  const [counts, setCounts] = useState<any>(null);
  const [ms, setMs] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);

  const probe = async () => {
    setBusy(true);
    const t0 = performance.now();
    try {
      const [health, debug, tasks, spend, summary] = await Promise.all([
        api.health(), api.debug().catch(() => null), api.fetchTasks(),
        api.fetchSpend().catch(() => ({ entries: [] })), api.fetchHealthSummary().catch(() => ({ responses: 0 })),
      ]);
      setH(health); setD(debug);
      setCounts({ tasks: tasks.tasks.length, results: tasks.results.length, spends: spend.entries.length, responses: summary.responses });
      setMs(Math.round(performance.now() - t0));
    } catch { setH(null); }
    setBusy(false);
  };
  useEffect(() => { probe(); }, []);

  const Row = ({ label, value }: any) => (
    <div className="flex justify-between text-xs py-1 border-b border-gray-50"><span className="text-gray-500">{label}</span><span className="font-medium">{value}</span></div>
  );

  return (
    <div className="p-4 lg:p-6 max-w-3xl mx-auto pb-20 lg:pb-6 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">System</h1>
        <button onClick={probe} disabled={busy} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-black text-white disabled:opacity-50">
          <RefreshCw size={14} className={busy ? "animate-spin" : ""} /> Probe
        </button>
      </div>

      <div className="grad-hero rounded-2xl p-4 text-xs text-gray-600 leading-relaxed">
        Trang này là bằng chứng github.io <b>tĩnh nhưng tương tác được</b>: nó không chạy server,
        nhưng mọi số liệu bên dưới được <b>fetch trực tiếp</b> từ Render + Mongo ngay lúc bạn bấm Probe.
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <div className="rounded-2xl border border-gray-100 p-4 bg-white">
          <div className="flex items-center gap-2 mb-2"><Globe size={16} className="text-sky-500" /><p className="text-sm font-semibold">Frontend</p></div>
          <Row label="Host" value="github.io (static)" />
          <Row label="Tương tác" value="JS + fetch" />
          <Row label="API base" value={API_BASE} />
        </div>
        <div className="rounded-2xl border border-gray-100 p-4 bg-white">
          <div className="flex items-center gap-2 mb-2"><Server size={16} className="text-amber-500" /><p className="text-sm font-semibold">Backend</p></div>
          <Row label="Host" value="Render (Node)" />
          <Row label="Status" value={h ? "online" : "offline"} />
          <Row label="Latency" value={ms !== null ? `${ms} ms` : "—"} />
          <Row label="Uptime" value={h ? `${h.uptimeSec}s` : "—"} />
        </div>
        <div className="rounded-2xl border border-gray-100 p-4 bg-white">
          <div className="flex items-center gap-2 mb-2"><Database size={16} className="text-emerald-500" /><p className="text-sm font-semibold">Database</p></div>
          <Row label="Engine" value={h?.db || "—"} />
          <Row label="Tasks" value={counts?.tasks ?? "—"} />
          <Row label="Results" value={counts?.results ?? "—"} />
          <Row label="Spends" value={counts?.spends ?? "—"} />
          <Row label="Check-ins" value={counts?.responses ?? "—"} />
        </div>
      </div>

      <div className="rounded-2xl border border-gray-100 p-4 bg-white space-y-2">
        <p className="text-sm font-semibold">Mục đích từng đường link</p>
        <a className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100" href={`${RENDER}/api/health`} target="_blank" rel="noreferrer">
          <span>{RENDER}/api/health — soi backend sống/chết</span><ExternalLink size={14} />
        </a>
        <a className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100" href={`${RENDER}/api/tasks`} target="_blank" rel="noreferrer">
          <span>{RENDER}/api/tasks — xem data thô (JSON)</span><ExternalLink size={14} />
        </a>
        <a className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100" href="https://cloud.mongodb.com" target="_blank" rel="noreferrer">
          <span>cloud.mongodb.com — admin thật: xem/sửa document</span><ExternalLink size={14} />
        </a>
        <a className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-gray-50 hover:bg-gray-100" href="https://quangvovtp-cpu.github.io/daily-task/" target="_blank" rel="noreferrer">
          <span>github.io/daily-task — link gửi bạn bè (giao diện)</span><ExternalLink size={14} />
        </a>
        {d && <p className="text-[10px] text-gray-400">Node {d.node} · pid {d.pid} · LAN {d.lanIPs?.join(", ") || "n/a"}</p>}
      </div>
    </div>
  );
}
