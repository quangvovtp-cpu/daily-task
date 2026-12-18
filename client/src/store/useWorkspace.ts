import { create } from "zustand";
import * as api from "../api/client";

type Kind = "owner" | "guest";

interface WsData {
  id: string;
  nickname: string;
  key: string;
  kind: Kind;
  createdAt: string;
}

interface W extends WsData {
  ready: boolean;
  create: (nick: string, asOwner: boolean) => Promise<void>;
  login: (nick: string, password: string) => Promise<void>;
  rename: (nick: string) => Promise<void>;
  leave: () => void;
}

const blank: WsData & { ready: boolean } = {
  id: "", nickname: "", key: "", kind: "guest", createdAt: "", ready: false,
};

const load = (): WsData & { ready: boolean } => {
  try {
    const w = JSON.parse(localStorage.getItem("ws") || "null");
    if (w?.id) return {
      id: w.id,
      nickname: w.nickname || "Guest",
      key: w.key || "",
      kind: (w.kind === "owner" ? "owner" : "guest") as Kind,
      createdAt: w.createdAt || "",
      ready: true,
    };
  } catch {}
  return { ...blank };
};

const persist = (w: WsData) =>
  localStorage.setItem("ws", JSON.stringify(w));

export const useWorkspace = create<W>((set, get) => ({
  ...load(),
  create: async (nick, asOwner) => {
    let w: WsData = {
      id: "owner",
      nickname: nick || "Stevie",
      key: "",
      kind: "owner",
      createdAt: new Date().toISOString(),
    };
    if (!asOwner) {
      const r = await api.createWorkspace(nick);
      w = {
        id: r.id,
        nickname: r?.nickname || nick || "Guest",
        key: r?.key || "",
        kind: "guest",
        createdAt: r?.createdAt || new Date().toISOString(),
      };
    }
    persist(w);
    set({ ...w, ready: true });
  },
  login: async (nick, password) => {
    const r = await api.authLogin(nick, password);
    const w: WsData = {
      id: r?.id || "owner",
      nickname: r?.nickname || nick || "Owner",
      key: r?.key || "",
      kind: "owner",
      createdAt: r?.createdAt || new Date().toISOString(),
    };
    persist(w);
    set({ ...w, ready: true });
  },
  rename: async (nick) => {
    const n = nick.trim().slice(0, 40);
    if (!n) return;
    const cur = get();
    const r = await api.renameWorkspace(cur.id, n);
    const w: WsData = {
      id: cur.id,
      nickname: r?.nickname || n,
      key: r?.key || cur.key,
      kind: cur.kind,
      createdAt: r?.createdAt || cur.createdAt,
    };
    persist(w);
    set({ nickname: w.nickname, key: w.key, createdAt: w.createdAt });
  },
  leave: () => {
    localStorage.removeItem("ws");
    localStorage.setItem("page", "dashboard");
    history.replaceState(null, "", "#dashboard");
    set({ ...blank });
  },
}));
