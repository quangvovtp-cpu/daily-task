// @use-auth-v2
import { useState, useEffect, useCallback } from 'react';
const API_BASE = ((import.meta as any).env && (import.meta as any).env.VITE_API_BASE) || '';
const KEY = 'auth.token';
export const getToken = (): string | null => { try { return localStorage.getItem(KEY); } catch { return null; } };
export const setToken = (t: string | null) => { try { if (t) localStorage.setItem(KEY, t); else localStorage.removeItem(KEY); } catch {} };
export const clearSession = () => setToken(null);
export interface AuthUser { id: string; username: string; role: 'user' | 'admin' }
export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const refresh = useCallback(async () => {
    const t = getToken();
    if (!t) { setUser(null); setLoading(false); return; }
    try { const r = await fetch(API_BASE + '/api/auth/me', { headers: { Authorization: 'Bearer ' + t } }); if (!r.ok) { clearSession(); setUser(null); return; } setUser(await r.json()); }
    catch { setUser(null); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  const call = async (path: string, username: string, password: string) => {
    setError('');
    if (!username.trim() || !password) { setError('Vui lòng nhập đủ tên và mật khẩu'); return false; }
    try {
      const r = await fetch(API_BASE + '/api/auth/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: username.trim().toLowerCase(), password }) });
      const d = await r.json().catch(() => null);
      if (!r.ok) { setError((d && d.message) || ('HTTP ' + r.status)); return false; }
      setToken(d.token); setUser(d.user); return true;
    } catch (e: any) { setError('Không kết nối được server'); return false; }
  };
  return { user, loading, error, refresh, login: (u: string, p: string) => call('login', u, p), register: (u: string, p: string) => call('register', u, p), logout: () => { clearSession(); setUser(null); } };
}
