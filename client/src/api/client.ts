import { normalizeTask, normalizeData } from "../lib/normalize";

const BASE = import.meta.env.VITE_API_URL || "";
const wsId = () => {
  try { const w = JSON.parse(localStorage.getItem("ws") || "null"); return w?.id || "owner"; }
  catch { return "owner"; }
};

async function request(
  path: string,
  opts: RequestInit = {},
  { timeout = 8000, retries = 1 }: { timeout?: number; retries?: number } = {}
) {
  let lastErr: any;
  for (let i = 0; i <= retries; i++) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeout);
    try {
      const r = await fetch(BASE + path, {
        ...opts,
        headers: { ...(opts.headers || {}), "x-workspace-id": wsId() },
        signal: ctrl.signal,
      });
      clearTimeout(t);
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        const e: any = new Error(data.error || r.statusText);
        e.status = r.status; e.data = data;
        throw e;
      }
      return data;
    } catch (e: any) {
      clearTimeout(t);
      lastErr = e;
      if (i < retries) await new Promise((res) => setTimeout(res, 600 * (i + 1)));
    }
  }
  throw lastErr;
}

const json = (method: string, body: any): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const qs = (f: Record<string, string | number | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v !== undefined && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

/* ---------- system ---------- */
export const ping = () => request("/api/ping", {}, { timeout: 4000, retries: 0 });
export const health = () => request("/api/health");
export const debug = () => request("/api/debug");

/* ---------- tasks ---------- */
export const fetchTasks = async () => normalizeData(await request("/api/tasks"));
export const createTask = async (b: any) => normalizeTask(await request("/api/tasks", json("POST", b)));
export const patchTask = async (id: string, b: any) => normalizeTask(await request(`/api/tasks/${id}`, json("PATCH", b)));
export const deleteTask = (id: string) => request(`/api/tasks/${id}`, { method: "DELETE" });

/* ---------- settings ---------- */
export const patchSettings = (b: any) => request("/api/settings", json("PATCH", b));

/* ---------- health ---------- */
export const fetchHealthLog = (date?: string) => request(`/api/health-log${qs({ date })}`);
export const saveHealthLog = (b: any) => request("/api/health-log", json("POST", b));
export const saveHealthCheck = (b: any) => request("/api/health-check", json("POST", b));
export const fetchHealthSummary = () => request("/api/health-checks/summary");

/* ---------- spend ---------- */
export const fetchSpend = (date?: string) => request(`/api/spend${qs({ date })}`);
export const addSpend = (b: any) => request("/api/spend", json("POST", b));
export const updateSpend = (id: string, b: any) => request(`/api/spend/${id}`, json("PATCH", b));
export const deleteSpend = (id: string) => request(`/api/spend/${id}`, { method: "DELETE" });
export const adjustSpend = (date: string, delta: number) => request("/api/spend/adjust", json("POST", { date, delta }));
export const reorderSpend = (ids: string[]) => request("/api/spend/reorder", json("PATCH", { ids }));

/* ---------- metrics / admin ---------- */
export const fetchRequestMetrics = () => request("/api/metrics/requests");
export const adminRequests = (f: { feature?: string; category?: string; q?: string; limit?: number } = {}) =>
  request(`/api/metrics/admin/requests${qs(f)}`);
export const adminAudit = (f: { ws?: string; feature?: string; category?: string; q?: string; limit?: number } = {}) =>
  request(`/api/admin/audit${qs(f)}`);
export const adminUserData = (id: string) => request(`/api/admin/user/${encodeURIComponent(id)}/data`);
export const adminConnection = () => request("/api/admin/connection");
export const adminOverview = () => request("/api/admin/overview");

/* ---------- workspace ---------- */
export const createWorkspace = (nickname: string) => request("/api/workspaces", json("POST", { nickname }));
export const listWorkspaces = () => request("/api/workspaces");
