import { useCallback, useEffect, useState } from "react";
import { RefreshCw, CheckCircle2, XCircle, ArrowRight, Copy, Check, Radio } from "lucide-react";
import * as api from "../../api/client";
import { useLang } from "../../store/useLang";
import type { ConnectionProbe } from "../../types";

const ago = (ts: string) => {
  const s = Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 1000));
  if (s < 60) return `${s}s`;
  if (s < 3600) return `${Math.floor(s / 60)}m`;
  return `${Math.floor(s / 3600)}h`;
};

export default function ConnectionPanel() {
  const t = useLang(s => s.t);
  const [p, setP] = useState<ConnectionProbe | null>(null);
  const [busy, setBusy] = useState(false);
  const [auto, setAuto] = useState(true);
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState("");

  const pull = useCallback(async () => {
    setBusy(true); setErr("");
    try { setP(await api.adminConnection()); }
    catch (e: any) { setErr(String(e?.message || e)); }
    setBusy(false);
  }, []);

  useEffect(() => { pull(); }, [pull]);
  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => { if (!document.hidden) pull(); }, 8000);
    return () => clearInterval(id);
  }, [auto, pull]);

  const copy = async () => {
    if (!p) return;
    try { await navigator.clipboard.writeText(JSON.stringify(p, null, 2)); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };

  const allOk = p ? p.hops.every(h => h.ok) : false;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 space-y-3">
      <div className="flex flex-wrap justify-between items-center gap-2 min-w-0">
        <p className="text-sm font-semibold flex items-center gap-2 min-w-0">
          <Radio size={16} className={allOk ? "text-emerald-500" : "text-rose-500"} />
          <span className="truncate">{t("ad_conn")}</span>
        </p>
        <div className="flex items-center gap-1.5 shrink-0">
          <button onClick={() => setAuto(!auto)}
            className={`text-[10px] px-2 py-1 rounded-full border ${auto ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-gray-100 border-gray-200 text-gray-500"}`}>
            {auto ? `● ${t("ad_live")}` : `○ ${t("ad_paused")}`}
          </button>
          <button onClick={copy} disabled={!p} title={t("ad_copy")} className="w-8 h-8 grid place-items-center rounded-lg bg-gray-100 text-gray-600 disabled:opacity-40">
            {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
          </button>
          <button onClick={pull} disabled={busy} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-black text-white disabled:opacity-50">
            <RefreshCw size={14} className={busy ? "animate-spin" : ""} /> {t("ad_probe")}
          </button>
        </div>
      </div>

      {err && <p className="text-xs text-rose-600 bg-rose-50 rounded-lg px-3 py-2 break-words">⛔ {err}</p>}

      {p && (
        <>
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            {p.hops.map((h, i) => (
              <div key={i} className="flex items-center gap-1.5 min-w-0">
                <div className={`flex flex-col gap-0.5 px-2.5 py-1.5 rounded-xl border min-w-0 max-w-[190px] ${h.ok ? "border-emerald-200 bg-emerald-50" : "border-rose-200 bg-rose-50"}`}>
                  <span className="flex items-center gap-1.5 min-w-0">
                    {h.ok ? <CheckCircle2 size={13} className="text-emerald-600 shrink-0" /> : <XCircle size={13} className="text-rose-600 shrink-0" />}
                    <span className="text-[11px] font-semibold truncate">{h.name}</span>
                  </span>
                  <span className="text-[10px] text-gray-500 truncate">{h.detail}{h.ms > 0 ? ` · ${h.ms}ms` : ""}</span>
                </div>
                {i < p.hops.length - 1 && <ArrowRight size={14} className="text-gray-300 shrink-0" />}
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5 text-[10px]">
            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">node {p.node}</span>
            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">db {p.db}</span>
            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">uptime {p.uptimeSec}s</span>
            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">probe {p.probeMs}ms</span>
          </div>

          <div className="rounded-xl bg-gray-50 border border-gray-100 p-3">
            <p className="text-[11px] font-semibold text-gray-500 mb-2">{t("ad_init")} ({p.milestones.length})</p>
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {p.milestones.map((m, i) => (
                <div key={i} className="flex items-center gap-2 text-[11px] min-w-0">
                  <span className="relative flex items-center shrink-0">
                    <span className="w-2 h-2 rounded-full" style={{ background: "var(--emerald)" }} />
                    {i < p.milestones.length - 1 && <span className="absolute left-[3.5px] top-2 w-px h-3 bg-gray-200" />}
                  </span>
                  <span className="font-mono text-gray-600 truncate flex-1">{m.name}</span>
                  <span className="text-gray-400 shrink-0">{ago(m.ts)}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {!p && !err && <p className="text-xs text-gray-400">{t("ad_loading")}</p>}
    </div>
  );
}
