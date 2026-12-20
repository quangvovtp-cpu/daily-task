// @data-sources-browser-v1
import { useCallback, useEffect, useMemo, useState } from 'react';
const API_BASE = ((import.meta as any).env && (import.meta as any).env.VITE_API_BASE) || '';
const tok = () => { try { return localStorage.getItem('auth.token') || ''; } catch { return ''; } };
async function api(p: string, init?: RequestInit): Promise<any> {
  const r = await fetch(API_BASE + '/api/admin' + p, Object.assign({}, init, { headers: Object.assign({ 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok() }, (init && init.headers) || {}) }));
  const t = await r.text();
  let d: any; try { d = JSON.parse(t); } catch { throw new Error('Backend không trả JSON (HTTP ' + r.status + ')'); }
  if (!r.ok) throw new Error(d.message || ('HTTP ' + r.status));
  return d;
}
const rid = (r: any) => String(r.id || r._id || '');
const cell = (v: any): string => v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
type Col = { name: string; count: number; fields: string[]; source: string };
type View = { id: string; name: string; col: string; q: string; sort: string; dir: number; ff: string; fv: string };
export function DataSourcesBrowser() {
  const [cols, setCols] = useState<Col[]>([]);
  const [active, setActive] = useState('');
  const [records, setRecords] = useState<any[]>([]);
  const [fields, setFields] = useState<string[]>([]);
  const [source, setSource] = useState('file');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('');
  const [dir, setDir] = useState(1);
  const [ff, setFf] = useState('');
  const [fv, setFv] = useState('');
  const [limit, setLimit] = useState(200);
  const [density, setDensity] = useState<'cozy' | 'compact'>('cozy');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [drawer, setDrawer] = useState<any | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [creating, setCreating] = useState(false);
  const [views, setViews] = useState<View[]>(() => { try { return JSON.parse(localStorage.getItem('ds.views.v1') || '[]'); } catch { return []; } });
  const [viewName, setViewName] = useState('');
  const [toast, setToast] = useState<{ msg: string; undo?: () => void } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [updatedAt, setUpdatedAt] = useState('');
  const loadCols = useCallback(async () => { const d = await api('/collections'); setCols(d.collections || []); return d.collections || []; }, []);
  const loadRecs = useCallback(async (name: string, lim: number) => {
    setBusy(true); setErr('');
    try { const d = await api('/collections/' + encodeURIComponent(name) + '?limit=' + lim); setRecords(d.records || []); setFields(d.fields || []); setSource(d.source || 'file'); setUpdatedAt(new Date().toLocaleTimeString()); setSel(new Set()); }
    catch (e: any) { setErr(e.message); }
    finally { setBusy(false); }
  }, []);
  useEffect(() => { (async () => { try { const cs = await loadCols(); const first = cs[0] && cs[0].name; if (first) { setActive(first); await loadRecs(first, limit); } } catch (e: any) { setErr(e.message); } })(); }, []);
  useEffect(() => { if (active) loadRecs(active, limit); }, [active, limit]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 6000); return () => clearTimeout(t); }, [toast]);
  const shown = useMemo(() => {
    let rows = records.slice();
    if (q.trim()) { const s = q.trim().toLowerCase(); rows = rows.filter(r => fields.some(f => cell(r[f]).toLowerCase().includes(s))); }
    if (ff && fv.trim()) { const s = fv.trim().toLowerCase(); rows = rows.filter(r => cell(r[ff]).toLowerCase().includes(s)); }
    if (sort) rows.sort((a, b) => { const x = a[sort], y = b[sort]; const nx = Number(x), ny = Number(y); const c = (!isNaN(nx) && !isNaN(ny) && x !== '' && y !== '') ? nx - ny : cell(x).localeCompare(cell(y)); return c * dir; });
    return rows;
  }, [records, q, ff, fv, sort, dir, fields]);
  const hasDemo = records.some(r => r && r._demo);
  const totalAll = cols.reduce((s, c) => s + c.count, 0);
  const openDrawer = (r: any) => { setDrawer(r); setEditing(false); setDraft({}); };
  const startEdit = (r: any) => { const d: Record<string, string> = {}; fields.forEach(f => { d[f] = cell(r[f]); }); setDraft(d); setEditing(true); };
  const parseVal = (s: string): any => { if (s === 'true') return true; if (s === 'false') return false; if (s !== '' && !isNaN(Number(s))) return Number(s); try { if (s.startsWith('{') || s.startsWith('[')) return JSON.parse(s); } catch {} return s; };
  const saveEdit = async () => {
    if (!drawer) return; const body: any = {}; Object.keys(draft).forEach(k => { body[k] = parseVal(draft[k]); });
    const prev = records; setRecords(rs => rs.map(r => rid(r) === rid(drawer) ? Object.assign({}, r, body) : r)); setDrawer(Object.assign({}, drawer, body)); setEditing(false);
    try { await api('/collections/' + active + '/' + rid(drawer), { method: 'PATCH', body: JSON.stringify(body) }); setToast({ msg: 'Đã lưu bản ghi' }); loadCols(); }
    catch (e: any) { setRecords(prev); setToast({ msg: 'Lỗi lưu: ' + e.message }); }
  };
  const createRec = async () => {
    const body: any = {}; Object.keys(draft).forEach(k => { if (draft[k] !== '') body[k] = parseVal(draft[k]); });
    setCreating(false);
    try { const d = await api('/collections/' + active, { method: 'POST', body: JSON.stringify(body) }); setRecords(rs => [d.record].concat(rs)); setToast({ msg: 'Đã tạo bản ghi' }); loadCols(); }
    catch (e: any) { setToast({ msg: 'Lỗi tạo: ' + e.message }); }
  };
  const deleteOne = async (r: any) => {
    const prev = records; setRecords(rs => rs.filter(x => rid(x) !== rid(r))); if (drawer && rid(drawer) === rid(r)) setDrawer(null);
    try { await api('/collections/' + active + '/' + rid(r), { method: 'DELETE' }); setToast({ msg: 'Đã xóa 1 bản ghi', undo: async () => { await api('/collections/' + active + '/restore', { method: 'POST', body: JSON.stringify({ records: [r] }) }); setRecords(prev); loadCols(); } }); loadCols(); }
    catch (e: any) { setRecords(prev); setToast({ msg: 'Lỗi xóa: ' + e.message }); }
  };
  const bulkDelete = async () => {
    const ids = [...sel]; const removed = records.filter(r => sel.has(rid(r))); const prev = records;
    setRecords(rs => rs.filter(r => !sel.has(rid(r)))); setSel(new Set());
    try { await api('/collections/' + active + '/bulk-delete', { method: 'POST', body: JSON.stringify({ ids }) }); setToast({ msg: 'Đã xóa ' + ids.length + ' bản ghi', undo: async () => { await api('/collections/' + active + '/restore', { method: 'POST', body: JSON.stringify({ records: removed }) }); setRecords(prev); loadCols(); } }); loadCols(); }
    catch (e: any) { setRecords(prev); setToast({ msg: 'Lỗi xóa: ' + e.message }); }
  };
  const seed = async () => { try { const d = await api('/seed', { method: 'POST' }); setToast({ msg: d.seeded ? 'Đã nạp ' + d.seeded + ' bản ghi mẫu' : (d.message || 'Đã có dữ liệu thật') }); const cs = await loadCols(); if (active) await loadRecs(active, limit); else if (cs[0]) { setActive(cs[0].name); } } catch (e: any) { setToast({ msg: e.message }); } };
  const cleanDemo = async () => { try { await api('/demo', { method: 'DELETE' }); setToast({ msg: 'Đã xóa dữ liệu mẫu' }); await loadCols(); await loadRecs(active, limit); } catch (e: any) { setToast({ msg: e.message }); } };
  const saveView = () => { if (!viewName.trim()) return; const v: View = { id: 'v' + Date.now(), name: viewName.trim(), col: active, q, sort, dir, ff, fv }; const next = views.concat([v]); setViews(next); localStorage.setItem('ds.views.v1', JSON.stringify(next)); setViewName(''); setToast({ msg: 'Đã lưu view "' + v.name + '"' }); };
  const applyView = (id: string) => { const v = views.find(x => x.id === id); if (!v) return; setActive(v.col); setQ(v.q); setSort(v.sort); setDir(v.dir); setFf(v.ff); setFv(v.fv); };
  const delView = (id: string) => { const next = views.filter(x => x.id !== id); setViews(next); localStorage.setItem('ds.views.v1', JSON.stringify(next)); };
  const download = (kind: 'json' | 'csv') => {
    let blob: Blob; let name = active + '.' + kind;
    if (kind === 'json') blob = new Blob([JSON.stringify(shown, null, 2)], { type: 'application/json' });
    else { const esc = (s: string) => '"' + s.replace(/"/g, '""') + '"'; const head = fields.map(esc).join(','); const body = shown.map(r => fields.map(f => esc(cell(r[f]))).join(',')).join('\n'); blob = new Blob([head + '\n' + body], { type: 'text/csv' }); }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href);
  };
  const pad = density === 'compact' ? '4px 8px' : '9px 10px';
  const V = theme === 'dark'
    ? { bg: '#0b1020', surf: '#121a33', surf2: '#1a2440', line: '#263252', txt: '#e8ecf8', mut: '#93a9d1', cyan: '#22d3ee', amber: '#fbbf24', red: '#f87171', green: '#4ade80', blue: '#60a5fa', mag: '#f472b6' }
    : { bg: '#f2f5fb', surf: '#ffffff', surf2: '#e9eef7', line: '#c9d4e6', txt: '#132039', mut: '#5a6b8c', cyan: '#0891b2', amber: '#b45309', red: '#dc2626', green: '#16a34a', blue: '#2563eb', mag: '#db2777' };
  const btn = (bg: string, fg: string): any => ({ padding: '7px 12px', borderRadius: 8, border: '1px solid ' + V.line, background: bg, color: fg, fontWeight: 600, fontSize: 12, cursor: 'pointer' });
  const inp: any = { padding: '7px 10px', borderRadius: 8, border: '1px solid ' + V.line, background: V.surf2, color: V.txt, fontSize: 13, outline: 'none' };
  return (
    <div className="dsb" data-theme={theme} style={{ background: V.bg, color: V.txt, minHeight: '100%', fontFamily: 'ui-sans-serif, system-ui, sans-serif', ['--dsb-line' as any]: V.line, ['--dsb-surf2' as any]: V.surf2, ['--dsb-cyan' as any]: V.cyan, ['--dsb-thumb' as any]: V.cyan }}>
      <style>{`
        .dsb ::-webkit-scrollbar{width:10px;height:10px}
        .dsb ::-webkit-scrollbar-track{background:var(--dsb-surf2);border-radius:8px}
        .dsb ::-webkit-scrollbar-thumb{background:var(--dsb-thumb);border-radius:8px;border:2px solid var(--dsb-surf2)}
        .dsb ::-webkit-scrollbar-thumb:hover{background:var(--dsb-cyan)}
        .dsb *{scrollbar-width:thin;scrollbar-color:var(--dsb-thumb) var(--dsb-surf2)}
        @keyframes dsb-in{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
        @keyframes dsb-slide{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}
        @keyframes dsb-toast{from{transform:translateY(16px);opacity:0}to{transform:none;opacity:1}}
        .dsb-row{animation:dsb-in .28s ease both}
        .dsb-row:hover{background:var(--dsb-surf2)}
        .dsb-drawer{animation:dsb-slide .22s ease both}
        .dsb-toast{animation:dsb-toast .2s ease both}
      `}</style>
      <div style={{ display: 'flex', gap: 14, padding: 14, flexWrap: 'wrap' }}>
        <aside style={{ width: 210, flex: '0 0 auto', background: V.surf, border: '1px solid ' + V.line, borderRadius: 12, padding: 10, alignSelf: 'flex-start' }}>
          <div style={{ fontSize: 11, letterSpacing: 1, color: V.mut, fontWeight: 700, marginBottom: 8 }}>DATA SOURCES</div>
          {cols.map(c => (
            <button key={c.name} onClick={() => setActive(c.name)} style={{ display: 'flex', justifyContent: 'space-between', width: '100%', padding: '8px 10px', marginBottom: 4, borderRadius: 8, border: '1px solid ' + (active === c.name ? V.cyan : 'transparent'), background: active === c.name ? V.surf2 : 'transparent', color: V.txt, cursor: 'pointer', fontSize: 13, fontWeight: active === c.name ? 700 : 500 }}>
              <span>{c.name}</span>
              <span style={{ color: c.count ? V.green : V.mut, fontVariantNumeric: 'tabular-nums' }}>{c.count}</span>
            </button>
          ))}
          {!cols.length && <div style={{ color: V.mut, fontSize: 12 }}>Đang tải…</div>}
          <div style={{ marginTop: 10, fontSize: 11, color: V.mut }}>Nguồn: <b style={{ color: source === 'mongo' ? V.green : V.amber }}>{source === 'mongo' ? 'MongoDB' : 'db.json / users.json / audit.json'}</b></div>
          <div style={{ fontSize: 11, color: V.mut }}>Tổng {totalAll} bản ghi · {updatedAt || '—'}</div>
        </aside>
        <main style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', background: V.surf, border: '1px solid ' + V.line, borderRadius: 12, padding: 10, position: 'sticky', top: 0, zIndex: 5 }}>
            <input style={Object.assign({}, inp, { flex: '1 1 160px' })} placeholder="Tìm trong mọi field…" value={q} onChange={e => setQ(e.target.value)} />
            <select style={inp} value={ff} onChange={e => setFf(e.target.value)}>
              <option value="">Lọc theo field…</option>
              {fields.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
            <input style={Object.assign({}, inp, { width: 110 })} placeholder="giá trị" value={fv} onChange={e => setFv(e.target.value)} />
            <select style={inp} value={sort} onChange={e => setSort(e.target.value)}>
              <option value="">Sắp xếp…</option>
              {fields.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
            <button style={btn(V.surf2, V.txt)} onClick={() => setDir(d => -d)}>{dir === 1 ? '↑ tăng' : '↓ giảm'}</button>
            <select style={inp} value={limit} onChange={e => setLimit(Number(e.target.value))}>
              {[50, 100, 200, 500].map(n => <option key={n} value={n}>{n} dòng</option>)}
            </select>
            <button style={btn(V.surf2, V.txt)} onClick={() => setDensity(d => d === 'cozy' ? 'compact' : 'cozy')}>{density === 'cozy' ? 'Dày' : 'Thoáng'}</button>
            <button style={btn(V.surf2, V.txt)} onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀️' : '🌙'}</button>
            <button style={btn(V.cyan, '#04202a')} onClick={() => loadRecs(active, limit)}>⟳ Tải lại</button>
            <button style={btn(V.surf2, V.txt)} onClick={() => download('json')}>JSON</button>
            <button style={btn(V.surf2, V.txt)} onClick={() => download('csv')}>CSV</button>
            <button style={btn(V.green, '#06281a')} onClick={() => { setCreating(true); setDraft({}); }}>+ Bản ghi</button>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
            <select style={inp} value="" onChange={e => applyView(e.target.value)}>
              <option value="">Saved views…</option>
              {views.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
            <input style={Object.assign({}, inp, { width: 130 })} placeholder="tên view" value={viewName} onChange={e => setViewName(e.target.value)} />
            <button style={btn(V.surf2, V.txt)} onClick={saveView}>Lưu view</button>
            {views.map(v => <button key={v.id} style={btn(V.surf2, V.mut)} onClick={() => delView(v.id)}>✕ {v.name}</button>)}
            {totalAll === 0 && <button style={btn(V.amber, '#2b1602')} onClick={seed}>Nạp dữ liệu mẫu</button>}
            {hasDemo && <button style={btn(V.red, '#2b0707')} onClick={cleanDemo}>Xóa dữ liệu mẫu</button>}
            {sel.size > 0 && <>
              <span style={{ fontSize: 12, color: V.mut }}>Đã chọn {sel.size}</span>
              <button style={btn(V.red, '#2b0707')} onClick={bulkDelete}>Xóa mục chọn</button>
              <button style={btn(V.surf2, V.txt)} onClick={() => setSel(new Set())}>Bỏ chọn</button>
            </>}
          </div>
          {err && <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: V.surf, border: '1px solid ' + V.red, color: V.red, fontSize: 13 }}>{err}</div>}
          {busy && <div style={{ marginTop: 10, color: V.mut, fontSize: 13 }}>Đang tải dữ liệu…</div>}
          {!busy && !err && shown.length === 0 && <div style={{ marginTop: 14, padding: 18, borderRadius: 12, background: V.surf, border: '1px dashed ' + V.line, color: V.mut, fontSize: 13 }}>Collection <b style={{ color: V.txt }}>{active || '—'}</b> chưa có bản ghi nào khớp bộ lọc. Bấm “Nạp dữ liệu mẫu” hoặc “+ Bản ghi” để bắt đầu.</div>}
          {shown.length > 0 && (
            <div style={{ marginTop: 10, overflow: 'auto', maxHeight: '62vh', border: '1px solid ' + V.line, borderRadius: 12, background: V.surf }}>
              <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 760, fontSize: 12.5 }}>
                <thead>
                  <tr>
                    <th style={{ position: 'sticky', top: 0, background: V.surf2, padding: pad, borderBottom: '1px solid ' + V.line, zIndex: 2 }}>
                      <input type="checkbox" checked={sel.size === shown.length && shown.length > 0} onChange={e => setSel(e.target.checked ? new Set(shown.map(rid)) : new Set())} />
                    </th>
                    {fields.map(f => (
                      <th key={f} onClick={() => { if (sort === f) setDir(d => -d); else { setSort(f); setDir(1); } }} style={{ position: 'sticky', top: 0, background: V.surf2, padding: pad, borderBottom: '1px solid ' + V.line, textAlign: 'left', cursor: 'pointer', color: V.cyan, whiteSpace: 'nowrap', zIndex: 2 }}>
                        {f}{sort === f ? (dir === 1 ? ' ↑' : ' ↓') : ''}
                      </th>
                    ))}
                    <th style={{ position: 'sticky', top: 0, background: V.surf2, padding: pad, borderBottom: '1px solid ' + V.line, zIndex: 2 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r, i) => (
                    <tr key={rid(r) || i} className="dsb-row" style={{ animationDelay: Math.min(i * 12, 240) + 'ms', cursor: 'pointer' }} onClick={() => openDrawer(r)}>
                      <td style={{ padding: pad, borderBottom: '1px solid ' + V.line }} onClick={e => e.stopPropagation()}>
                        <input type="checkbox" checked={sel.has(rid(r))} onChange={e => { const n = new Set(sel); if (e.target.checked) n.add(rid(r)); else n.delete(rid(r)); setSel(n); }} />
                      </td>
                      {fields.map(f => (
                        <td key={f} style={{ padding: pad, borderBottom: '1px solid ' + V.line, maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: typeof r[f] === 'boolean' ? (r[f] ? V.green : V.red) : typeof r[f] === 'number' ? V.amber : V.txt, fontVariantNumeric: 'tabular-nums' }}>
                          {f === 'passwordHash' ? '••••••••' : cell(r[f])}
                        </td>
                      ))}
                      <td style={{ padding: pad, borderBottom: '1px solid ' + V.line, whiteSpace: 'nowrap' }} onClick={e => e.stopPropagation()}>
                        <button style={btn(V.surf2, V.blue)} onClick={() => { openDrawer(r); startEdit(r); }}>Sửa</button>{' '}
                        <button style={btn(V.surf2, V.red)} onClick={() => deleteOne(r)}>Xóa</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div style={{ marginTop: 8, fontSize: 12, color: V.mut }}>Hiển thị {shown.length}/{records.length} bản ghi · {fields.length} field · nguồn {source}</div>
        </main>
      </div>
      {drawer && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,20,.55)', zIndex: 60 }} onClick={() => setDrawer(null)}>
          <div className="dsb-drawer" onClick={e => e.stopPropagation()} style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 'min(480px,100%)', background: V.surf, borderLeft: '1px solid ' + V.line, padding: 16, overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <strong style={{ color: V.cyan }}>{active} · {rid(drawer) || '(không id)'}</strong>
              <button style={btn(V.surf2, V.txt)} onClick={() => setDrawer(null)}>Đóng</button>
            </div>
            {!editing ? <>
              {fields.map(f => (
                <div key={f} style={{ marginBottom: 10 }}>
                  <div style={{ fontSize: 11, color: V.mut, fontWeight: 700, letterSpacing: .5 }}>{f}</div>
                  <pre style={{ margin: '2px 0 0', padding: 8, background: V.surf2, borderRadius: 8, fontSize: 12, whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: V.txt }}>{f === 'passwordHash' ? '•••••••• (hash, không hiển thị)' : (typeof drawer[f] === 'object' ? JSON.stringify(drawer[f], null, 2) : cell(drawer[f]) || '—')}</pre>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                <button style={btn(V.cyan, '#04202a')} onClick={() => startEdit(drawer)}>Sửa bản ghi</button>
                <button style={btn(V.red, '#2b0707')} onClick={() => deleteOne(drawer)}>Xóa</button>
              </div>
            </> : <>
              {fields.map(f => (
                <label key={f} style={{ display: 'block', marginBottom: 8 }}>
                  <span style={{ fontSize: 11, color: V.mut, fontWeight: 700 }}>{f}</span>
                  <textarea style={Object.assign({}, inp, { width: '100%', minHeight: 34, resize: 'vertical', boxSizing: 'border-box' })} value={draft[f] || ''} onChange={e => setDraft(d => Object.assign({}, d, { [f]: e.target.value }))} />
                </label>
              ))}
              <div style={{ display: 'flex', gap: 8 }}>
                <button style={btn(V.green, '#06281a')} onClick={saveEdit}>Lưu</button>
                <button style={btn(V.surf2, V.txt)} onClick={() => setEditing(false)}>Hủy</button>
              </div>
            </>}
          </div>
        </div>
      )}
      {creating && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(4,8,20,.55)', zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }} onClick={() => setCreating(false)}>
          <div className="dsb-drawer" onClick={e => e.stopPropagation()} style={{ width: 'min(480px,100%)', maxHeight: '80vh', overflow: 'auto', background: V.surf, border: '1px solid ' + V.line, borderRadius: 14, padding: 16 }}>
            <strong style={{ color: V.cyan }}>Bản ghi mới · {active}</strong>
            {fields.map(f => (
              <label key={f} style={{ display: 'block', marginTop: 8 }}>
                <span style={{ fontSize: 11, color: V.mut, fontWeight: 700 }}>{f}</span>
                <input style={Object.assign({}, inp, { width: '100%', boxSizing: 'border-box' })} value={draft[f] || ''} onChange={e => setDraft(d => Object.assign({}, d, { [f]: e.target.value }))} />
              </label>
            ))}
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button style={btn(V.green, '#06281a')} onClick={createRec}>Tạo</button>
              <button style={btn(V.surf2, V.txt)} onClick={() => setCreating(false)}>Hủy</button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className="dsb-toast" style={{ position: 'fixed', left: '50%', transform: 'translateX(-50%)', bottom: 18, zIndex: 70, display: 'flex', gap: 10, alignItems: 'center', background: V.surf2, border: '1px solid ' + V.cyan, color: V.txt, borderRadius: 12, padding: '10px 14px', fontSize: 13, boxShadow: '0 8px 30px rgba(0,0,0,.35)' }}>
          <span>{toast.msg}</span>
          {toast.undo && <button style={btn(V.cyan, '#04202a')} onClick={() => { const u = toast.undo; setToast(null); u && u(); }}>Hoàn tác</button>}
        </div>
      )}
    </div>
  );
}
