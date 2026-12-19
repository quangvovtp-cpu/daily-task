import { normalizeData } from '../lib/normalize';
import type { AppData, Task, SpendEntry, HealthLog, Workspace, ConnectionProbe, UserData } from '../types';

// Dev: trống -> Vite proxy /api sang http://127.0.0.1:3001 (xem vite.config.js).
// Prod (GitHub Pages): đặt trong client/.env.production, vd VITE_API_URL=https://daily-task-4lej.onrender.com/api
const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
const WS_KEY = 'ws'; // trùng key mà store/useWorkspace.ts dùng để lưu workspace hiện tại

function workspaceId(): string {
  try {
    const w = JSON.parse(localStorage.getItem(WS_KEY) || 'null');
    return typeof w?.id === 'string' ? w.id : '';
  } catch {
    return '';
  }
}

interface ReqOpts {
  method?: string;
  body?: unknown;
  timeout?: number;
  retries?: number; // chỉ áp dụng cho GET, để tránh gửi trùng lệnh ghi khi mạng chập chờn
}

async function request<T = any>(path: string, opts: ReqOpts = {}): Promise<T> {
  const { method = 'GET', body, timeout = 15000 } = opts;
  const retries = opts.retries ?? (method === 'GET' ? 2 : 0);
  const headers: Record<string, string> = {};
  const ws = workspaceId();
  if (ws) headers['X-Workspace-Id'] = ws;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let lastErr: any;
  for (let i = 0; i <= retries; i++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    try {
      const res = await fetch(BASE + path, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const err: any = new Error(data?.error || res.statusText);
        err.status = res.status;
        err.data = data;
        throw err;
      }
      return data as T;
    } catch (e: any) {
      lastErr = e;
      if (e?.status !== undefined) break; // lỗi HTTP có mã rõ ràng (4xx/5xx) -> không thử lại
      if (i < retries) await new Promise(r => setTimeout(r, 600 * (i + 1)));
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

// ---------- Kết nối ----------
export const ping = (_immediate?: boolean) => request<{ ok: boolean; ts: number }>('/ping', { timeout: 4000, retries: 0 });

// ---------- Tasks ----------
export const fetchTasks = async (): Promise<AppData> => normalizeData(await request('/tasks'));
export const createTask = (task: Partial<Task>) => request<Task>('/tasks', { method: 'POST', body: task });
export const patchTask = (id: string, b: Record<string, unknown>) => request<Task>(`/tasks/${id}`, { method: 'PATCH', body: b });
export const deleteTask = (id: string) => request<{ ok: boolean }>(`/tasks/${id}`, { method: 'DELETE' });

// ---------- Settings ----------
export const patchSettings = (b: { dailyLimitMin: number }) => request('/settings', { method: 'PATCH', body: b });

// ---------- Health ----------
export const fetchHealthLog = (date?: string) => request<{ log: HealthLog | null }>(`/health-log${date ? `?date=${date}` : ''}`);
export const saveHealthLog = (b: Record<string, number>) => request<{ log: HealthLog }>('/health-log', { method: 'POST', body: b });
export const saveHealthCheck = (b: Record<string, unknown>) => request<{ ok: boolean; id: string }>('/health-check', { method: 'POST', body: b });
export const fetchHealthSummary = () => request('/health-checks/summary');
export const fetchHealthLogs = () => request<{ items: HealthLog[] }>('/health-logs');

// ---------- Spend ----------
export const fetchSpend = (date: string) => request<{ date: string; entries: SpendEntry[]; expense: number; income: number; net: number }>(`/spend?date=${date}`);
export const addSpend = (b: Partial<SpendEntry>) => request<SpendEntry>('/spend', { method: 'POST', body: b });
export const updateSpend = (id: string, b: Partial<SpendEntry>) => request<SpendEntry>(`/spend/${id}`, { method: 'PATCH', body: b });
export const deleteSpend = (id: string) => request<{ ok: boolean }>(`/spend/${id}`, { method: 'DELETE' });
export const adjustSpend = (date: string, delta: number) => request<{ date: string; entries: SpendEntry[] }>('/spend/adjust', { method: 'POST', body: { date, delta } });
export const reorderSpend = (ids: string[]) => request<{ ok: boolean }>('/spend/reorder', { method: 'PATCH', body: { ids } });

// ---------- Danh tính / Workspace ----------
// Tạo/đăng nhập workspace là thao tác idempotent (cùng nickname -> cùng id), nên an toàn để thử lại
// và cần timeout dài hơn bình thường: đây thường là request ĐẦU TIÊN sau khi server Render (free tier)
// ngủ, có thể mất 30-60s để thức dậy.
export const createWorkspace = (nickname: string) =>
  request<Workspace>('/workspaces', { method: 'POST', body: { nickname }, timeout: 45000, retries: 2 });
export const authLogin = async (username: string, password: string): Promise<any> => {
  if (!username || !username.trim() || !password) throw new ApiError(400, "VALIDATION", "Vui lòng nhập đủ tên và mật khẩu");
  const r = await post<any>("/auth/login", { username: username.trim().toLowerCase(), password });
  if (r && r.token) setToken(r.token);
  return r;
};
export const renameWorkspace = (id: string, nickname: string) => request<Workspace>(`/workspaces/${id}`, { method: 'PATCH', body: { nickname } });
export const listWorkspaces = () => request<Workspace[]>('/workspaces');

// ---------- Không gian của tôi (me/*) ----------
export const meSummary = () => request<Workspace>('/me/summary');
export const meHistory = (range: string) => request<{ range: string; buckets: string[]; series: any[] }>(`/me/history?range=${range}`);
export const meOffers = () => request<{ offers: any[] }>('/me/offers');
export const meReset = () => request<{ ok: boolean }>('/me/reset', { method: 'DELETE' });

// ---------- Quản trị (admin/*) ----------
export const adminOverview = () => request<Workspace[]>('/admin/overview');
export const adminRequests = (p: { feature?: string; category?: string; q?: string; limit?: number }) => {
  const entries = Object.entries(p).filter(([, v]) => v !== undefined && v !== '') as [string, string][];
  const qs = new URLSearchParams(entries).toString();
  return request<{ total: number; items: any[] }>(`/admin/audit${qs ? `?${qs}` : ''}`);
};
export const adminHistory = (range: string) => request<{ range: string; rows: any[] }>(`/admin/history?range=${range}`);
export const adminOffers = () => request<{ rows: any[] }>('/admin/offers');
export const adminSources = () => request<{ mode: string; mongo: any; file: any }>('/admin/sources');
export const adminConnection = () => request<ConnectionProbe>('/admin/connection');
export const adminUserData = (id: string) => request<UserData>(`/admin/user/${id}/data`);

function authBearerHeader(path: string): Record<string, string> {
  const clean = path.replace(/^\/api/, "");
  const PUB = ["/health", "/auth/login", "/auth/register"];
  if (PUB.some(x => clean.startsWith(x))) return {};
  try { const t = localStorage.getItem("auth.token"); return t ? { Authorization: "Bearer " + t } : {}; } catch { return {}; }
}
