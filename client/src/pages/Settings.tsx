import { useState } from "react";
import { useApp } from "../store/useAppStore";
import { useLang } from "../store/useLang";
import * as api from "../api/client";
import IdentityChip from "../components/layout/IdentityChip";

export default function Settings() {
  const { settings, refresh } = useApp();
  const t = useLang(s => s.t);
  const [dailyLimit, setDailyLimit] = useState(settings.dailyLimitMin);
  const [repo, setRepo] = useState(localStorage.getItem("githubRepoUrl") || "");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  const save = async () => {
    setSaving(true); setMsg("");
    try { await api.patchSettings({ dailyLimitMin: dailyLimit }); localStorage.setItem("githubRepoUrl", repo); await refresh(); setMsg(t("st_saved")); }
    catch { setMsg(t("st_fail")); }
    finally { setSaving(false); }
  };

  return (
    <div className="p-4 lg:p-6 max-w-4xl mx-auto pb-24 lg:pb-6 min-w-0 space-y-4">
      <div className="flex justify-between items-center gap-2 min-w-0"><h1 className="text-2xl font-bold truncate">{t("st_title")}</h1><IdentityChip /></div>
      <div className="bg-white border border-gray-100 rounded-2xl p-4 min-w-0">
        <h2 className="text-lg font-semibold mb-1">{t("st_limit")}</h2>
        <p className="text-xs text-gray-500 mb-3">{t("st_limit_desc")}</p>
        <div className="flex items-center gap-3 min-w-0">
          <input type="number" value={dailyLimit} min={60} max={1440} onChange={e => setDailyLimit(Number(e.target.value))}
            className="flex-1 min-w-0 px-3 py-2 border border-gray-200 rounded-lg text-sm" />
          <span className="text-sm text-gray-500 shrink-0">{t("u_min")} ({Math.round(dailyLimit / 60)}h)</span>
        </div>
      </div>
      <div className="bg-white border border-gray-100 rounded-2xl p-4 min-w-0">
        <h2 className="text-lg font-semibold mb-2">{t("st_repo")}</h2>
        <input type="url" value={repo} onChange={e => setRepo(e.target.value)} placeholder="https://github.com/..."
          className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
      </div>
      <button onClick={save} disabled={saving} className="w-full bg-black text-white py-3 rounded-xl font-medium disabled:opacity-50">
        {saving ? "…" : t("st_save")}
      </button>
      {msg && <p className="text-xs text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2 break-words">{msg}</p>}
    </div>
  );
}
