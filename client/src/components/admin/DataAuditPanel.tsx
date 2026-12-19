const API_BASE = ((import.meta as any).env && (import.meta as any).env.VITE_API_BASE) || '';
// @data-audit-panel-v1
import { useEffect, useState } from 'react';
type Row = Record<string, any>;
const tok = () => { try { return localStorage.getItem('auth.token') || ''; } catch { return ''; } };
async function api(path: string): Promise<any> {
  const r = await fetch(API_BASE + '/api' + path, { headers: { Authorization: 'Bearer ' + tok() } });
  const t = await r.text();
  try { return JSON.parse(t); } catch { throw new Error('Backend chưa chạy hoặc không trả JSON (GitHub Pages không có server).'); }
}
export function DataAuditPanel({ role }: { role: string }) {
  const [tab, setTab] = useState<'fields' | 'requests' | 'users'>('fields');
  const [rows, setRows] = useState<Row[]>([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let on = true; setBusy(true); setErr('');
    const p = tab === 'users' ? '/auth/users' : tab === 'fields' ? '/audit/fields?limit=200' : '/audit?limit=100';
    api(p).then(d => { if (on) setRows(tab === 'users' ? (d.users || []) : (d.rows || [])); })
      .catch(e => { if (on) setErr(e.message); })
      .finally(() => { if (on) setBusy(false); });
    return () => { on = false; };
  }, [tab]);
  const cols = rows.length ? Object.keys(rows[0]) : [];
  const tabs: Array<'fields' | 'requests' | 'users'> = role === 'admin' ? ['fields', 'requests', 'users'] : ['fields', 'requests'];
  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '8px 14px', borderRadius: 8, border: '1px solid #ddd', background: tab === t ? '#667eea' : '#fff', color: tab === t ? '#fff' : '#333', fontWeight: 600, cursor: 'pointer' }}>
            {t === 'fields' ? 'Từng field đã nhập' : t === 'requests' ? 'Request đã lưu' : 'Người dùng'}
          </button>
        ))}
      </div>
      {busy && <p>Đang tải…</p>}
      {err && <p style={{ color: '#c33' }}>{err}</p>}
      {!busy && !err && rows.length === 0 && <p>Chưa có dữ liệu.</p>}
      {rows.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 13 }}>
            <thead><tr>{cols.map(c => <th key={c} style={{ border: '1px solid #ddd', padding: 6, background: '#f5f5f5', textAlign: 'left' }}>{c}</th>)}</tr></thead>
            <tbody>{rows.map((r, i) => (
              <tr key={i}>{cols.map(c => (
                <td key={c} style={{ border: '1px solid #eee', padding: 6, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {typeof r[c] === 'object' ? JSON.stringify(r[c]) : String(r[c] ?? '')}
                </td>
              ))}</tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
