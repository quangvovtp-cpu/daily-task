import { normalizeTask, normalizeData } from "../lib/normalize";

const RENDER_FALLBACK = "https://daily-task-4lej.onrender.com";

const resolveBase = () => {
  const override = localStorage.getItem("apiBase");
  if (override) return override.replace(/\/$/, "");
  const env = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
  if (env) return env;
  if (typeof location !== "undefined" && location.hostname.endsWith("github.io")) return RENDER_FALLBACK;
  return "";
};

export const getApiBase = () => resolveBase();
export const setApiBase = (v: string) => {
  const clean = v.trim().replace(/\/$/, "");
  if (clean) localStorage.setItem("apiBase", clean); else localStorage.removeItem("apiBase");
  cooldownUntil = 0;
};

const wsId = () => {
  try { const w = JSON.parse(localStorage.getItem("ws") || "null"); return w?.id || "owner"; }
  catch { return "owner"; }
};

type State = { ok: boolean; waking?: boolean; ms?: number; error?: string; base: string };
const emit = (s: State) => { try { window.dispatchEvent(new CustomEvent("api:state", { detail: s })); } catch {} };

let cooldownUntil = 0;
let lastError = "Chưa kết nối";

async function request(
  path: string,
  opts: RequestInit = {},
  { timeout = 20000, retries = 2, force = false }: { timeout?: number; retries?: number; force?: boolean } = {}
) {
  const BASE = resolveBase();
  if (!force && Date.now() < cooldownUntil) { emit({ ok: false, error: lastError, base: BASE }); throw new Error(lastError); }

  let err: any;
  for (let i = 0; i <= retries; i++) {
    if (i > 0) emit({ ok: false, waking: true, base: BASE });
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeout);
    const started = performance.now();
    try {
      const r = await fetch(BASE + path, {
        ...opts,
        headers: { ...(opts.headers || {}), "x-workspace-id": wsId() },
        signal: ctrl.signal,
      });
      clearTimeout(t);
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        const e: any = new Error(data.error || r.statusText || `HTTP ${r.status}`);
        e.status = r.status; e.data = data;
        throw e;
      }
      cooldownUntil = 0;
      emit({ ok: true, ms: Math.round(performance.now() - started), base: BASE });
      return data;
    } catch (e: any) {
      clearTimeout(t);
      err = e;
      const aborted = e?.name === "AbortError";
      lastError = aborted ? "Server phản hồi chậm (đang đánh thức)" : (e?.message || "Failed to fetch");
      if (e?.status && e.status < 500) break;
      if (i < retries) await new Promise((res) => setTimeout(res, 1200 * (i + 1)));
    }
  }
  cooldownUntil = Date.now() + 8000;
  emit({ ok: false, error: lastError, base: BASE });
  throw err || new Error(lastError);
}

const json = (method: string, body: any): RequestInit => ({
  method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
});
const qs = (f: Record<string, string | number | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v !== undefined && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

/* system */
export const ping = (force = false) => request("/api/ping", {}, { timeout: 30000, retries: 2, force });
export const health = () => request("/api/health");
export const debug = () => request("/api/debug");

/* tasks */
export const fetchTasks = async () => normalizeData(await request("/api/tasks"));
export const createTask = async (b: any) => normalizeTask(await request("/api/tasks", json("POST", b)));
export const patchTask = async (id: string, b: any) => normalizeTask(await request(`/api/tasks/${id}`, json("PATCH", b)));
export const deleteTask = (id: string) => request(`/api/tasks/${id}`, { method: "DELETE" });

/* settings */
export const patchSettings = (b: any) => request("/api/settings", json("PATCH", b));

/* health */
export const fetchHealthLog = (date?: string) => request(`/api/health-log${qs({ date })}`);
export const saveHealthLog = (b: any) => request("/api/health-log", json("POST", b));
export const saveHealthCheck = (b: any) => request("/api/health-check", json("POST", b));
export const fetchHealthSummary = () => request("/api/health-checks/summary");

/* spend */
export const fetchSpend = (date?: string) => request(`/api/spend${qs({ date })}`);
export const addSpend = (b: any) => request("/api/spend", json("POST", b));
export const updateSpend = (id: string, b: any) => request(`/api/spend/${id}`, json("PATCH", b));
export const deleteSpend = (id: string) => request(`/api/spend/${id}`, { method: "DELETE" });
export const adjustSpend = (date: string, delta: number) => request("/api/spend/adjust", json("POST", { date, delta }));
export const reorderSpend = (ids: string[]) => request("/api/spend/reorder", json("PATCH", { ids }));

/* metrics + admin */
export const fetchRequestMetrics = () => request("/api/metrics/requests");
export const adminRequests = (f: { feature?: string; category?: string; q?: string; limit?: number } = {}) =>
  request(`/api/metrics/admin/requests${qs(f)}`);
export const adminAudit = (f: { ws?: string; feature?: string; category?: string; q?: string; limit?: number } = {}) =>
  request(`/api/admin/audit${qs(f)}`);
export const adminUserData = (id: string) => request(`/api/admin/user/${encodeURIComponent(id)}/data`);
export const adminConnection = () => request("/api/admin/connection", {}, { force: true });
export const adminOverview = () => request("/api/admin/overview");

/* workspace */
export const createWorkspace = (nickname: string) => request("/api/workspaces", json("POST", { nickname }));
export const listWorkspaces = () => request("/api/workspaces");

/* ---------- me (mọi vai trò) ---------- */
export const meSummary = () => request("/api/me/summary");
export const meReset = () => request("/api/me/reset", { method: "DELETE" });
export const fetchHealthLogs = () => request("/api/health-logs");
export const deleteHealthLog = (date: string) => request(`/api/health-log${qs({ date })}`, { method: "DELETE" });
export const renameWorkspace = (id: string, nickname: string) =>
  request(`/api/workspaces/${encodeURIComponent(id)}`, json("PATCH", { nickname }));

export const authLogin = (nickname: string, password: string) =>
  request("/api/auth/login", json("POST", { nickname, password }), { retries: 0, timeout: 15000 });
export const meHistory = (range: string) => request(`/api/me/history?range=${range}`);
export const adminHistory = (range: string) => request(`/api/admin/history?range=${range}`);
export const meOffers = () => request("/api/me/offers");
export const adminOffers = () => request("/api/admin/offers");
export const adminSources = () => request("/api/admin/sources");
