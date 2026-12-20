import { useCallback, useEffect, useState } from "react";
import { Copy, Check, Eye, EyeOff, LogOut, Pencil, RefreshCw, Sparkles } from "lucide-react";
import * as api from "../../api/client";
import { useWorkspace } from "../../store/useWorkspace";
import type { Workspace } from "../../types";
import { useLang } from "../../store/useLang";

export default function SpaceProfile() {
  const { id, nickname, key, createdAt, rename, leave } = useWorkspace();
  const t = useLang(s => s.t);
  const [w, setW] = useState<Workspace | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(nickname);
  const [busy, setBusy] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [toast, setToast] = useState("");
  const [confirmLeave, setConfirmLeave] = useState(false);

  const load = useCallback(async (showBusy = true) => {
    if (showBusy) setBusy(true);
    try { setW(await api.meSummary() as Workspace); } catch { setW(null); }
    setBusy(false);
  }, []);
  useEffect(() => { load(false); }, [load]);
  useEffect(() => { setName(nickname); }, [nickname]);

  const ping = (m: string) => { setToast(m); setTimeout(() => setToast(""), 1800); };
  const copy = async (v: string) => { try { await navigator.clipboard.writeText(v); ping(t("copied")); } catch {} };
  const save = async () => {
    const n = name.trim(); if (!n) return;
    setBusy(true);
    try { await rename(n); ping(t("renamed")); setEditing(false); await load(); } catch { ping("⛔ "+t("st_fail")); }
    setBusy(false);
  };

  const label = nickname || "Guest";
  const initial = label.trim().charAt(0).toUpperCase() || "G";
  const secret = key || (w as any)?.key || "";
  const created = createdAt || w?.createdAt || "";
  const tiles = [
    { label: t("tasks"), v: w?.tasks ?? 0, c: "var(--amber)" },
    { label: t("checkin"), v: w?.health ?? 0, c: "var(--emerald)" },
    { label: t("spendCol"), v: w?.spends ?? 0, c: "var(--sky)" },
    { label: t("sp_done"), v: w?.results ?? 0, c: "var(--violet)" },
  ];

  return (
    <div className="grad-space rounded-3xl border border-gray-100 p-4 min-w-0 space-y-3 relative overflow-hidden">
      <div className="pointer-events-none absolute -right-10 -top-12 w-40 h-40 rounded-full opacity-25 blur-2xl"
        style={{ background: "radial-gradient(circle,var(--amber),transparent 70%)" }} />
      {toast && <div className="toast-in absolute right-3 top-3 text-[11px] px-2.5 py-1 rounded-full bg-black text-white z-10">{toast}</div>}

      <div className="flex items-center gap-3 min-w-0 relative">
        <span className="w-14 h-14 rounded-2xl grid place-items-center text-xl font-black text-white avatar-ring shrink-0"
          style={{ background: "linear-gradient(135deg,var(--sky),var(--violet) 55%,var(--rose))" }}>{initial}</span>
        <div className="min-w-0 flex-1">
          {editing ? (
            <div className="flex gap-1.5 min-w-0">
              <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === "Enter" && save()}
                autoFocus maxLength={40} className="flex-1 min-w-0 text-sm px-2 py-1.5 rounded-lg border border-gray-200 bg-white" />
              <button onClick={save} disabled={busy || !name.trim()} className="w-9 h-9 grid place-items-center rounded-lg bg-black text-white disabled:opacity-40 shrink-0"><Check size={15} /></button>
              <button onClick={() => { setEditing(false); setName(nickname); }} className="px-2 rounded-lg bg-white/70 text-gray-600 text-xs shrink-0">{t("cancel")}</button>
            </div>
          ) : (
            <>
              <p className="text-xl font-bold truncate flex items-center gap-1.5">
                {label}
                <button onClick={() => setEditing(true)} className="text-gray-400 hover:text-black shrink-0"><Pencil size={13} /></button>
              </p>
              <p className="text-[11px] text-gray-500 flex items-center gap-1 truncate">
                <Sparkles size={11} style={{ color: "var(--amber)" }} /> Không gian riêng của bạn
              </p>
            </>
          )}
        </div>
        <button onClick={() => load()} disabled={busy} className="w-8 h-8 grid place-items-center rounded-lg bg-white/70 text-gray-600 shrink-0 disabled:opacity-40">
          <RefreshCw size={14} className={busy ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2 min-w-0">
        {tiles.map(t => (
          <div key={t.label} className="rounded-2xl bg-white/80 border border-white p-2 text-center min-w-0">
            <p className="text-xl font-black truncate" style={{ color: t.c }}>{t.v}</p>
            <p className="text-[9px] text-gray-500 truncate">{t.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center gap-2 min-w-0 rounded-xl bg-white/80 border border-white px-2.5 py-1.5">
          <span className="text-[10px] text-gray-500 shrink-0 w-16">{t("id_label")}</span>
          <span className="text-[11px] font-mono truncate flex-1">{id}</span>
          <button onClick={() => copy(id)} className="text-gray-400 hover:text-black shrink-0"><Copy size={13} /></button>
        </div>
        {secret && (
          <div className="flex items-center gap-2 min-w-0 rounded-xl bg-white/80 border border-white px-2.5 py-1.5">
            <span className="text-[10px] text-gray-500 shrink-0 w-16">{t("key_label")}</span>
            <span className="text-[11px] font-mono truncate flex-1">{showKey ? secret : secret.slice(0, 10) + "••••••••"}</span>
            <button onClick={() => setShowKey(!showKey)} className="text-gray-400 hover:text-black shrink-0">{showKey ? <EyeOff size={13} /> : <Eye size={13} />}</button>
            <button onClick={() => copy(secret)} className="text-gray-400 hover:text-black shrink-0"><Copy size={13} /></button>
          </div>
        )}
        {created && <p className="text-[10px] text-gray-400">Tạo lúc {new Date(created).toLocaleString()}</p>}
      </div>

      {confirmLeave ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 space-y-2">
          <p className="text-[11px] text-rose-700">{t("leave_confirm")}</p>
          <div className="flex gap-2">
            <button onClick={leave} className="flex-1 py-2 rounded-lg bg-rose-600 text-white text-xs font-medium">{t("leave_yes")}</button>
            <button onClick={() => setConfirmLeave(false)} className="flex-1 py-2 rounded-lg bg-white border border-gray-200 text-xs">{t("cancel")}</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setConfirmLeave(true)} className="flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-rose-600">
          <LogOut size={13} /> Rời không gian
        </button>
      )}
    </div>
  );
}
