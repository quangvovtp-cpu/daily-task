import { useEffect, useState } from "react";
import { Database, HardDrive, Cloud, RefreshCw } from "lucide-react";
import * as api from "../../api/client";
import { useLang } from "../../store/useLang";

export default function SourcesPanel() {
  const t = useLang(s => s.t);
  const [s, setS] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const pull = async () => { setBusy(true); try { setS(await api.adminSources()); } catch {} setBusy(false); };
  useEffect(() => {
    let active = true;
    api.adminSources()
      .then(data => { if (active) setS(data); })
      .catch(() => {})
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, []);
  if (!s) return null;
  const m = s.mongo, f = s.file;
  const empty = s.mode === "file" || (m && m.workspaces === 0 && m.tasks === 0);
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 min-w-0 space-y-2">
      <div className="flex justify-between items-center gap-2 min-w-0">
        <p className="text-sm font-semibold flex items-center gap-2 min-w-0"><Database size={16} style={{ color: "var(--sky)" }} /><span className="truncate">{t("src_title")}</span></p>
        <button onClick={pull} disabled={busy} className="w-8 h-8 grid place-items-center rounded-lg bg-gray-100 text-gray-600 shrink-0 disabled:opacity-40"><RefreshCw size={14} className={busy ? "animate-spin" : ""} /></button>
      </div>
      <div className="flex flex-wrap gap-1.5 text-[10px] min-w-0">
        <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">{t("src_mode")}: <b>{s.mode}</b></span>
        {m && (<>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700"><Cloud size={10} className="inline mr-0.5" />{t("src_ws")} {m.workspaces}</span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">tasks {m.tasks}</span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">results {m.results}</span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">health {m.healthlogs}</span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">spend {m.spends}</span>
          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">{t("src_req")} {m.requests}</span>
        </>)}
        {f && f.present && (<>
          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700"><HardDrive size={10} className="inline mr-0.5" />db.json tasks {f.tasks}</span>
          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">results {f.results}</span>
        </>)}
      </div>
      {empty && <p className="text-[10px] text-gray-500 leading-relaxed">{t("src_hint")}</p>}
    </div>
  );
}
