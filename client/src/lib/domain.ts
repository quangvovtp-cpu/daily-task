import type { Task, Consequence } from "../types";

export const progress = (t: Task) =>
  t.subtasks.length ? Math.round((t.subtasks.filter(s => s.done).length / t.subtasks.length) * 100) : 0;

export const isLocked = (t: Task, all: Task[]) =>
  t.dependsOn.some(id => {
    const p = all.find(x => x.id === id);
    return p && p.status !== "done";
  });

export const getOverdueDays = (dueAt?: string): number | null => {
  if (!dueAt) return null;
  const diff = Date.now() - new Date(dueAt).getTime();
  return diff > 0 ? Math.ceil(diff / (1000 * 60 * 60 * 24)) : null;
};

export function consequences(tasks: Task[], limit: number): Consequence[] {
  const out: Consequence[] = [];
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  let planned = 0;

  for (const t of tasks) {
    // Overdue
    if (t.status !== "done" && t.dueAt && new Date(t.dueAt).getTime() < now) {
      const lateMin = Math.round((now - new Date(t.dueAt).getTime()) / 60000);
      out.push({ type: "overdue", taskId: t.id, lateMin });
    }

    // Dependency bị ảnh hưởng
    const late = t.dependsOn.filter(id => {
      const p = tasks.find(x => x.id === id);
      return p && p.status !== "done" && p.dueAt && new Date(p.dueAt).getTime() < now;
    });
    if (late.length) out.push({ type: "dependency", taskId: t.id, lateTaskIds: late });

    // Overload trong ngày
    if (t.date === today && t.status !== "done") planned += t.estimateMin;
  }

  if (planned > limit) out.push({ type: "overload", date: today, plannedMin: planned, limitMin: limit });
  return out;
}

export const statsByCategory = (tasks: Task[], categories: { id: string; name: string }[]) => {
  return categories.map(cat => {
    const catTasks = tasks.filter(t => t.categoryId === cat.id);
    const done = catTasks.filter(t => t.status === "done").length;
    const total = catTasks.length;
    const rate = total ? Math.round((done / total) * 100) : 0;
    const trackedMin = catTasks.reduce((sum, t) =>
      sum + t.timeEntries.reduce((s, e) =>
        s + Math.max(0, ((e.endedAt ? new Date(e.endedAt) : new Date()) - new Date(e.startedAt)) / 60000), 0), 0);
    return { ...cat, total, done, rate, trackedMin: Math.round(trackedMin) };
  });
};
