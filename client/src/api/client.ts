import { normalizeTask, normalizeData } from '../lib/normalize';
import type { Task, Spend, HealthLog, Workspace, Result } from '../types';

const BASE_URL = 'https://daily-task-4lej.onrender.com/api';

interface RequestOptions {
  method?: string;
  body?: any;
  timeout?: number;
  retries?: number;
  retryDelay?: number;
}

async function request(path: string, options: RequestOptions = {}) {
  const {
    method = 'GET',
    body,
    timeout = 30000,  // Tăng timeout lên 30s cho cold-start
    retries = 5,      // Tăng retry lên 5 lần
    retryDelay = 2000, // 2s giữa mỗi retry
  } = options;

  const url = `${BASE_URL}${path}`;
  const config: RequestInit = {
    method,
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(timeout),
  };

  if (body) {
    config.body = JSON.stringify(body);
  }

  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return await response.json();
    } catch (error: any) {
      lastError = error;
      
      // Nếu là lỗi timeout hoặc network error, retry
      if (error.name === 'TimeoutError' || error.name === 'AbortError' || error.message.includes('fetch')) {
        console.warn(`Request ${path} failed (attempt ${attempt + 1}/${retries + 1}):`, error.message);
        
        if (attempt < retries) {
          // Exponential backoff: 2s, 4s, 8s, 16s, 32s
          const delay = retryDelay * Math.pow(2, attempt);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
      } else {
        // Lỗi khác (4xx, 5xx) không retry
        throw error;
      }
    }
  }
  
  throw lastError || new Error('Request failed after retries');
}

// Heartbeat để giữ server tỉnh (gọi mỗi 5 phút)
let heartbeatInterval: number | null = null;

export function startHeartbeat() {
  if (heartbeatInterval) return;
  
  const ping = async () => {
    try {
      await request('/ping', { timeout: 5000, retries: 0 });
    } catch {
      // Silent fail cho heartbeat
    }
  };
  
  ping(); // Ping ngay
  heartbeatInterval = window.setInterval(ping, 5 * 60 * 1000); // Mỗi 5 phút
}

export function stopHeartbeat() {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
}

// API functions
export const fetchTasks = async (): Promise<Task[]> => {
  const data = await request('/tasks');
  return normalizeData(data);
};

export const createTask = async (task: Partial<Task>): Promise<Task> => {
  const data = await request('/tasks', { method: 'POST', body: task });
  return normalizeTask(data);
};

export const updateTask = async (id: string, updates: Partial<Task>): Promise<Task> => {
  const data = await request(`/tasks/${id}`, { method: 'PATCH', body: updates });
  return normalizeTask(data);
};

export const deleteTask = async (id: string): Promise<void> => {
  await request(`/tasks/${id}`, { method: 'DELETE' });
};

export const fetchSpends = async (): Promise<Spend[]> => {
  const data = await request('/spends');
  return data.map((s: any) => ({
    id: s._id || s.id,
    workspaceId: s.workspaceId,
    amount: s.amount,
    category: s.category,
    description: s.description,
    date: s.date,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  }));
};

export const createSpend = async (spend: Partial<Spend>): Promise<Spend> => {
  const data = await request('/spends', { method: 'POST', body: spend });
  return {
    id: data._id || data.id,
    workspaceId: data.workspaceId,
    amount: data.amount,
    category: data.category,
    description: data.description,
    date: data.date,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
};

export const updateSpend = async (id: string, updates: Partial<Spend>): Promise<Spend> => {
  const data = await request(`/spends/${id}`, { method: 'PATCH', body: updates });
  return {
    id: data._id || data.id,
    workspaceId: data.workspaceId,
    amount: data.amount,
    category: data.category,
    description: data.description,
    date: data.date,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
};

export const deleteSpend = async (id: string): Promise<void> => {
  await request(`/spends/${id}`, { method: 'DELETE' });
};

export const fetchHealthLogs = async (): Promise<HealthLog[]> => {
  const data = await request('/health-logs');
  return data.map((h: any) => ({
    id: h._id || h.id,
    workspaceId: h.workspaceId,
    date: h.date,
    sleepHours: h.sleepHours,
    sleepQuality: h.sleepQuality,
    exercise: h.exercise,
    water: h.water,
    calories: h.calories,
    mood: h.mood,
    stress: h.stress,
    notes: h.notes,
    createdAt: h.createdAt,
    updatedAt: h.updatedAt,
  }));
};

export const createHealthLog = async (log: Partial<HealthLog>): Promise<HealthLog> => {
  const data = await request('/health-logs', { method: 'POST', body: log });
  return {
    id: data._id || data.id,
    workspaceId: data.workspaceId,
    date: data.date,
    sleepHours: data.sleepHours,
    sleepQuality: data.sleepQuality,
    exercise: data.exercise,
    water: data.water,
    calories: data.calories,
    mood: data.mood,
    stress: data.stress,
    notes: data.notes,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
};

export const updateHealthLog = async (id: string, updates: Partial<HealthLog>): Promise<HealthLog> => {
  const data = await request(`/health-logs/${id}`, { method: 'PATCH', body: updates });
  return {
    id: data._id || data.id,
    workspaceId: data.workspaceId,
    date: data.date,
    sleepHours: data.sleepHours,
    sleepQuality: data.sleepQuality,
    exercise: data.exercise,
    water: data.water,
    calories: data.calories,
    mood: data.mood,
    stress: data.stress,
    notes: data.notes,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
};

export const deleteHealthLog = async (id: string): Promise<void> => {
  await request(`/health-logs/${id}`, { method: 'DELETE' });
};

export const fetchWorkspaces = async (): Promise<Workspace[]> => {
  const data = await request('/workspaces');
  return data;
};

export const fetchWorkspaceOverview = async (id: string): Promise<{
  tasks: Task[];
  spends: Spend[];
  healthLogs: HealthLog[];
  results: Result[];
}> => {
  const data = await request(`/admin/workspace/${id}/overview`);
  return {
    tasks: normalizeData(data.tasks),
    spends: data.spends,
    healthLogs: data.healthLogs,
    results: data.results,
  };
};

export const fetchOffers = async (workspaceId: string): Promise<any[]> => {
  const data = await request(`/offers?workspaceId=${workspaceId}`);
  return data;
};

export const fetchConnectionStatus = async (): Promise<{
  status: 'ok' | 'error';
  db: string;
  sources: any[];
  lastSeen: string;
  uptime: number;
}> => {
  const data = await request('/status', { timeout: 5000, retries: 0 });
  return data;
};
