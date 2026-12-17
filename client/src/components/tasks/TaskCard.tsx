import { useApp } from "../../store/useAppStore";
import { progress, isLocked, getOverdueDays } from "../../lib/domain";
import type { Task } from "../../types";

const COLORS = ["bg-rose-400","bg-indigo-400","bg-emerald-400","bg-amber-400","bg-sky-400"];

export default function TaskCard({ task }: { task: Task }) {
  const { setStatus, toggleSub, tasks } = useApp();
  
  // Phòng thủ: đảm bảo mọi field cần thiết đều có giá trị mặc định
  const safeTitle = task.title || "Untitled";
  const safeSubtasks = Array.isArray(task.subtasks) ? task.subtasks : [];
  const safeTimeEntries = Array.isArray(task.timeEntries) ? task.timeEntries : [];
  const safeDependsOn = Array.isArray(task.dependsOn) ? task.dependsOn : [];
  
  const pct = progress({ ...task, subtasks: safeSubtasks });
  const locked = isLocked({ ...task, dependsOn: safeDependsOn }, tasks);
  const overdue = getOverdueDays(task.dueAt);
  const running = safeTimeEntries.some(e => !e.endedAt);
  const dark = task.priority === "high" && task.status !== "done";
  
  // Avatar initials an toàn
  const initials = safeTitle.split(" ").slice(0,4).map(w => w[0]?.toUpperCase() || "?");

  return (
    <div className={`rounded-2xl p-4 ${task.status === "done" ? "bg-gray-50" : dark ? "bg-black text-white" : "bg-white border border-gray-100 shadow-sm"}`}>
      <div className="flex justify-between items-start gap-2">
        <p className={`font-medium text-sm ${task.status === "done" ? "line-through text-gray-400" : ""}`}>{safeTitle}</p>
        <span className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ${task.status === "done" ? "bg-green-100 text-green-700" : task.status === "doing" ? "bg-yellow-400 text-black" : "bg-gray-100 text-gray-500"}`}>{task.status || "todo"}</span>
      </div>
      {task.nextAction && <p className="text-[11px] opacity-60 mt-0.5">→ {task.nextAction}</p>}
      
      <div className="flex -space-x-2 mt-3">
        {initials.map((ch, i) => (
          <div key={i} className={`w-7 h-7 rounded-full ${COLORS[i % COLORS.length]} border-2 border-white grid place-items-center text-[10px] text-white font-bold`}>{ch}</div>
        ))}
        {running && <div className="w-7 h-7 rounded-full bg-yellow-400 border-2 border-white grid place-items-center text-[10px]">⏱</div>}
      </div>
      
      <div className="mt-3 space-y-1">
        {safeSubtasks.map(s => (
          <label key={s.id} className="flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" checked={s.done} onChange={() => toggleSub(task.id, s.id)} />
            <span className={s.done ? "line-through opacity-50" : ""}>{s.title || "?"}</span>
          </label>
        ))}
      </div>
      
      <div className="mt-3">
        <div className="flex justify-between text-[11px] mb-1"><span>Progress</span><span className="text-yellow-500 font-semibold">{pct}%</span></div>
        <div className={`h-1.5 rounded-full overflow-hidden ${dark ? "bg-white/20" : "bg-gray-100"}`}>
          <div className="h-full bg-yellow-400 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>
      
      {overdue && task.status !== "done" && <p className="text-[11px] text-red-500 mt-2">⏰ Quá hạn {overdue} ngày</p>}
      {locked && task.status !== "done" && <p className="text-[11px] text-orange-500 mt-1">🔒 Chờ task tiền đề</p>}
      
      <div className="flex gap-2 mt-3">
        {task.status === "todo" && <button disabled={locked} onClick={() => setStatus(task.id, "doing")} className="text-xs px-3 py-1 rounded-lg bg-yellow-400 text-black disabled:opacity-40">Start</button>}
        {task.status === "doing" && <button onClick={() => setStatus(task.id, "done")} className="text-xs px-3 py-1 rounded-lg bg-green-500 text-white">Done ✓</button>}
      </div>
    </div>
  );
}
