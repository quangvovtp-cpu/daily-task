import { create } from "zustand";
import * as api from "../api/client";
import type { AppData, Task } from "../types";

let timer: ReturnType<typeof setTimeout> | null = null;

interface S extends AppData {
  online: boolean;
  lastError: string;
  failCount: number;
  check: () => Promise<void>;
  refresh: () => Promise<void>;
  add: (b: Partial<Task>) => Promise<void>;
  setStatus: (id: string, status: Task["status"]) => Promise<void>;
  toggleSub: (taskId: string, subId: string) => Promise<void>;
  startTimer: (id: string) => Promise<void>;
  stopTimer: (id: string) => Promise<void>;
}

const schedule = (ms: number) => {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => useApp.getState().check(), ms);
};

export const useApp = create<S>((set, get) => ({
  categories: [], tasks: [], results: [], settings: { dailyLimitMin: 480 },
  online: false, lastError: "", failCount: 0,

  check: async () => {
    try {
      await api.ping();
      const wasOffline = !get().online;
      set({ online: true, failCount: 0, lastError: "" });
      if (wasOffline) await get().refresh();      // chỉ tải lại khi vừa reconnect
      schedule(5000);                              // ổn định → poll nhẹ mỗi 5s
    } catch (e: any) {
      const fail = get().failCount + 1;
      set({ online: false, failCount: fail, lastError: e?.name === "AbortError" ? "timeout" : String(e?.message || e) });
      schedule(Math.min(5000 * 2 ** Math.min(fail, 3), 30000)); // 5→10→20→30s
    }
  },

  refresh: async () => {
    const d = await api.fetchTasks();
    set({ ...d, online: true });
  },

  add: async (b) => { await api.createTask(b); await get().refresh(); },

  setStatus: async (id, status) => {
    try { await api.patchTask(id, { status }); await get().refresh(); }
    catch (e: any) { if (e?.data?.error === "dependency_locked") alert("⛔ Task tiền đề chưa xong — bị khóa Doing."); }
  },

  toggleSub: async (taskId, subId) => {
    const t = get().tasks.find((x) => x.id === taskId)!;
    await api.patchTask(taskId, { subtasks: t.subtasks.map((s) => s.id === subId ? { ...s, done: !s.done } : s) });
    await get().refresh();
  },

  startTimer: async (id) => {
    const t = get().tasks.find((x) => x.id === id)!;
    await api.patchTask(id, { timeEntries: [...t.timeEntries, { startedAt: new Date().toISOString() }] });
    await get().refresh();
  },

  stopTimer: async (id) => {
    const t = get().tasks.find((x) => x.id === id)!;
    const e = [...t.timeEntries];
    if (e.length) e[e.length - 1].endedAt = new Date().toISOString();
    await api.patchTask(id, { timeEntries: e });
    await get().refresh();
  },
}));
