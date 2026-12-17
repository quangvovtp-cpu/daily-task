import { useApp } from "../../store/useAppStore";
import { progress, isLocked, getOverdueDays } from "../../lib/domain";
import type { Task } from "../../types";

export default function TaskCard({ task }: { task: Task }) {
  const { setStatus, toggleSub, tasks } = useApp();
  const pct = progress(task);
  const locked = isLocked(task, tasks);
  const overdueDays = getOverdueDays(task.dueAt);

  // Tìm task tiền đề bị trễ
  const blockedBy = task.dependsOn
    .map(id => tasks.find(t => t.id === id))
    .filter((t): t is Task => !!t && t.status !== "done");

  return (
    <div className={`rounded-2xl p-4 border ${
      task.status === "done" ? "bg-gray-50 border-gray-200" :
      overdueDays ? "bg-red-50 border-red-200" :
      task.priority === "high" ? "bg-black text-white border-black" :
      "bg-white border-gray-100"
    }`}>
      <div className="flex justify-between items-start gap-2">
        <div className="flex-1">
          <p className={`font-medium ${task.status === "done" ? "line-through text-gray-400" : ""}`}>
            {task.title}
          </p>
          {task.note && <p className="text-xs opacity-60 mt-0.5">{task.note}</p>}
        </div>
        <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${
          task.status === "done" ? "bg-green-100 text-green-700" :
          task.status === "doing" ? "bg-yellow-100 text-yellow-700" :
          "bg-gray-100 text-gray-600"
        }`}>{task.status}</span>
      </div>

      {/* Consequences warnings */}
      {overdueDays && task.status !== "done" && (
        <div className="mt-2 text-xs text-red-600 bg-red-100 rounded-lg px-2 py-1">
          ⏰ Quá hạn {overdueDays} ngày
        </div>
      )}
      {blockedBy.length > 0 && task.status !== "done" && (
        <div className="mt-2 text-xs text-orange-600 bg-orange-100 rounded-lg px-2 py-1">
          🔗 Chờ: {blockedBy.map(t => t.title).join(", ")}
        </div>
      )}

      {/* Subtasks */}
      <div className="mt-3 space-y-1">
        {task.subtasks.map(s => (
          <label key={s.id} className="flex items-center gap-2 text-xs cursor-pointer">
            <input type="checkbox" checked={s.done} onChange={() => toggleSub(task.id, s.id)} />
            <span className={s.done ? "line-through opacity-50" : ""}>{s.title}</span>
          </label>
        ))}
      </div>

      {/* Progress bar */}
      <div className="mt-3">
        <div className="flex justify-between text-xs mb-1">
          <span>Progress</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-gray-200 overflow-hidden">
          <div className="h-full bg-yellow-400 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 mt-3">
        {task.status === "todo" && (
          <button
            disabled={locked}
            onClick={() => setStatus(task.id, "doing")}
            className="text-xs px-3 py-1 rounded-lg bg-yellow-400 text-black disabled:opacity-40"
          >
            Start
          </button>
        )}
        {task.status === "doing" && (
          <button
            onClick={() => setStatus(task.id, "done")}
            className="text-xs px-3 py-1 rounded-lg bg-green-500 text-white"
          >
            Done ✓
          </button>
        )}
      </div>
    </div>
  );
}
