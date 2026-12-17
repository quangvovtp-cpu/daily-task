import { Check } from "lucide-react";
import { useApp } from "../../store/useAppStore";
import { useUI } from "../../store/useUI";
export default function Timeline() {
  const { tasks, setStatus } = useApp();
  const { date, categoryId } = useUI();
  const list = tasks
    .filter(t => t.date === date && t.startTime && (categoryId === "all" || t.categoryId === categoryId))
    .sort((a,b) => (a.startTime||"").localeCompare(b.startTime||""));
  return (
    <div className="space-y-3">
      {list.map(t => (
        <div key={t.id} className={`rounded-xl p-3 flex gap-3 items-start ${t.status === "doing" ? "bg-yellow-400" : t.status === "done" ? "bg-gray-50" : "bg-white border border-gray-100"}`}>
          <div className="flex-1">
            <div className="flex justify-between"><p className="text-sm font-semibold">{t.title}</p><span className="text-xs">{t.startTime}</span></div>
            {t.note && <p className="text-xs opacity-70 mt-0.5">{t.note}</p>}
            {t.habitStack && <p className="text-[10px] opacity-60 mt-0.5">🔁 {t.habitStack}</p>}
          </div>
          {t.status !== "done" && (
            <button onClick={() => setStatus(t.id, "done")} className="w-8 h-8 rounded-lg bg-black text-white grid place-items-center shrink-0"><Check size={16} /></button>
          )}
        </div>
      ))}
      {!list.length && <p className="text-xs text-gray-400">Chưa có mốc giờ cho ngày này.</p>}
    </div>
  );
}
