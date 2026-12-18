import { useCallback, useEffect, useMemo, useState } from "react";
import { Trash2, RefreshCw, Plus, Download, ListChecks, HeartPulse, Wallet, Sparkles } from "lucide-react";
import * as api from "../api/client";
import { useApp } from "../store/useAppStore";
import { useSpend } from "../store/useSpend";
import { useRoute } from "../store/useRoute";
import { useLang } from "../store/useLang";
import HistoryPanel from "../components/space/HistoryPanel";
import OffersPanel from "../components/space/OffersPanel";
import SpaceProfile from "../components/space/SpaceProfile";
import { RingGauge, DonutChart } from "../components/health/Donut";

type Tab = "tasks" | "health" | "spend";
const CATS = ["food", "transport", "health", "work", "fun", "other"];

export default function UserSpace() {
  const { tasks, refresh } = useApp();
  const { entries, load: loadSpend, add: addSpend, update: updateSpend, remove: removeSpend } = useSpend();
  const go = useRoute(s => s.go);
  const t = useLang(s => s.t);
  const [logs, setLogs] = useState<any[]>([]);
  const [log, setLog] = useState<any>(null);
  const [tab, setTab] = useState<Tab>("tasks");
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [nt, setNt] = useState({ title: "", estimateMin: 30 });
  const [ns, setNs] = useState({ label: "", amount: 20, category: "food" });

  const pull = useCallback(async () => {
    setBusy(true);
    try { const r = await api.fetchHealthLogs(); setLogs(r.items || []); } catch { setLogs([]); }
    try { const r = await api.fetchHealthLog(); setLog(r.log); } catch { setLog(null); }
    await refresh(); await loadSpend();
    setBusy(false);
  }, [refresh, loadSpend]);
  useEffect(() => { pull(); }, []);

  const done = tasks.filter(x => x.status === "done").length;
  const doing = tasks.filter(x => x.status === "doing").length;
  const todo = tasks.filter(x => x.status === "todo").length;
  const expense = entries.filter(e => e.kind !== "income").reduce((s, e) => s + e.amount, 0);
  const empty = tasks.length === 0 && logs.length === 0 && entries.length === 0;
  const L = log || {};

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ exportedAt: new Date().toISOString(), tasks, healthlogs: logs, spends: entries }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `daily-task-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const reset = async () => { setBusy(true); try { await api.meReset(); await pull(); } catch {} setBusy(false); setConfirmReset(false); };
  const addTask = async () => {
    if (!nt.title.trim()) return;
    await api.createTask({ title: nt.title.trim(), estimateMin: Number(nt.estimateMin) || 30 });
    setNt({ title: "", estimateMin: 30 }); await refresh();
  };
  const addSpendRow = async () => {
    if (!ns.label.trim()) return;
    await addSpend({ label: ns.label.trim(), amount: Number(ns.amount) || 0, category: ns.category as any, kind: "expense" });
    setNs({ ...ns, label: "" });
  };

  const tabs = useMemo(() => ([
    { k: "tasks" as Tab, label: t("tasks"), n: tasks.length, icon: ListChecks, c: "var(--amber)" },
    { k: "health" as Tab, label: t("checkin"), n: logs.length, icon: HeartPulse, c: "var(--emerald)" },
    { k: "spend" as Tab, label: t("spendCol"), n: entries.length, icon: Wallet, c: "var(--sky)" },
  ]), [tasks.length, logs.length, entries.length, t]);

  return (
    <div className="p-4 lg:p-6 max-w-3xl mx-auto pb-24 lg:pb-6 min-w-0 space-y-4">
      <div className="flex justify-between items-center gap-2 min-w-0">
        <h1 className="text-2xl font-bold truncate">{t("sp_title")}</h1>
        <div className="flex gap-1.5 shrink-0">
          <button onClick={exportJson} title={t("sp_export")} className="w-9 h-9 grid place-items-center rounded-lg bg-gray-100 text-gray-600"><Download size={15} /></button>
          <button onClick={pull} disabled={busy} className="flex items-center gap-1 text-xs px-3 py-2 rounded-lg bg-black text-white disabled:opacity-50">
            <RefreshCw size={14} className={busy ? "animate-spin" : ""} /> {t("sp_reload")}
          </button>
        </div>
      </div>

      <SpaceProfile />
      <OffersPanel />
      <HistoryPanel />

      {empty && (
        <div className="grad-hero rounded-2xl p-4 space-y-3">
          <p className="text-sm font-semibold flex items-center gap-2"><Sparkles size={16} style={{ color: "var(--amber)" }} /> {t("sp_empty_title")}</p>
          <div className="grid sm:grid-cols-3 gap-2">
            <button onClick={() => setTab("tasks")} className="rounded-xl bg-white/80 border border-white p-3 text-left active:scale-95 transition-transform">
              <ListChecks size={16} style={{ color: "var(--amber)" }} /><p className="text-xs font-semibold mt-1">{t("sp_step1")}</p><p className="text-[10px] text-gray-500">{t("sp_step1_sub")}</p>
            </button>
            <button onClick={() => go("checkup")} className="rounded-xl bg-white/80 border border-white p-3 text-left active:scale-95 transition-transform">
              <HeartPulse size={16} style={{ color: "var(--emerald)" }} /><p className="text-xs font-semibold mt-1">{t("sp_step2")}</p><p className="text-[10px] text-gray-500">{t("sp_step2_sub")}</p>
            </button>
            <button onClick={() => setTab("spend")} className="rounded-xl bg-white/80 border border-white p-3 text-left active:scale-95 transition-transform">
              <Wallet size={16} style={{ color: "var(--sky)" }} /><p className="text-xs font-semibold mt-1">{t("sp_step3")}</p><p className="text-[10px] text-gray-500">{t("sp_step3_sub")}</p>
            </button>
          </div>
        </div>
      )}

      <div className="grad-health rounded-2xl p-4 space-y-4 min-w-0">
        <p className="text-sm font-semibold">{t("sp_today")}</p>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 min-w-0">
          <RingGauge value={L.sleepHours || 0} max={8} label={t("f_sleep")} unit={t("u_h")} color="var(--violet)" />
          <RingGauge value={L.waterMl || 0} max={2000} label={t("f_water")} unit={t("u_ml")} color="var(--sky)" />
          <RingGauge value={L.steps || 0} max={8000} label={t("f_steps")} unit={t("u_steps")} color="var(--emerald)" />
          <RingGauge value={L.caloriesKcal || 0} max={2500} label={t("f_calories")} unit={t("u_kcal")} color="var(--rose)" />
          <RingGauge value={expense} max={200} label={t("spendCol")} unit="nghìn ₫" color="var(--amber)" />
        </div>
        <DonutChart title={t("sp_tasks_status")} center={String(tasks.length)}
          segments={[
            { label: t("sp_done"), value: done, color: "var(--emerald)" },
            { label: t("sp_doing"), value: doing, color: "var(--amber)" },
            { label: t("sp_todo"), value: todo, color: "var(--sky)" },
          ]} />
      </div>

      <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 space-y-3">
        <div className="flex flex-wrap gap-1.5 min-w-0">
          {tabs.map(tb => (
            <button key={tb.k} onClick={() => setTab(tb.k)}
              className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${tab === tb.k ? "bg-black text-white border-black" : "bg-white border-gray-200 text-gray-600"}`}>
              <tb.icon size={13} style={{ color: tab === tb.k ? "#fff" : tb.c }} /> {tb.label} <span className="opacity-60">{tb.n}</span>
            </button>
          ))}
        </div>

        {tab === "tasks" && (
          <div className="space-y-2 min-w-0">
            <div className="flex gap-1.5 min-w-0">
              <input value={nt.title} onChange={e => setNt({ ...nt, title: e.target.value })} onKeyDown={e => e.key === "Enter" && addTask()}
                placeholder={t("sp_add_task_ph")} className="flex-1 min-w-0 text-xs px-2 py-1.5 rounded-lg border border-gray-200 bg-white" />
              <input type="number" value={nt.estimateMin} onChange={e => setNt({ ...nt, estimateMin: +e.target.value })}
                className="w-16 text-xs px-2 py-1.5 rounded-lg border border-gray-200 bg-white shrink-0" />
              <button onClick={addTask} className="px-3 rounded-lg bg-black text-white text-xs shrink-0"><Plus size={14} /></button>
            </div>
            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {tasks.map(tk => (
                <div key={tk.id} className="flex items-center gap-2 min-w-0 rounded-xl bg-gray-50 px-2 py-1.5">
                  <input defaultValue={tk.title} onBlur={async e => { if (e.target.value !== tk.title) { await api.patchTask(tk.id, { title: e.target.value }); await refresh(); } }}
                    className="flex-1 min-w-0 text-xs bg-transparent outline-none border-b border-transparent focus:border-gray-300" />
                  <select value={tk.status} onChange={async e => { try { await api.patchTask(tk.id, { status: e.target.value }); } catch {} await refresh(); }}
                    className="text-[10px] bg-white rounded-lg px-1 py-1 border border-gray-200 shrink-0">
                    <option value="todo">todo</option><option value="doing">doing</option><option value="done">done</option>
                  </select>
                  <button onClick={async () => { await api.deleteTask(tk.id); await refresh(); }} className="text-gray-300 hover:text-rose-500 shrink-0"><Trash2 size={14} /></button>
                </div>
              ))}
              {!tasks.length && <p className="text-xs text-gray-400">{t("noTasks")}</p>}
            </div>
          </div>
        )}

        {tab === "health" && (
          <div className="space-y-2 min-w-0">
            <button onClick={() => go("checkup")} className="w-full py-2 rounded-lg bg-emerald-600 text-white text-xs font-medium">{t("sp_health_cta")}</button>
            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {logs.map(h => (
                <div key={h.id} className="flex items-center gap-2 min-w-0 rounded-xl bg-gray-50 px-2 py-1.5 text-xs">
                  <span className="font-medium shrink-0">{h.date}</span>
                  <span className="text-gray-500 truncate flex-1">{h.sleepHours}h · {h.waterMl}ml · {h.steps} bước · {h.caloriesKcal}kcal</span>
                  <button onClick={async () => { await api.deleteHealthLog(h.date); await pull(); }} className="text-gray-300 hover:text-rose-500 shrink-0"><Trash2 size={14} /></button>
                </div>
              ))}
              {!logs.length && <p className="text-xs text-gray-400">{t("ad_empty_rows")}</p>}
            </div>
          </div>
        )}

        {tab === "spend" && (
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap gap-1.5 min-w-0">
              <input value={ns.label} onChange={e => setNs({ ...ns, label: e.target.value })} onKeyDown={e => e.key === "Enter" && addSpendRow()}
                placeholder={t("sp_new_spend_ph")} className="flex-1 min-w-[120px] text-xs px-2 py-1.5 rounded-lg border border-gray-200 bg-white" />
              <input type="number" value={ns.amount} onChange={e => setNs({ ...ns, amount: +e.target.value })}
                className="w-16 text-xs px-2 py-1.5 rounded-lg border border-gray-200 bg-white" />
              <select value={ns.category} onChange={e => setNs({ ...ns, category: e.target.value })} className="text-xs px-1 py-1.5 rounded-lg border border-gray-200 bg-white">
                {CATS.map(c => <option key={c}>{c}</option>)}
              </select>
              <button onClick={addSpendRow} className="px-3 rounded-lg bg-black text-white text-xs"><Plus size={14} /></button>
            </div>
            <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
              <div className="h-full transition-all" style={{ width: `${Math.min(100, (expense / 200) * 100)}%`, background: expense > 200 ? "var(--rose)" : "linear-gradient(90deg,var(--emerald),var(--lime))" }} />
            </div>
            <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {entries.map(e => (
                <div key={e.id} className="flex items-center gap-2 min-w-0 rounded-xl bg-gray-50 px-2 py-1.5">
                  <input defaultValue={e.label} onBlur={ev => { if (ev.target.value !== e.label) updateSpend(e.id, { label: ev.target.value }); }}
                    className="flex-1 min-w-0 text-xs bg-transparent outline-none border-b border-transparent focus:border-gray-300" />
                  <input type="number" defaultValue={e.amount} onBlur={ev => { const v = +ev.target.value; if (v !== e.amount) updateSpend(e.id, { amount: v }); }}
                    className="w-16 text-xs bg-white rounded-lg px-1 py-1 border border-gray-200 text-right shrink-0" />
                  <button onClick={() => removeSpend([e.id])} className="text-gray-300 hover:text-rose-500 shrink-0"><Trash2 size={14} /></button>
                </div>
              ))}
              {!entries.length && <p className="text-xs text-gray-400">{t("ad_empty_rows")}</p>}
            </div>
          </div>
        )}
      </div>

      {confirmReset ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 space-y-2">
          <p className="text-xs text-rose-700">{t("sp_reset_q")}</p>
          <div className="flex gap-2">
            <button onClick={reset} disabled={busy} className="flex-1 py-2 rounded-lg bg-rose-600 text-white text-xs font-medium disabled:opacity-50">{t("sp_reset_yes")}</button>
            <button onClick={() => setConfirmReset(false)} className="flex-1 py-2 rounded-lg bg-white border border-gray-200 text-xs">{t("cancel")}</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setConfirmReset(true)} className="flex items-center gap-1.5 text-[11px] text-gray-500 hover:text-rose-600">
          <Trash2 size={13} /> {t("sp_reset")}
        </button>
      )}
    </div>
  );
}
