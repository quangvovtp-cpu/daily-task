import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { useLang } from "../store/useLang";
import { useWorkspace } from "../store/useWorkspace";
import { useApp } from "../store/useAppStore";
import { useSpend } from "../store/useSpend";
import * as api from "../api/client";
import SpaceProfile from "../components/space/SpaceProfile";
import OffersPanel from "../components/space/OffersPanel";
import HistoryPanel from "../components/space/HistoryPanel";

export default function UserSpace() {
  const t = useLang((s: any) => s.t);
  const { nickname } = useWorkspace();
  const { tasks, refresh } = useApp();
  const spendEntries = useSpend(s => s.entries);
  const loadSpend = useSpend(s => s.load);
  const [confirmReset, setConfirmReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState(false);

  const todo = tasks.filter(x => x.status === "todo").length;
  const doing = tasks.filter(x => x.status === "doing").length;
  const done = tasks.filter(x => x.status === "done").length;
  const empty = tasks.length === 0 && spendEntries.length === 0;

  const exportData = async () => {
    setExporting(true);
    try {
      const health = await api.fetchHealthLogs().catch(() => ({ items: [] }));
      const blob = new Blob(
        [JSON.stringify({ nickname, exportedAt: new Date().toISOString(), tasks, spend: spendEntries, health: health.items }, null, 2)],
        { type: "application/json" }
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `daily-task-${nickname || "me"}.json`; a.click();
      URL.revokeObjectURL(url);
    } finally { setExporting(false); }
  };

  const reset = async () => {
    setBusy(true);
    try { await api.meReset(); await refresh(); await loadSpend(); }
    finally { setBusy(false); setConfirmReset(false); }
  };

  return (
    <div className="p-4 lg:p-6 max-w-3xl mx-auto pb-24 lg:pb-6 min-w-0 space-y-4">
      <div className="flex justify-between items-center gap-2 min-w-0">
        <h1 className="text-2xl font-bold truncate">{t("space_title", { name: nickname || "Guest" })}</h1>
        <button onClick={exportData} disabled={exporting} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-black text-white disabled:opacity-50 shrink-0">
          <Download size={14} /> {t("sp_export")}
        </button>
      </div>

      <SpaceProfile />

      {empty ? (
        <div className="rounded-2xl border border-dashed border-gray-200 p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-gray-700">{t("sp_empty_title")}</p>
          <div className="grid sm:grid-cols-3 gap-2 text-left">
            <div className="rounded-xl bg-gray-50 p-3"><p className="text-xs font-semibold">{t("sp_step1")}</p><p className="text-[11px] text-gray-500">{t("sp_step1_sub")}</p></div>
            <div className="rounded-xl bg-gray-50 p-3"><p className="text-xs font-semibold">{t("sp_step2")}</p><p className="text-[11px] text-gray-500">{t("sp_step2_sub")}</p></div>
            <div className="rounded-xl bg-gray-50 p-3"><p className="text-xs font-semibold">{t("sp_step3")}</p><p className="text-[11px] text-gray-500">{t("sp_step3_sub")}</p></div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-gray-50 p-3 text-center"><p className="text-xl font-black">{todo}</p><p className="text-[10px] text-gray-500">{t("sp_todo")}</p></div>
          <div className="rounded-xl bg-amber-50 p-3 text-center"><p className="text-xl font-black">{doing}</p><p className="text-[10px] text-gray-500">{t("sp_doing")}</p></div>
          <div className="rounded-xl bg-emerald-50 p-3 text-center"><p className="text-xl font-black">{done}</p><p className="text-[10px] text-gray-500">{t("sp_done")}</p></div>
        </div>
      )}

      <OffersPanel />
      <HistoryPanel />

      {confirmReset ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 space-y-2">
          <p className="text-[11px] text-rose-700">{t("sp_reset_q")}</p>
          <div className="flex gap-2">
            <button onClick={reset} disabled={busy} className="flex-1 py-2 rounded-lg bg-rose-600 text-white text-xs font-medium disabled:opacity-50">{t("sp_reset_yes")}</button>
            <button onClick={() => setConfirmReset(false)} className="flex-1 py-2 rounded-lg bg-white border border-gray-200 text-xs">{t("cancel")}</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setConfirmReset(true)} className="flex items-center gap-1.5 text-[11px] text-gray-400 hover:text-rose-600">
          <Trash2 size={13} /> {t("sp_reset")}
        </button>
      )}
    </div>
  );
}
