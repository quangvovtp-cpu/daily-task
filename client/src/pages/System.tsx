import { useEffect, useState } from "react";
import { Server, Database, Activity, RefreshCw } from "lucide-react";
import * as api from "../api/client";
import type { ConnectionProbe } from "../types";

export default function System() {
  const [status, setStatus] = useState<ConnectionProbe | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(false);

  const load = () => {
    api.adminConnection().then(d => { setStatus(d); setErr(false); }).catch(() => setErr(true)).finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, []);

  if (loading) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3" />
          <div className="h-32 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }
  if (err || !status) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-3">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-800">Không tải được thông tin hệ thống</p>
        </div>
        <button onClick={load} className="mx-auto flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-black text-white"><RefreshCw size={14} /> Thử lại</button>
      </div>
    );
  }

  const uptimeMin = Math.floor(status.uptimeSec / 60);
  const uptimeH = Math.floor(uptimeMin / 60);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Hệ thống</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4"><Server size={24} className="text-blue-600" /><h2 className="text-lg font-semibold">Server</h2></div>
          <div className="space-y-2">
            <div className="flex justify-between"><span className="text-gray-600">Node:</span><span className="font-medium">{status.node}</span></div>
            <div className="flex justify-between"><span className="text-gray-600">Uptime:</span><span className="font-medium">{uptimeH > 0 ? `${uptimeH}h ${uptimeMin % 60}m` : `${uptimeMin}m`}</span></div>
            <div className="flex justify-between"><span className="text-gray-600">Probe:</span><span className="font-medium">{status.probeMs}ms</span></div>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4"><Database size={24} className="text-green-600" /><h2 className="text-lg font-semibold">Database</h2></div>
          <div className="space-y-2">
            <div className="flex justify-between"><span className="text-gray-600">Loại:</span><span className="font-medium">{status.db}</span></div>
            <div className="flex justify-between"><span className="text-gray-600">Chặng kiểm tra:</span><span className="font-medium">{status.hops.length}</span></div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center gap-3 mb-4"><Activity size={24} className="text-purple-600" /><h2 className="text-lg font-semibold">Chặng kết nối</h2></div>
        <div className="space-y-2">
          {status.hops.map((h, i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div><p className="font-medium text-sm">{h.name}</p><p className="text-xs text-gray-500">{h.detail}</p></div>
              <span className={`text-xs px-2 py-1 rounded ${h.ok ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{h.ok ? `OK · ${h.ms}ms` : "Lỗi"}</span>
            </div>
          ))}
        </div>
      </div>

      {status.milestones.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-3">Mốc khởi tạo</h2>
          <ol className="text-xs text-gray-500 space-y-1">
            {status.milestones.map((m, i) => <li key={i}>{new Date(m.ts).toLocaleTimeString()} — {m.name}</li>)}
          </ol>
        </div>
      )}
    </div>
  );
}
