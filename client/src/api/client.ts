const BASE = import.meta.env.VITE_API_URL || ""; // "" → same-origin → qua Vite proxy

async function request(path: string, opts: RequestInit = {},
  { timeout = 8000, retries = 1 }: { timeout?: number; retries?: number } = {}) {
  let lastErr: any;
  for (let i = 0; i <= retries; i++) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), timeout);
    try {
      const r = await fetch(BASE + path, { ...opts, signal: ctrl.signal });
      clearTimeout(t);
      const data = await r.json().catch(() => ({}));
      if (!r.ok) {
        const e: any = new Error(data.error || r.statusText);
        e.status = r.status; e.data = data; throw e;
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

export const ping = () => request("/api/ping", {}, { timeout: 4000, retries: 0 });
export const health = () => request("/api/health");
export const debug = () => request("/api/debug");
export const fetchTasks = () => request("/api/tasks");
export const createTask = (b: any) =>
  request("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
export const patchTask = (id: string, b: any) =>
  request(`/api/tasks/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
export const patchSettings = (b: any) =>
  request("/api/settings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
export const fetchHealthLog = (date?: string) => request(`/api/health-log${date ? `?date=${date}` : ""}`);
export const saveHealthLog = (b: any) =>
  request("/api/health-log", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
