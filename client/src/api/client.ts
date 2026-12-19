// src/api/client.ts — namespace exports, khớp import * as api
const BASE = (
  (import.meta as any)?.env?.VITE_API_BASE ??
  process.env.NEXT_PUBLIC_API_BASE ??
  '/api'
).replace(/\/$/, '');
const TIMEOUT = 12_000;
const IDEMPOTENT = new Set(['GET', 'HEAD', 'OPTIONS']);

let activeWorkspaceId: string | null = null;
export const setActiveWorkspace = (id: string | null) => { activeWorkspaceId = id; };
export const getActiveWorkspaceId = (): string | null => activeWorkspaceId;

function wsHeaders(path: string): Record<string, string> {
  const PUBLIC = ['/api/health', '/api/auth/login', '/api/auth/refresh', '/api/auth/logout'];
  if (PUBLIC.includes(path) || !activeWorkspaceId) return {};
  return { 'X-Workspace-Id': activeWorkspaceId };
}

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) {
    super(message); this.name = 'ApiError'; Object.setPrototypeOf(this, ApiError.prototype);
  }
}

async function request<T>(path: string, init: RequestInit = {}, attempt = 0): Promise<T> {
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const method = (init.method ?? 'GET').toUpperCase();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...((init.headers as Record<string, string>) ?? {}),
    ...wsHeaders(path),
    ...(() => { const t = localStorage.getItem("auth.token"); return t ? { Authorization: "Bearer " + t } : {}; })(),
  };
  if (init.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  let res: Response;
  try {
    res = await fetch(url, { ...init, method, headers, signal: ctrl.signal, credentials: 'include' });
  } catch (e) {
    clearTimeout(timer);
    if (IDEMPOTENT.has(method) && attempt < 2) {
      await new Promise(r => setTimeout(r, 2 ** attempt * 250));
      return request<T>(path, init, attempt + 1);
    }
    throw new ApiError(0, 'NETWORK', 'Không kết nối được server', e);
  } finally { clearTimeout(timer); }
  const text = await res.text();
  let data: unknown;
  try { data = text ? JSON.parse(text) : undefined; }
  catch { throw new ApiError(res.status, 'PARSE', 'Server trả dữ liệu không hợp lệ'); }
  if (!res.ok) {
    const code = res.status === 401 ? 'UNAUTHORIZED' : res.status === 403 ? 'FORBIDDEN'
      : res.status === 404 ? 'NOT_FOUND' : res.status === 422 ? 'VALIDATION' : 'SERVER';
    throw new ApiError(res.status, code, (data as any)?.message ?? `HTTP ${res.status}`, data);
  }
  return data as T;
}

const get = <T>(p: string) => request<T>(p, { method: 'GET' });
const post = <T>(p: string, b?: unknown) => request<T>(p, { method: 'POST', body: b != null ? JSON.stringify(b) : undefined });
const patch = <T>(p: string, b?: unknown) => request<T>(p, { method: 'PATCH', body: b != null ? JSON.stringify(b) : undefined });
const del = <T>(p: string) => request<T>(p, { method: 'DELETE' });

const arr = <T>(v: unknown): T[] => Array.isArray(v) ? v as T[] : [];

// health / ping
export const ping = (force = false): Promise<any> => get<any>('/health' + (force ? '?force=1' : ''));
export const fetchHealthLogs = (): Promise<any[]> => get<any[]>('/health/logs');
export const fetchHealthLog = (): Promise<{ log: any }> => get<any>('/health/log').then(r => ({ log: r?.log ?? r }));
export const saveHealthLog = (payload: Record<string, any>): Promise<any> => post<any>('/health/log', payload);
export const saveHealthCheck = (payload: Record<string, any>): Promise<any> => post<any>('/health/check', payload);
export const fetchHealthSummary = (): Promise<any> => get<any>('/health/summary');

// tasks
export const fetchTasks = (): Promise<any[]> => get<any[]>('/tasks');
export const patchTask = (id: string, p: Record<string, any>): Promise<any> => patch<any>(`/tasks/${id}`, p);
export const createTask = (input: Record<string, any>): Promise<any> => post<any>('/tasks', input);
export const deleteTask = (id: string): Promise<void> => del<void>(`/tasks/${id}`);

// spends
export const fetchSpends = (): Promise<any[]> => get<any[]>('/spends');
export const fetchSpend = (date: string): Promise<{ entries: any[] }> => get<any>(`/spends?date=${encodeURIComponent(date)}`).then(r => ({ entries: arr(r?.entries ?? r) }));
export const adjustSpend = (date: string, delta: number): Promise<{ entries: any[] }> => post<any>('/spends/adjust', { date, delta }).then(r => ({ entries: arr(r?.entries ?? r) }));
export const addSpend = (input: Record<string, any>): Promise<any> => post<any>('/spends', input);
export const reorderSpend = (ids: string[]): Promise<void> => post<void>('/spends/reorder', { ids });

// workspaces
export const listWorkspaces = (): Promise<any[]> => get<any[]>('/workspaces');
export const createWorkspace = (name: string): Promise<any> => post<any>('/workspaces', { name });
export const renameWorkspace = (id: string, name: string): Promise<any> => patch<any>(`/workspaces/${id}`, { name });
export const deleteWorkspace = (id: string): Promise<void> => del<void>(`/workspaces/${id}`);

// auth
export const authLogin = (nick: string, password: string): Promise<any> => post<any>('/auth/login', { nick, password });
export const authLogout = (): Promise<void> => post<void>('/auth/logout');
export const authMe = (): Promise<any> => get<any>('/auth/me');

// me
export const meSummary = (): Promise<any> => get<any>('/me/summary');
export const meHistory = (range: string): Promise<any> => get<any>(`/me/history?range=${encodeURIComponent(range)}`);
export const meOffers = (): Promise<{ offers: any[] }> => get<any>('/me/offers').then(r => ({ offers: arr(r?.offers ?? r) }));

// admin
export const adminOverview = (): Promise<any[]> => get<any[]>('/admin/overview');
export const adminRequests = (f: Record<string, any>): Promise<{ items: any[] }> => post<any>('/admin/requests', f).then(r => ({ items: arr(r?.items ?? r) }));
export const adminHistory = (range: string): Promise<{ rows: any[] }> => get<any>(`/admin/history?range=${encodeURIComponent(range)}`).then(r => ({ rows: arr(r?.rows ?? r) }));
export const adminOffers = (): Promise<{ rows: any[] }> => get<any>('/admin/offers').then(r => ({ rows: arr(r?.rows ?? r) }));
export const adminSources = (): Promise<any> => get<any>('/admin/sources');

// settings / misc
export const patchSettings = (p: Record<string, any>): Promise<void> => patch<void>('/settings', p);
export const fetchSettings = (): Promise<any> => get<any>('/settings');
export const fetchCategories = (): Promise<any[]> => get<any[]>('/categories');
export const fetchResults = (): Promise<any[]> => get<any[]>('/results');

export function normalizeData(input: unknown): any {
  const r = (input && typeof input === 'object') ? input as Record<string, unknown> : {};
  return {
    tasks: arr(r.tasks), spends: arr(r.spends ?? r.entries),
    healthLogs: arr(r.healthLogs ?? r.logs), results: arr(r.results),
    categories: arr(r.categories), workspaces: arr(r.workspaces),
    settings: (r.settings && typeof r.settings === 'object') ? r.settings : {},
    meta: { fetchedAt: new Date().toISOString(), partial: false, warnings: [] },
  };
}

// ============================================================
// JWT TOKEN STORAGE
// ============================================================
const TOKEN_KEY = 'auth.token';
export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string | null) => {
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
};
export const clearSession = () => localStorage.removeItem(TOKEN_KEY);
// Connection status + heartbeat (dùng bởi ConnectionBanner, System)
export interface ConnectionStatus {
  ok: boolean;
  latency: number;
  workspace: string | null;
  serverTime?: string;
  lastCheck: string;
}

export const fetchConnectionStatus = async (): Promise<ConnectionStatus> => {
  const t0 = Date.now();
  try {
    const r = await get<any>('/health');
    return {
      ok: r?.status === 'ok' || r?.ok === true || !!r,
      latency: Date.now() - t0,
      workspace: r?.workspace ?? null,
      serverTime: r?.time ?? r?.serverTime,
      lastCheck: new Date().toISOString(),
    };
  } catch (e) {
    return {
      ok: false,
      latency: Date.now() - t0,
      workspace: null,
      lastCheck: new Date().toISOString(),
    };
  }
};

/** Poll connection status định kỳ. Trả về stop() để dừng. */
export function startHeartbeat(
  onTick: (s: ConnectionStatus) => void,
  intervalMs = 15000
): { stop: () => void; immediate: () => Promise<void> } {
  let timer: ReturnType<typeof setInterval> | null = null;
  let stopped = false;

  const tick = async () => {
    if (stopped) return;
    try {
      const s = await fetchConnectionStatus();
      onTick(s);
    } catch { /* fetchConnectionStatus đã trả ok:false */ }
  };

  timer = setInterval(tick, intervalMs);
  tick();   // lần đầu ngay lập tức

  return {
    stop: () => {
      stopped = true;
      if (timer) { clearInterval(timer); timer = null; }
    },
    immediate: tick,
  };
}

// CRUD Spend (fix lỗi updateSpend, deleteSpend)
export const updateSpend = (id: string, payload: Record<string, any>): Promise<any> =>
  patch<any>(`/spends/${id}`, payload);

export const deleteSpend = (id: string): Promise<void> =>
  del<void>(`/spends/${id}`);

// ============================================================
// CONNECTION STATUS + HEARTBEAT (cho ConnectionBanner, System)
// ============================================================
export interface ConnectionStatus {
  ok: boolean;
  latency: number;
  workspace: string | null;
  serverTime?: string;
  lastCheck: string;
}

