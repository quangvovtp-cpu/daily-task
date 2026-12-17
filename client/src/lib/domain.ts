import type { Task, Consequence, Category } from "../types";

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
  return diff > 0 ? Math.ceil(diff / 86400000) : null;
};

export function consequences(tasks: Task[], limit: number): Consequence[] {
  const out: Consequence[] = [];
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  let planned = 0;
  for (const t of tasks) {
    if (t.status !== "done" && t.dueAt && new Date(t.dueAt).getTime() < now)
      out.push({ type: "overdue", taskId: t.id, lateMin: Math.round((now - new Date(t.dueAt).getTime()) / 60000) });
    const late = t.dependsOn.filter(id => {
      const p = tasks.find(x => x.id === id);
      return p && p.status !== "done" && p.dueAt && new Date(p.dueAt).getTime() < now;
    });
    if (late.length) out.push({ type: "dependency", taskId: t.id, lateTaskIds: late });
    if (t.date === today && t.status !== "done") planned += t.estimateMin;
  }
  if (planned > limit) out.push({ type: "overload", date: today, plannedMin: planned, limitMin: limit });
  return out;
}

export const statsByCategory = (tasks: Task[], categories: Category[]) =>
  categories.map(cat => {
    const ct = tasks.filter(t => t.categoryId === cat.id);
    const done = ct.filter(t => t.status === "done").length;
    const total = ct.length;
    const rate = total ? Math.round((done / total) * 100) : 0;
    const trackedMin = ct.reduce((sum, t) =>
      sum + t.timeEntries.reduce((s, e) =>
        s + Math.max(0, ((e.endedAt ? new Date(e.endedAt).getTime() : Date.now()) - new Date(e.startedAt).getTime()) / 60000), 0), 0);
    return { ...cat, total, done, rate, trackedMin: Math.round(trackedMin) };
  });
