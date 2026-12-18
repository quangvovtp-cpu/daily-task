import { useEffect, useRef, useState } from "react";
import { RefreshCw, WifiOff, Loader2, CheckCircle2, Settings2, X } from "lucide-react";
import * as api from "../../api/client";

type S = { ok: boolean; waking?: boolean; ms?: number; error?: string; base: string };

export default function ConnectionBanner() {
  const [s, setS] = useState<S>({ ok: true, base: api.getApiBase() });
  const [dismissed, setDismissed] = useState(false);
  const [flash, setFlash] = useState(false);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [base, setBase] = useState(api.getApiBase());
  const prevOk = useRef(true);

  useEffect(() => {
    const h = (e: Event) => {
      const d = (e as CustomEvent).detail as S;
      setS(d);
      setDismissed(false);
      if (d.ok && !prevOk.current) {
        setFlash(true);
        setTimeout(() => setFlash(false), 2500);
      }
      if (!d.ok) setFlash(false);
      prevOk.current = d.ok;
    };
    window.addEventListener("api:state", h);
    api.ping(true).catch(() => {});
    return () => window.removeEventListener("api:state", h);
  }, []);

  const retry = async () => { setBusy(true); try { await api.ping(true); } catch {} setBusy(false); };
  const apply = async () => { api.setApiBase(base); setBusy(true); await retry(); setOpen(false); };

  if (flash && s.ok) {
    return (
      <div className="sticky top-12 z-30 px-4 sm:px-6 pt-3">
        <div className="toast-in rounded-2xl border border-emerald-200 bg-emerald-50 p-3 flex items-center gap-2 min-w-0">
          <CheckCircle2 size={16} className="text-emerald-600 shrink-0" />
          <p className="text-xs font-semibold text-emerald-700 flex-1 min-w-0 truncate">
            Đã kết nối lại{s.ms !== undefined ? ` · ${s.ms}ms` : ""}
          </p>
          <span className="text-[10px] text-emerald-600 truncate max-w-[45%]">{s.base || "(proxy cùng origin)"}</span>
        </div>
      </div>
    );
  }

  if (s.ok || dismissed) return null;

  const waking = s.waking || busy;
  return (
    <div className="sticky top-12 z-30 px-4 sm:px-6 pt-3">
      <div className={`rounded-2xl border p-3 space-y-2 ${waking ? "border-amber-200 bg-amber-50" : "border-rose-200 bg-rose-50"}`}>
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          {waking
            ? <Loader2 size={16} className="text-amber-600 animate-spin shrink-0" />
            : <WifiOff size={16} className="text-rose-600 shrink-0" />}
          <p className="text-xs font-semibold flex-1 min-w-0 truncate">
            {waking ? "Đang đánh thức server (free tier ngủ sau 15 phút)…" : `Mất kết nối API${s.error ? " · " + s.error : ""}`}
          </p>
          <button onClick={() => setOpen(!open)} title="Cấu hình API"
            className="w-8 h-8 grid place-items-center rounded-lg bg-white/70 text-gray-600 shrink-0">
            <Settings2 size={14} />
          </button>
          <button onClick={retry} disabled={busy}
            className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-black text-white disabled:opacity-50 shrink-0">
            <RefreshCw size={13} className={busy ? "animate-spin" : ""} /> Thử lại
          </button>
          <button onClick={() => setDismissed(true)} title="Ẩn thông báo"
            className="w-8 h-8 grid place-items-center rounded-lg bg-white/70 text-gray-500 hover:text-black shrink-0">
            <X size={14} />
          </button>
        </div>

        {open && (
          <div className="flex flex-wrap gap-1.5 items-center min-w-0">
            <input value={base} onChange={e => setBase(e.target.value)} placeholder="https://daily-task-4lej.onrender.com"
              className="flex-1 min-w-[180px] text-xs px-2 py-1.5 rounded-lg border border-gray-200 bg-white" />
            <button onClick={apply} className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600 text-white shrink-0">Áp dụng</button>
            <button onClick={() => { setBase(""); api.setApiBase(""); retry(); }}
              className="text-xs px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 shrink-0">Mặc định</button>
          </div>
        )}

        <p className="text-[10px] text-gray-500 truncate">API: {s.base || "(proxy cùng origin)"} · dữ liệu tự tải lại khi server thức</p>
      </div>
    </div>
  );
}
