// @workspaces-manager-v1
import { useCallback, useEffect, useMemo, useState } from 'react';
const API_BASE = ((import.meta as any).env && (import.meta as any).env.VITE_API_BASE) || '';
const tok = () => { try { return localStorage.getItem('auth.token') || ''; } catch { return ''; } };
async function api(p: string, init?: RequestInit): Promise<any> { const r = await fetch(API_BASE + '/api/admin' + p, Object.assign({}, init, { headers: Object.assign({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok() }, (init && init.headers) || {}) })); const t = await r.text(); let d: any; try { d = JSON.parse(t); } catch { throw new Error('HTTP ' + r.status); } if (!r.ok) throw new Error(d.message || 'HTTP ' + r.status); return d; }
const rid = (r: any) => String(r.id || r._id || '');
const cell = (v: any) => v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
export function WorkspacesManager() {
  const [rows, setRows] = useState<any[]>([]); const [q, setQ] = useState(''); const [sort, setSort] = useState('order'); const [sel, setSel] = useState<Set<string>>(new Set());
  const [drawer, setDrawer] = useState<any | null>(null); const [modal, setModal] = useState<any | null>(null); const [toast, setToast] = useState<{ msg: string; undo?: () => void } | null>(null); const [err, setErr] = useState(''); const [drag, setDrag] = useState('');
  const load = useCallback(async () => { try { const d = await api('/collections/workspaces?limit=500'); setRows(d.records || []); setErr(''); } catch (e: any) { setErr(e.message); } }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 6000); return () => clearTimeout(t); }, [toast]);
  const shown = useMemo(() => { let r = rows.slice(); if (q.trim()) { const s = q.toLowerCase(); r = r.filter(x => ['name', 'slug', 'owner', 'members'].some(k => cell(x[k]).toLowerCase().includes(s))); } r.sort((a, b) => { const x = a[sort], y = b[sort]; const nx = Number(x), ny = Number(y); return (!isNaN(nx) && !isNaN(ny) ? nx - ny : cell(x).localeCompare(cell(y))); }); return r; }, [rows, q, sort]);
  const saveRec = async (rec: any, isNew: boolean) => { const prev = rows; setModal(null); if (isNew) setRows(r => [rec].concat(r)); else setRows(r => r.map(x => rid(x) === rid(rec) ? rec : x)); try { if (isNew) await api('/collections/workspaces', { method: 'POST', body: JSON.stringify(rec) }); else await api('/collections/workspaces/' + rid(rec), { method: 'PATCH', body: JSON.stringify(rec) }); setToast({ msg: isNew ? 'Đã tạo workspace' : 'Đã lưu workspace' }); } catch (e: any) { setRows(prev); setToast({ msg: 'Lỗi: ' + e.message }); } };
  const del = async (ids: string[]) => { const removed = rows.filter(r => ids.includes(rid(r))); const prev = rows; setRows(r => r.filter(x => !ids.includes(rid(x)))); setSel(new Set()); setDrawer(null); try { await api('/collections/workspaces/bulk-delete', { method: 'POST', body: JSON.stringify({ ids }) }); setToast({ msg: 'Đã xóa ' + ids.length + ' workspace', undo: async () => { await api('/collections/workspaces/restore', { method: 'POST', body: JSON.stringify({ records: removed }) }); setRows(prev); } }); } catch (e: any) { setRows(prev); setToast({ msg: 'Lỗi: ' + e.message }); } };
  const drop = async (target: string) => { if (!drag || drag === target) return; const list = shown.slice(); const from = list.findIndex(r => rid(r) === drag); const to = list.findIndex(r => rid(r) === target); if (from < 0 || to < 0) return; const [m] = list.splice(from, 1); list.splice(to, 0, m); const next = list.map((r, i) => Object.assign({}, r, { order: i })); setRows(next); setDrag(''); try { for (const r of next) await api('/collections/workspaces/' + rid(r), { method: 'PATCH', body: JSON.stringify({ order: r.order }) }); setToast({ msg: 'Đã sắp xếp lại thứ tự' }); } catch (e: any) { setToast({ msg: 'Lỗi sắp xếp: ' + e.message }); load(); } };
  const V = { bg: '#0b1020', surf: '#121a33', surf2: '#1a2440', line: '#263252', txt: '#e8ecf8', mut: '#93a9d1', cyan: '#22d3ee', green: '#4ade80', red: '#f87171', amber: '#fbbf24' };
  const btn = (bg: string, fg: string): any => ({ padding: '7px 12px', borderRadius: 8, border: '1px solid ' + V.line, background: bg, color: fg, fontWeight: 600, fontSize: 12, cursor: 'pointer' });
  const inp: any => ({ padding: '7px 10px', borderRadius: 8, border: '1px solid ' + V.line, background: V.surf2, color: V.txt, fontSize: 13, outline: 'none' });
  const pad = '8px 10px';
  return (
    <div className="dsb" style={{ background: V.bg, color: V.txt, padding: 14, minHeight: '100%' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
        <strong style={{ color: V.cyan, fontSize: 15 }}>Workspaces</strong>
        <input style={Object.assign({}, inp, { flex: '1 1 150px' })} placeholder="Tìm name / slug / owner / members…" value={q} onChange={e => setQ(e.target.value)} />
        <select style={inp} value={sort} onChange={e => setSort(e.target.value)}>{['order', 'name', 'owner', 'createdAt'].map(f => <option key={f} value={f}>sort: {f}</option>)}</select>
        <button style={btn(V.cyan, '#04202a')} onClick={load}>⟳</button>
        <button style={btn(V.green, '#06281a')} onClick={() => setModal({ name: '', slug: '', owner: '', members: '', order: rows.length })}>+ Workspace</button>
        {sel.size > 0 && <><button style={btn(V.red, '#2b0707')} onClick={() => del([...sel])}>Xóa {sel.size}</button><button style={btn(V.surf2, V.txt)} onClick={() => setSel(new Set())}>Bỏ chọn</button></>}
      </div>
      {err && <div style={{ padding: 10, border: '1px solid ' + V.red, color: V.red, borderRadius: 10, marginBottom: 10, fontSize: 13 }}>{err}</div>}
      <div style={{ overflow: 'auto', maxHeight: '58vh', border: '1px solid ' + V.line, borderRadius: 12, background: V.surf }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 700, fontSize: 12.5 }}>
          <thead><tr>{['', 'order', 'name', 'slug', 'owner', 'members', 'createdAt', ''].map((h, i) => <th key={i} style={{ position: 'sticky', top: 0, background: V.surf2, padding: pad, borderBottom: '1px solid ' + V.line, textAlign: 'left', color: V.cyan, zIndex: 2 }}>{h}</th>)}</tr></thead>
          <tbody>
            {shown.map(r => (
              <tr key={rid(r)} className="dsb-row" draggable onDragStart={() => setDrag(rid(r))} onDragOver={e => e.preventDefault()} onDrop={() => drop(rid(r))} onClick={() => setDrawer(r)} style={{ cursor: 'grab' }}>
                <td style={{ padding: pad, borderBottom: '1px solid ' + V.line }} onClick={e => e.stopPropagation()}><input type="checkbox" checked={sel.has(rid(r))} onChange={e => { const n = new Set(sel); e.target.checked ? n.add(rid(r)) : n.delete(rid(r)); setSel(n); }} /></td>
                <td style={{ padding: pad, borderBottom: '1px solid ' + V.line, color: V.amber }}>{cell(r.order)}</td>
                <td style={{ padding: pad, borderBottom: '1px solid ' + V.line, fontWeight: 700 }}>{cell(r.name)}</td>
                <td style={{ padding: pad, borderBottom: '1px solid ' + V.line, color: V.mut }}>{cell(r.slug)}</td>
                <td style={{ padding: pad, borderBottom: '1px solid ' + V.line }}>{cell(r.owner)}</td>
                <td style={{ padding: pad, borderBottom: '1px solid ' + V.line, color: V.mut }}>{cell(r.members)}</td>
                <td style={{ padding: pad, borderBottom: '1px solid ' + V.line, color: V.mut }}>{cell(r.createdAt).slice(0, 10)}</td>
                <td style={{ padding: pad, borderBottom: '1px solid ' + V.line, whiteSpace: 'nowrap' }} onClick={e => e.stopPropagation()}><button style={btn(V.surf2, V.cyan)} onClick={() => setModal(Object.assign({}, r, { members: cell(r.members) }))}>Sửa</button> <button style={btn(V.surf2, V.red)} onClick={() => del([rid(r)])}>Xóa</button></td>
              </tr>
            ))}
            {!shown.length && <tr><td colSpan={8} style={{ padding: 18, color: V.mut }}>Chưa có workspace. Bấm “+ Workspace” hoặc nạp dữ liệu mẫu ở tab Data.</td></tr>}
          </tbody>
        </table>
      </div>
      <div style={{ marginTop: 8, fontSize: 12, color: V.mut }}>Kéo thả dòng để đổi thứ tự (order) · {shown.length}/{rows.length} workspace</div>
      {drawer && <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,20,.6)', zIndex: 80 }} onClick={() => setDrawer(null)}><div className="dsb-drawer" onClick={e => e.stopPropagation()} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 'min(440px,100%)', background: V.surf, borderLeft: '1px solid ' + V.line, padding: 16, overflow: 'auto' }}><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><strong style={{ color: V.cyan }}>{cell(drawer.name)}</strong><button style={btn(V.surf2, V.txt)} onClick={() => setDrawer(null)}>Đóng</button></div>{Object.keys(drawer).filter(k => !/port/i.test(k)).map(k => <div key={k} style={{ marginBottom: 8 }}><div style={{ fontSize: 11, color: V.mut, fontWeight: 700 }}>{k}</div><pre style={{ margin: 0, padding: 8, background: V.surf2, borderRadius: 8, fontSize: 12, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{cell(drawer[k]) || '—'}</pre></div>)}</div></div>}
      {modal && <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,20,.6)', zIndex: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setModal(null)}><div onClick={e => e.stopPropagation()} style={{ width: 'min(440px,100%)', background: V.surf, border: '1px solid ' + V.line, borderRadius: 14, padding: 16 }}>{['name', 'slug', 'owner', 'members', 'order'].map(k => <label key={k} style={{ display: 'block', marginBottom: 8 }}><span style={{ fontSize: 11, color: V.mut, fontWeight: 700 }}>{k}{k === 'members' ? ' (phẩy ngăn cách)' : ''}</span><input style={Object.assign({}, inp, { width: '100%', boxSizing: 'border-box' })} value={cell(modal[k])} onChange={e => setModal((m: any) => Object.assign({}, m, { [k]: e.target.value }))} /></label>)}<div style={{ display: 'flex', gap: 8 }}><button style={btn(V.green, '#06281a')} onClick={() => { const rec = Object.assign({}, modal); rec.members = String(rec.members || '').split(',').map((s: string) => s.trim()).filter(Boolean); rec.order = Number(rec.order) || 0; if (rid(rec)) saveRec(rec, false); else { rec.id = 'ws' + Date.now(); rec.createdAt = new Date().toISOString(); saveRec(rec, true); } }}>Lưu</button><button style={btn(V.surf2, V.txt)} onClick={() => setModal(null)}>Hủy</button></div></div></div>}
      {toast && <div className="dsb-toast" style={{ position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 18, zIndex: 90, display: 'flex', gap: 10, alignItems: 'center', background: V.surf2, border: '1px solid ' + V.cyan, borderRadius: 12, padding: '10px 14px', fontSize: 13 }}>{toast.msg}{toast.undo && <button style={btn(V.cyan, '#04202a')} onClick={() => { const u = toast.undo; setToast(null); u && u(); }}>Hoàn tác</button>}</div>}
    </div>
  );
}
