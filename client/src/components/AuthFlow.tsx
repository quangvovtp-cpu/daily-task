// @auth-flow-v2
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
export function AuthFlow() {
  const { login, register, error } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [u, setU] = useState(''); const [p, setP] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); const ok = mode === 'login' ? await login(u, p) : await register(u, p); setBusy(false); if (ok) window.location.reload(); };
  const inp: any = { width: '100%', padding: 12, marginTop: 4, border: '1px solid #263252', borderRadius: 8, fontSize: 16, boxSizing: 'border-box', background: '#121a33', color: '#e8ecf8' };
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(1200px 600px at 20% -10%, #16305e 0%, #0b1020 55%), #0b1020', padding: 20 }}>
      <div style={{ background: '#121a33', border: '1px solid #263252', padding: 32, borderRadius: 16, width: '100%', maxWidth: 400, boxShadow: '0 20px 60px rgba(0,0,0,.45)' }}>
        <h1 style={{ margin: '0 0 6px', fontSize: 24, textAlign: 'center', color: '#22d3ee' }}>{mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}</h1>
        <p style={{ margin: '0 0 22px', textAlign: 'center', color: '#93a9d1', fontSize: 13 }}>{mode === 'login' ? 'Workspaces · requests · data sources' : 'Tài khoản đầu tiên hoặc tên stevie = admin'}</p>
        <div style={{ display: 'flex', gap: 8, marginBottom: 18 }}>
          {(['login', 'register'] as const).map(m => <button key={m} onClick={() => setMode(m)} style={{ flex: 1, padding: 10, border: '1px solid #263252', borderRadius: 8, cursor: 'pointer', background: mode === m ? '#22d3ee' : '#1a2440', color: mode === m ? '#04202a' : '#e8ecf8', fontWeight: 700 }}>{m === 'login' ? 'Đăng nhập' : 'Đăng ký'}</button>)}
        </div>
        <form onSubmit={submit}>
          <label style={{ display: 'block', marginBottom: 12, color: '#93a9d1', fontSize: 13 }}>Tên đăng nhập<input style={inp} value={u} autoComplete="username" onChange={e => setU(e.target.value)} placeholder="stevie" /></label>
          <label style={{ display: 'block', marginBottom: 18, color: '#93a9d1', fontSize: 13 }}>Mật khẩu<input style={inp} type="password" value={p} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} onChange={e => setP(e.target.value)} placeholder="≥ 6 ký tự" /></label>
          {error && <div style={{ background: '#2b0707', border: '1px solid #f87171', color: '#f87171', padding: 10, borderRadius: 8, marginBottom: 14, fontSize: 13 }}>{error}</div>}
          <button type="submit" disabled={busy || !u || !p} style={{ width: '100%', padding: 14, border: 'none', borderRadius: 8, background: (!u || !p) ? '#263252' : '#22d3ee', color: (!u || !p) ? '#93a9d1' : '#04202a', fontSize: 16, fontWeight: 800, cursor: busy ? 'wait' : 'pointer' }}>{busy ? 'Đang xử lý…' : (mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản')}</button>
        </form>
      </div>
    </div>
  );
}
