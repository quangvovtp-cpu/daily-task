import { create } from "zustand";
import * as api from "../api/client";
interface W { id: string; nickname: string; key: string; ready: boolean; create: (nick: string, asOwner: boolean) => Promise<void>; }
const load = () => {
  try { const w = JSON.parse(localStorage.getItem("ws") || "null"); if (w?.id) return { id: w.id, nickname: w.nickname || "Guest", key: w.key || "", ready: true }; } catch {}
  return { id: "", nickname: "", key: "", ready: false };
};
export const useWorkspace = create<W>((set) => ({
  ...load(),
  create: async (nick, asOwner) => {
    let id = "owner", key = "";
    if (!asOwner) { const r = await api.createWorkspace(nick); id = r.id; key = r.key || ""; }
    const w = { id, key, nickname: nick || (asOwner ? "Stevie" : "Guest") };
    localStorage.setItem("ws", JSON.stringify(w));
    set({ ...w, ready: true });
  },
}));
