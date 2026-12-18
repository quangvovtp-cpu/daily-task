import { Play, Square } from "lucide-react";
import { useApp } from "../../store/useAppStore";
import { useLang } from "../../store/useLang";
export default function TimeTracker() {
  const { tasks, startTimer, stopTimer } = useApp();
  const t = useLang(s => s.t);
  const running = tasks.find(x => (x.timeEntries || []).some(e => !e.endedAt));
  const doing = tasks.filter(x => x.status === "doing" && !(x.timeEntries || []).some(e => !e.endedAt));
  return (
    <div className="rounded-2xl border border-gray-100 p-4 min-w-0">
      <p className="text-sm font-semibold mb-1">{t("ui_tracker")}</p>
      {running ? (
        <div className="flex items-center gap-2 min-w-0">
          <p className="text-xs flex-1 min-w-0 truncate">{running.title}</p>
          <button onClick={() => stopTimer(running.id)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-rose-500 text-white shrink-0 active:scale-95"><Square size={12} /> {t("ui_stop")}</button>
        </div>
      ) : (
        <div className="flex items-center gap-2 min-w-0">
          <p className="text-xs text-gray-400 flex-1 min-w-0 truncate">{t("ui_tracker_hint")}</p>
          {doing.slice(0, 1).map(x => (
            <button key={x.id} onClick={() => startTimer(x.id)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-yellow-400 text-black shrink-0 active:scale-95"><Play size={12} /> {t("ui_start_track")}</button>
          ))}
        </div>
      )}
    </div>
  );
}
