import type { AppData } from "../types";

const nowIso = () => new Date().toISOString();
const today = () => new Date().toISOString().slice(0, 10);

export const normalizeTask = (t: any) => ({
  ...t,
  id: t?.id || crypto.randomUUID(),
  title: typeof t?.title === "string" ? t.title : "Untitled",
  note: t?.note || "",
  status: ["todo", "doing", "done"].includes(t?.status) ? t.status : "todo",
  priority: ["low", "medium", "high"].includes(t?.priority) ? t.priority : "medium",
  date: t?.date || today(),
  startTime: t?.startTime || "",
  dueAt: t?.dueAt || "",
  estimateMin: Number(t?.estimateMin) || 60,
  energyCost: Number(t?.energyCost) || 3,
  categoryId: t?.categoryId || "",
  subtasks: Array.isArray(t?.subtasks) ? t.subtasks.map((s: any) => ({ id: s?.id || crypto.randomUUID(), title: s?.title || "?", done: !!s?.done })) : [],
  timeEntries: Array.isArray(t?.timeEntries) ? t.timeEntries : [],
  dependsOn: Array.isArray(t?.dependsOn) ? t.dependsOn : [],
  createdAt: t?.createdAt || nowIso(),
  updatedAt: t?.updatedAt || nowIso(),
});

export const normalizeData = (d: any): AppData => ({
  categories: Array.isArray(d?.categories) ? d.categories : [],
  tasks: Array.isArray(d?.tasks) ? d.tasks.map(normalizeTask) : [],
  results: Array.isArray(d?.results) ? d.results : [],
  settings: d?.settings && typeof d.settings === "object" ? d.settings : { dailyLimitMin: 480 },
});
