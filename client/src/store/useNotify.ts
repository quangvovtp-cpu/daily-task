import { create } from "zustand";
import { dailyCapacity, energyLoad } from "../lib/domain";

export type NoticeKind = "overdue" | "energy" | "recovery" | "checkin" | "spend" | "done" | "info";
export interface Notice { id: string; key: string; kind: NoticeKind; title: string; body: string; ts: string; read: boolean; }

const load = (): { enabled: boolean; items: Notice[] } => {
  try { const raw = localStorage.getItem("notify"); if (raw) return JSON.parse(raw); } catch {}
  return { enabled: true, items: [] };
};
const save = (enabled: boolean, items: Notice[]) => {
  try { localStorage.setItem("notify", JSON.stringify({ enabled, items: items.slice(0, 100) })); } catch {}
};

interface N {
  enabled: boolean; items: Notice[]; open: boolean;
  toggle: () => void; setOpen: (b: boolean) => void;
  push: (n: { key: string; kind: NoticeKind; title: string; body: string }) => void;
  markAll: () => void; clear: () => void; remove: (id: string) => void;
  scan: (tasks: any[], log: any, _settings: any, spendTotal: number, budget: number) => void;
}

export const useNotify = create<N>((set, get) => ({
  ...load(), open: false,
  toggle: () => { const enabled = !get().enabled; set({ enabled }); save(enabled, get().items); },
  setOpen: (open) => set({ open }),
  push: (n) => {
    if (!get().enabled) return;
    if (get().items.some(x => x.key === n.key)) return;
    const items = [{ id: crypto.randomUUID(), ts: new Date().toISOString(), read: false, ...n }, ...get().items].slice(0, 100);
    set({ items }); save(get().enabled, items);
  },
  markAll: () => { const items = get().items.map(x => ({ ...x, read: true })); set({ items }); save(get().enabled, items); },
  clear: () => { set({ items: [] }); save(get().enabled, []); },
  remove: (id) => { const items = get().items.filter(x => x.id !== id); set({ items }); save(get().enabled, items); },
  scan: (tasks, log, _settings, spendTotal, budget) => {
    const today = new Date().toISOString().slice(0, 10);
    const now = Date.now();
    for (const t of tasks) {
      if (t.status !== "done" && t.dueAt && new Date(t.dueAt).getTime() < now)
        get().push({ key: `overdue:${t.id}:${today}`, kind: "overdue", title: "Task quá hạn", body: `${t.title || "Untitled"} trễ ${Math.ceil((now - new Date(t.dueAt).getTime()) / 60000)} phút` });
    }
    const cap = dailyCapacity(log);
    const load = energyLoad(tasks, today);
    if (load > cap) get().push({ key: `energy:${today}`, kind: "energy", title: "Vượt ngân sách năng lượng", body: `Kế hoạch ${load}/${cap} đơn vị năng lượng hôm nay.` });
    if (!log) get().push({ key: `checkin:${today}`, kind: "checkin", title: "Chưa check-in hôm nay", body: "Mở Daily check-in để nhận số liệu phục hồi & gợi ý sức khỏe." });
    else {
      const deficit = 8 - (log.sleepHours ?? 8);
      if (deficit > 1.5) get().push({ key: `recovery:${today}`, kind: "recovery", title: "Nợ phục hồi", body: `Thiếu ${deficit.toFixed(1)}h ngủ so với mốc 8h.` });
    }
    if (spendTotal > budget) get().push({ key: `spend:${today}`, kind: "spend", title: "Vượt ngân sách chi tiêu", body: `Đã chi ${spendTotal}/${budget} nghìn đ hôm nay.` });
  },
}));
