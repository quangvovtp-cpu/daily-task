// @request-intake-v1
import { useCallback, useEffect, useState } from 'react';
const API_BASE = ((import.meta as any).env && (import.meta as any).env.VITE_API_BASE) || '';
const tok = () => { try { return localStorage.getItem('auth.token') || ''; } catch { return ''; } };
async function jfetch(p: string, init?: RequestInit): Promise<any> { const r = await fetch(API_BASE + p, Object.assign({}, init, { headers: Object.assign({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok() }, (init && init.headers) || {}) })); const t = await r.text(); let d: any; try { d = JSON.parse(t); } catch { throw new Error('HTTP ' + r.status); } if (!r.ok) throw new Error(d.message || 'HTTP ' + r.status); return d; }
const cell = (v: any) => v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
export function RequestIntake({ role }: { role: string }) {
  const [name, setName] = useState(''); const [contact, setContact] = useState(''); const [kind, setKind] = useState('feature'); const [msg, setMsg] = useState(''); const [ws, setWs] = useState('');
  const [wss, setWss] = useState<any[]>([]); const [mine, setMine] = useState<any[]>([]); const [all, setAll] = useState<any[]>([]); const [toast, setToast] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const loadLists = useCallback(async () => { try { const w = await jfetch('/api/intake/workspaces'); setWss(w.workspaces || []); } catch {} try { const m = await jfetch('/api/intake/mine'); setMine(m.records || []); } catch {} if (role === 'admin') { try { const a = await jfetch('/api/intake'); setAll(a.records || []); } catch {} } }, [role]);
  useEffect(() => { loadLists(); }, [loadLists]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 5000); return () => clearTimeout(t); }, [toast]);
  const submit = async (e: React.FormEvent) => { e.preventDefault(); setErr(''); if (!name.trim() || !msg.trim()) { setErr('Cần tên và nội dung'); return; } setBusy(true); try { await jfetch('/api/intake', { method: 'POST', body: JSON.stringify({ name, contact, kind, message: msg, workspaceId: ws || null }) }); setMsg(''); setToast('Đã gửi yêu cầu — admin sẽ thấy trong Data Sources'); loadLists(); } catch (e: any) { setErr(e.message); } finally { setBusy(false); } };
  const setStatus = async (id: string, status: string) => { const prev = all; setAll(a => a.map(r => r.id === id ? Object.assign({}, r, { status }) : r)); try { await jfetch('/api/intake/' + id, { method: 'PATCH', body: JSON.stringify({ status }) }); setToast('Đã cập nhật trạng thái'); } catch (e: any) { setAll(prev); setToast('Lỗi: ' + e.message); } };
  const V = { bg: '#0b1020', surf: '#121a33', surf2: '#1a2440', line: '#263252', txt: '#e8ecf8', mut: '#93a9d1', cyan: '#22d3ee', green: '#4ade80', amber: '#fbbf24', red: '#f87171', blue: '#60a5fa' };
  const inp: any = { width: '100%', padding: '9px 10px', borderRadius: 8, border: '1px solid ' + V.line, background: V.surf2, color: V.txt, fontSize: 13, boxSizing: 'border-box', outline: 'none' };
  const badge = (s: string): any => ({ padding: '2px 8px', borderRadius: 999, fontSize: 11, fontWeight: 700, background: s === 'done' ? '#06281a' : s === 'doing' ? '#2b1602' : '#16305e', color: s === 'done' ? V.green : s === 'doing' ? V.amber : V.blue, border: '1px solid ' + V.line });
  const list = role === 'admin' ? all : mine;
  return (
    <div className="dsb" style={{ background: V.bg, color: V.txt, padding: 14, minHeight: '100%', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
      <form onSubmit={submit} style={{ flex: '1 1 300px', background: V.surf, border: '1px solid ' + V.line, borderRadius: 12, padding: 14, alignSelf: 'flex-start' }}>
        <strong style={{ color: V.cyan, fontSize: 15 }}>Gửi yêu cầu</strong>
        <p style={{ color: V.mut, fontSize: 12, margin: '4px 0 12px' }}>Mọi yêu cầu được lưu thành bản ghi có field riêng, admin xem theo tên / id user.</p>
        <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: V.mut }}>Tên<input style={inp} value={name} onChange={e => setName(e.target.value)} placeholder="stevie / user1" /></label>
        <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: V.mut }}>Liên hệ<input style={inp} value={contact} onChange={e => setContact(e.target.value)} placeholder="email / telegram" /></label>
        <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: V.mut }}>Loại<select style={inp} value={kind} onChange={e => setKind(e.target.value)}>{['feature', 'bug', 'question', 'data'].map(k => <option key={k} value={k}>{k}</option>)}</select></label>
        <label style={{ display: 'block', marginBottom: 8, fontSize: 12, color: V.mut }}>Workspace<select style={inp} value={ws} onChange={e => setWs(e.target.value)}><option value="">— không gắn —</option>{wss.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
        <label style={{ display: 'block', marginBottom: 10, fontSize: 12, color: V.mut }}>Nội dung<textarea style={Object.assign({}, inp, { minHeight: 80, resize: 'vertical' })} value={msg} onChange={e => setMsg(e.target.value)} placeholder="Mô tả yêu cầu…" /></label>
        {err && <div style={{ color: V.red, fontSize: 12, marginBottom: 8 }}>{err}</div>}
        <button disabled={busy} style={{ width: '100%', padding: 12, border: 'none', borderRadius: 8, background: V.cyan, color: '#04202a', fontWeight: 800, cursor: 'pointer' }}>{busy ? 'Đang gửi…' : 'Gửi yêu cầu'}</button>
      </form>
      <div style={{ flex: '2 1 380px', minWidth: 0 }}>
        <strong style={{ color: V.cyan, fontSize: 15 }}>{role === 'admin' ? 'Tất cả yêu cầu (' + all.length + ')' : 'Yêu cầu của tôi (' + mine.length + ')'}</strong>
        <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '62vh', overflow: 'auto' }}>
          {list.map(r => (
            <div key={r.id} className="dsb-row" style={{ background: V.surf, border: '1px solid ' + V.line, borderRadius: 12, padding: 12 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginBottom: 6 }}>
                <span style={badge(r.status)}>{r.status}</span><strong>{cell(r.name)}</strong><span style={{ color: V.mut, fontSize: 12 }}>@{cell(r.username)}</span><span style={{ color: V.amber, fontSize: 12 }}>{cell(r.kind)}</span><span style={{ color: V.mut, fontSize: 11, marginLeft: 'auto' }}>{cell(r.createdAt).slice(0, 16).replace('T', ' ')}</span>
              </div>
              <div style={{ fontSize: 13, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{cell(r.message)}</div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8, fontSize: 11, color: V.mut }}>
                <span>id: {cell(r.id)}</span><span>workspace: {cell(r.workspaceId) || '—'}</span><span>contact: {cell(r.contact) || '—'}</span>
                {role === 'admin' && <select style={{ marginLeft: 'auto', padding: '3px 6px', borderRadius: 6, border: '1px solid ' + V.line, background: V.surf2, color: V.txt, fontSize: 11 }} value={r.status} onChange={e => setStatus(r.id, e.target.value)}>{['new', 'doing', 'done'].map(s => <option key={s} value={s}>{s}</option>)}</select>}
              </div>
            </div>
          ))}
          {!list.length && <div style={{ color: V.mut, fontSize: 13, padding: 14, border: '1px dashed ' + V.line, borderRadius: 12 }}>Chưa có yêu cầu nào.</div>}
        </div>
      </div>
      {toast && <div className="dsb-toast" style={{ position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 18, zIndex: 90, background: V.surf2, border: '1px solid ' + V.cyan, borderRadius: 12, padding: '10px 14px', fontSize: 13 }}>{toast}</div>}
    </div>
  );
}
