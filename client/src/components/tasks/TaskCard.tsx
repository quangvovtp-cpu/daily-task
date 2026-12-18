import { useState } from "react";
import { Pencil, Trash2, Check, X } from "lucide-react";
import { useApp } from "../../store/useAppStore";
import { progress, isLocked, getOverdueDays } from "../../lib/domain";
import * as api from "../../api/client";
import type { Task } from "../../types";

const COLORS = ["bg-rose-400", "bg-indigo-400", "bg-emerald-400", "bg-amber-400", "bg-sky-400"];

export default function TaskCard({ task }: { task: Task }) {
  const { setStatus, toggleSub, tasks, refresh } = useApp();
  const [edit, setEdit] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ title: task.title || "", estimateMin: task.estimateMin || 60, priority: task.priority || "medium", date: task.date || "", startTime: task.startTime || "", dueAt: task.dueAt || "" });

  const subs = Array.isArray(task.subtasks) ? task.subtasks : [];
  const entries = Array.isArray(task.timeEntries) ? task.timeEntries : [];
  const deps = Array.isArray(task.dependsOn) ? task.dependsOn : [];
  const title = task.title || "Untitled";
  const pct = progress({ ...task, subtasks: subs });
  const locked = isLocked({ ...task, dependsOn: deps }, tasks);
  const overdue = getOverdueDays(task.dueAt);
  const running = entries.some(e => !e.endedAt);
  const dark = task.priority === "high" && task.status !== "done";
  const initials = title.split(" ").slice(0, 4).map(w => w[0]?.toUpperCase() || "?");

  const save = async () => {
    setBusy(true);
    try { await api.patchTask(task.id, { ...f, estimateMin: Number(f.estimateMin) || 60 }); await refresh(); setEdit(false); } catch {}
    setBusy(false);
  };
  const del = async () => {
    setBusy(true);
    try { await api.deleteTask(task.id); await refresh(); } catch {}
    setBusy(false); setConfirm(false);
  };

  return (
    <div className={`rounded-2xl p-4 min-w-0 ${task.status === "done" ? "bg-gray-50" : dark ? "bg-black text-white" : "bg-white border border-gray-100 shadow-sm"}`}>
      <div className="flex justify-between items-start gap-2 min-w-0">
        <p className={`font-medium text-sm min-w-0 break-words ${task.status === "done" ? "line-through text-gray-400" : ""}`}>{title}</p>
        <div className="flex items-center gap-1 shrink-0">
          <span className={`text-[10px] px-2 py-0.5 rounded-full ${task.status === "done" ? "bg-green-100 text-green-700" : task.status === "doing" ? "bg-yellow-400 text-black" : "bg-gray-100 text-gray-500"}`}>{task.status || "todo"}</span>
          <button onClick={() => setEdit(true)} className={`w-6 h-6 grid place-items-center rounded-lg ${dark ? "text-white/60 hover:text-white" : "text-gray-300 hover:text-black"}`}><Pencil size={12} /></button>
          <button onClick={() => setConfirm(true)} className={`w-6 h-6 grid place-items-center rounded-lg ${dark ? "text-white/60 hover:text-rose-300" : "text-gray-300 hover:text-rose-500"}`}><Trash2 size={12} /></button>
        </div>
      </div>

      {task.nextAction && <p className="text-[11px] opacity-60 mt-0.5 break-words">→ {task.nextAction}</p>}

      <div className="flex -space-x-2 mt-3">
        {initials.map((ch, i) => (
          <div key={i} className={`w-7 h-7 rounded-full ${COLORS[i % COLORS.length]} border-2 border-white grid place-items-center text-[10px] text-white font-bold`}>{ch}</div>
        ))}
        {running && <div className="w-7 h-7 rounded-full bg-yellow-400 border-2 border-white grid place-items-center text-[10px]">⏱</div>}
      </div>

      <div className="mt-3 space-y-1">
        {subs.map(s => (
          <label key={s.id} className="flex items-center gap-2 text-xs cursor-pointer min-w-0">
            <input type="checkbox" checked={s.done} onChange={() => toggleSub(task.id, s.id)} className="shrink-0" />
            <span className={`truncate ${s.done ? "line-through opacity-50" : ""}`}>{s.title || "?"}</span>
          </label>
        ))}
      </div>

      <div className="mt-3">
        <div className="flex justify-between text-[11px] mb-1"><span>Progress</span><span className="text-yellow-500 font-semibold">{pct}%</span></div>
        <div className={`h-1.5 rounded-full overflow-hidden ${dark ? "bg-white/20" : "bg-gray-100"}`}>
          <div className="h-full bg-yellow-400 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      {overdue && task.status !== "done" && <p className="text-[11px] text-red-500 mt-2">⏰ {overdue}d</p>}
      {locked && task.status !== "done" && <p className="text-[11px] text-orange-500 mt-1">🔒 dependency</p>}

      <div className="flex gap-2 mt-3">
        {task.status === "todo" && <button disabled={locked} onClick={() => setStatus(task.id, "doing")} className="text-xs px-3 py-1 rounded-lg bg-yellow-400 text-black disabled:opacity-40">Start</button>}
        {task.status === "doing" && <button onClick={() => setStatus(task.id, "done")} className="text-xs px-3 py-1 rounded-lg bg-green-500 text-white">Done ✓</button>}
        {task.status === "done" && <button onClick={() => setStatus(task.id, "todo")} className={`text-xs px-3 py-1 rounded-lg ${dark ? "bg-white/20" : "bg-gray-100 text-gray-600"}`}>Reopen</button>}
      </div>

      {confirm && (
        <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 p-2 flex items-center gap-2">
          <p className="text-[11px] text-rose-700 flex-1">Xóa nhiệm vụ này?</p>
          <button onClick={del} disabled={busy} className="text-[11px] px-2.5 py-1 rounded-lg bg-rose-600 text-white disabled:opacity-50">Xóa</button>
          <button onClick={() => setConfirm(false)} className="text-[11px] px-2.5 py-1 rounded-lg bg-white border border-gray-200 text-gray-600">Hủy</button>
        </div>
      )}

      {edit && (
        <div className="fixed inset-0 z-50 grid place-items-center p-4" style={{ background: "var(--scrim)" }} onClick={() => setEdit(false)}>
          <div className="bg-white rounded-2xl p-4 w-full max-w-sm space-y-2 text-gray-900" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center"><p className="font-semibold text-sm">Sửa nhiệm vụ</p><button onClick={() => setEdit(false)}><X size={16} /></button></div>
            <input value={f.title} onChange={e => setF({ ...f, title: e.target.value })} placeholder="Tên nhiệm vụ" className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input type="number" value={f.estimateMin} onChange={e => setF({ ...f, estimateMin: +e.target.value })} placeholder="phút" className="px-2 py-1.5 border border-gray-200 rounded-lg text-sm" />
              <select value={f.priority} onChange={e => setF({ ...f, priority: e.target.value as any })} className="px-2 py-1.5 border border-gray-200 rounded-lg text-sm">
                <option value="low">low</option><option value="medium">medium</option><option value="high">high</option>
              </select>
              <input type="date" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} className="px-2 py-1.5 border border-gray-200 rounded-lg text-sm" />
              <input type="time" value={f.startTime} onChange={e => setF({ ...f, startTime: e.target.value })} className="px-2 py-1.5 border border-gray-200 rounded-lg text-sm" />
            </div>
            <input type="date" value={String(f.dueAt).slice(0, 10)} onChange={e => setF({ ...f, dueAt: e.target.value })} className="w-full px-2 py-1.5 border border-gray-200 rounded-lg text-sm" />
            <button onClick={save} disabled={busy || !f.title.trim()} className="w-full flex items-center justify-center gap-1 py-2 rounded-lg bg-black text-white text-sm disabled:opacity-50"><Check size={14} /> Lưu</button>
          </div>
        </div>
      )}
    </div>
  );
}
