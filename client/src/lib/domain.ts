const safesub = (t: any) => Array.isArray(t?.subtasks) ? t.subtasks : [];
const safeDep = (t: any) => Array.isArray(t?.dependsOn) ? t.dependsOn : [];
const safete = (t: any) => Array.isArray(t?.timeEntries) ? t.timeEntries : [];
import type { Task, Consequence, Category } from "../types";

export const progress = (t: Task) =>
  safesub(t).length ? Math.round((safesub(t).filter(s => s.done).length / safesub(t).length) * 100) : 0;

export const isLocked = (t: Task, all: Task[]) =>
  safeDep(t).some(id => {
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
      sum + safete(t).reduce((s, e) =>
        s + Math.max(0, ((e.endedAt ? new Date(e.endedAt).getTime() : Date.now()) - new Date(e.startedAt).getTime()) / 60000), 0), 0);
    return { ...cat, total, done, rate, trackedMin: Math.round(trackedMin) };
  });

export const dailyCapacity = (log?: { sleepHours: number; stress: number; mood: number; exerciseMin: number }): number => {
  if (!log) return 10;
  const sleepScore = Math.min(log.sleepHours / 8, 1) * 6;
  const stressPenalty = (log.stress - 1) * 0.8;
  const moodBonus = (log.mood - 3) * 0.5;
  const moveBonus = Math.min(log.exerciseMin / 30, 1) * 1.5;
  return Math.max(3, Math.round(sleepScore - stressPenalty + moodBonus + moveBonus + 3));
};

export const energyLoad = (tasks: Task[], date: string) =>
  tasks.filter(t => t.date === date && t.status !== "done")
       .reduce((s, t) => s + (t.energyCost ?? 3), 0);

export type HealthConsequence =
  | { type: "energy_overload"; date: string; plannedEnergy: number; capacity: number }
  | { type: "recovery_debt"; date: string; sleepDeficitH: number };

export const healthConsequences = (tasks: Task[], log: any, _limit = 480): HealthConsequence[] => {
  const out: HealthConsequence[] = [];
  const today = new Date().toISOString().slice(0, 10);
  const cap = dailyCapacity(log);
  const load = energyLoad(tasks, today);
  if (load > cap) out.push({ type: "energy_overload", date: today, plannedEnergy: load, capacity: cap });
  const deficit = 8 - (log?.sleepHours ?? 8);
  if (deficit > 1.5) out.push({ type: "recovery_debt", date: today, sleepDeficitH: +deficit.toFixed(1) });
  return out;
};
