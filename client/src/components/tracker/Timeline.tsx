import { useApp } from "../../store/useAppStore";
export default function Timeline() {
  const tasks = useApp(s => s.tasks).filter(t => t.startTime).sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  return (
    <div className="rounded-2xl border border-gray-100 p-4 space-y-3">
      <p className="text-sm font-semibold">Today</p>
      {tasks.map(t => (
        <div key={t.id} className={`rounded-xl p-3 ${t.status === "done" ? "bg-yellow-400" : "bg-gray-50"}`}>
          <div className="flex justify-between"><p className="text-sm font-medium">{t.title}</p><span className="text-xs">{t.startTime}</span></div>
          {t.note && <p className="text-xs opacity-70 mt-1">{t.note}</p>}
        </div>
      ))}
      {!tasks.length && <p className="text-xs text-gray-400">Chưa có mốc giờ.</p>}
    </div>
  );
}
