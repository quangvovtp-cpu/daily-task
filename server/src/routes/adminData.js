// @admin-data-v1
const express = require('express');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const router = express.Router();
const SECRET = process.env.JWT_SECRET || 'dev-secret';
const ROOT = path.join(__dirname, '../..');
const DB = path.join(ROOT, 'db.json');
const USERS = path.join(ROOT, 'users.json');
const AUDIT = path.join(ROOT, 'audit.json');
const readJSON = (p, f) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return f; } };
const writeJSON = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2));
function mongo() { try { const m = require('mongoose'); return m.connection && m.connection.readyState === 1 ? m.connection.db : null; } catch { return null; } }
function cleanRec(r) { if (!r || typeof r !== 'object') return r; const o = Array.isArray(r) ? [] : {}; for (const k of Object.keys(r)) { if (/port/i.test(k)) continue; let v = r[k]; if (typeof v === 'string' && (k === 'ip' || /^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(v))) v = v.split(':')[0]; o[k] = v; } return o; }
function matchUser(r, u) { if (!r) return false; if (String(r.id || r._id || '') === u) return true; return ['username', 'user', 'assignee', 'owner', 'createdBy', 'userId', 'name'].some(k => String(r[k] || '').toLowerCase() === u.toLowerCase()); }
function fieldsOf(recs) { const s = new Set(); for (const r of (recs || []).slice(0, 200)) if (r && typeof r === 'object') Object.keys(r).forEach(k => { if (!/port/i.test(k)) s.add(k); }); return [...s].slice(0, 40); }
function fileCollections() {
  const map = {};
  const add = (name, get, set) => { map[name] = { get, set, source: 'file' }; };
  const db = readJSON(DB, {});
  if (Array.isArray(db)) add('db', () => readJSON(DB, []), v => writeJSON(DB, v));
  else for (const k of Object.keys(db)) {
    const v = db[k];
    if (Array.isArray(v)) add(k, () => readJSON(DB, {})[k] || [], arr => { const o = readJSON(DB, {}); o[k] = arr; writeJSON(DB, o); });
    else if (v && typeof v === 'object') for (const k2 of Object.keys(v)) if (Array.isArray(v[k2])) add(k + '.' + k2, () => (readJSON(DB, {})[k] || {})[k2] || [], arr => { const o = readJSON(DB, {}); o[k] = o[k] || {}; o[k][k2] = arr; writeJSON(DB, o); });
  }
  add('requests', () => readJSON(path.join(ROOT, 'requests.json'), []), v => writeJSON(path.join(ROOT, 'requests.json'), v));
  add('workspaces', () => readJSON(path.join(ROOT, 'workspaces.json'), []), v => writeJSON(path.join(ROOT, 'workspaces.json'), v));
  add('users', () => readJSON(USERS, []), v => writeJSON(USERS, v));
  add('audit', () => readJSON(AUDIT, []), v => writeJSON(AUDIT, v));
  return map;
}
async function listCols() {
  const db = mongo();
  if (db) {
    const cs = await db.listCollections().toArray(); const out = [];
    for (const c of cs) { const n = c.name; const count = await db.collection(n).countDocuments(); const sample = await db.collection(n).find().limit(20).toArray(); out.push({ name: n, count, fields: fieldsOf(sample), source: 'mongo' }); }
    return out;
  }
  const map = fileCollections();
  return Object.keys(map).map(n => { const r = map[n].get(); return { name: n, count: r.length, fields: fieldsOf(r), source: 'file' }; });
}
async function getRecs(name, limit) {
  const db = mongo(); if (db) return (await db.collection(name).find().limit(limit).toArray()).map(cleanRec);
  const map = fileCollections(); if (!map[name]) return null; return map[name].get().slice(0, limit).map(cleanRec);
}
async function mutate(name, fn) {
  const db = mongo();
  if (db) { const col = db.collection(name); const cur = await col.find().toArray(); const next = fn(cur); await col.deleteMany({}); if (next.length) await col.insertMany(next); return next; }
  const map = fileCollections(); if (!map[name]) return null; const next = fn(map[name].get()); map[name].set(next); return next;
}
const rid = r => String(r.id || r._id || '');
function admin(req, res, next) {
  const a = req.headers.authorization;
  if (!a || !a.startsWith('Bearer ')) return res.status(401).json({ message: 'Chưa đăng nhập' });
  try { const p = jwt.verify(a.slice(7), SECRET); if (p.role !== 'admin') return res.status(403).json({ message: 'Chỉ admin xem được Data Sources' }); req.me = p; next(); }
  catch { res.status(401).json({ message: 'Phiên hết hạn, đăng nhập lại' }); }
}
router.use(admin);
router.get('/collections', async (_req, res) => { try { res.json({ collections: await listCols() }); } catch (e) { res.status(500).json({ message: e.message }); } });
router.get('/collections/:name', async (req, res) => {
  try { let recs = await getRecs(req.params.name, Math.min(Number(req.query.limit) || 200, 1000)); if (recs === null) return res.status(404).json({ message: 'Không có collection ' + req.params.name }); if (req.query.user) recs = recs.filter(r => matchUser(r, String(req.query.user))); res.json({ name: req.params.name, count: recs.length, fields: fieldsOf(recs), records: recs, source: mongo() ? 'mongo' : 'file' }); }
  catch (e) { res.status(500).json({ message: e.message }); }
});
router.post('/collections/:name', async (req, res) => {
  try { const rec = Object.assign({}, req.body); if (!rec.id && !rec._id) rec.id = 'r' + Date.now() + Math.random().toString(36).slice(2, 6); rec.createdAt = rec.createdAt || new Date().toISOString(); const next = await mutate(req.params.name, a => a.concat([rec])); if (next === null) return res.status(404).json({ message: 'Không có collection' }); res.status(201).json({ record: rec }); }
  catch (e) { res.status(500).json({ message: e.message }); }
});
router.patch('/collections/:name/:id', async (req, res) => {
  try { let found = null; const next = await mutate(req.params.name, a => a.map(r => { if (rid(r) === req.params.id) { found = Object.assign({}, r, req.body); return found; } return r; })); if (next === null) return res.status(404).json({ message: 'Không có collection' }); if (!found) return res.status(404).json({ message: 'Không có bản ghi' }); res.json({ record: found }); }
  catch (e) { res.status(500).json({ message: e.message }); }
});
router.delete('/collections/:name/:id', async (req, res) => {
  try { let removed = null; const next = await mutate(req.params.name, a => a.filter(r => { if (rid(r) === req.params.id) { removed = r; return false; } return true; })); if (next === null) return res.status(404).json({ message: 'Không có collection' }); res.json({ record: removed }); }
  catch (e) { res.status(500).json({ message: e.message }); }
});
router.post('/collections/:name/bulk-delete', async (req, res) => {
  try { const ids = new Set((req.body.ids || []).map(String)); const removed = []; const next = await mutate(req.params.name, a => a.filter(r => { if (ids.has(rid(r))) { removed.push(r); return false; } return true; })); if (next === null) return res.status(404).json({ message: 'Không có collection' }); res.json({ records: removed }); }
  catch (e) { res.status(500).json({ message: e.message }); }
});
router.post('/collections/:name/restore', async (req, res) => {
  try { const recs = req.body.records || []; const next = await mutate(req.params.name, a => a.concat(recs)); if (next === null) return res.status(404).json({ message: 'Không có collection' }); res.json({ restored: recs.length }); }
  catch (e) { res.status(500).json({ message: e.message }); }
});
router.post('/seed', async (_req, res) => {
  try {
    const cols = await listCols(); const total = cols.reduce((s, c) => s + c.count, 0);
    if (total > 0) return res.json({ seeded: 0, message: 'Đã có dữ liệu thật, không seed đè' });
    const now = new Date().toISOString();
    const demo = {
      workspaces: [
        { id: 'ws-demo-1', name: 'Portfolio Lab', slug: 'portfolio-lab', owner: 'stevie', members: ['stevie', 'user1'], createdAt: now, _demo: true },
        { id: 'ws-demo-2', name: 'Daily Task Prod', slug: 'daily-task-prod', owner: 'stevie', members: ['stevie'], createdAt: now, _demo: true }
      ],
      tasks: [
        { id: 't-demo-1', title: 'Hoàn thiện auth bcrypt', status: 'done', priority: 'high', assignee: 'stevie', workspaceId: 'ws-demo-2', dueDate: '2026-12-21', createdAt: now, _demo: true },
        { id: 't-demo-2', title: 'Bảng Data Sources admin', status: 'doing', priority: 'high', assignee: 'stevie', workspaceId: 'ws-demo-2', dueDate: '2026-12-22', createdAt: now, _demo: true },
        { id: 't-demo-3', title: 'Audit log mọi request', status: 'done', priority: 'mid', assignee: 'user1', workspaceId: 'ws-demo-1', dueDate: '2026-12-19', createdAt: now, _demo: true },
        { id: 't-demo-4', title: 'Deploy Render backend', status: 'doing', priority: 'high', assignee: 'stevie', workspaceId: 'ws-demo-2', dueDate: '2026-12-20', createdAt: now, _demo: true },
        { id: 't-demo-5', title: 'UI dock dữ liệu mobile', status: 'todo', priority: 'mid', assignee: 'user1', workspaceId: 'ws-demo-1', dueDate: '2026-12-24', createdAt: now, _demo: true },
        { id: 't-demo-6', title: 'Sync local sang Mongo', status: 'todo', priority: 'low', assignee: 'stevie', workspaceId: 'ws-demo-2', dueDate: '2026-12-28', createdAt: now, _demo: true }
      ],
      spends: [
        { id: 's-demo-1', label: 'Render starter', amount: 7, currency: 'USD', category: 'hosting', date: '2026-12-01', workspaceId: 'ws-demo-2', _demo: true },
        { id: 's-demo-2', label: 'Domain portfolio', amount: 12, currency: 'USD', category: 'domain', date: '2026-12-03', workspaceId: 'ws-demo-1', _demo: true },
        { id: 's-demo-3', label: 'Mongo Atlas M0', amount: 0, currency: 'USD', category: 'database', date: '2026-12-01', workspaceId: 'ws-demo-2', _demo: true },
        { id: 's-demo-4', label: 'Figma pro', amount: 15, currency: 'USD', category: 'design', date: '2026-12-05', workspaceId: 'ws-demo-1', _demo: true },
        { id: 's-demo-5', label: 'Vercel pro trial', amount: 20, currency: 'USD', category: 'hosting', date: '2026-12-08', workspaceId: 'ws-demo-1', _demo: true }
      ],
      users: [
        { id: 'u-demo-1', username: 'stevie', role: 'admin', createdAt: now, _demo: true },
        { id: 'u-demo-2', username: 'user1', role: 'user', createdAt: now, _demo: true }
      ],
      audit: [
        { timestamp: now, method: 'POST', path: '/api/auth/login', username: 'stevie', status: 200, durationMs: 42, body: { username: 'stevie', password: '[REDACTED]' }, _demo: true },
        { timestamp: now, method: 'GET', path: '/api/admin/collections', username: 'stevie', status: 200, durationMs: 8, body: null, _demo: true },
        { timestamp: now, method: 'POST', path: '/api/spends', username: 'user1', status: 201, durationMs: 15, body: { label: 'Coffee', amount: 3 }, _demo: true }
      ]
    };
    const now2 = new Date().toISOString();
    const extra = { requests: [ { id: 'q-demo-1', createdAt: now2, username: 'user1', name: 'User One', contact: 'user1@mail.com', kind: 'feature', message: 'Thêm bộ lọc theo tuần cho spends', workspaceId: 'ws-demo-1', status: 'new', source: 'intake', _demo: true }, { id: 'q-demo-2', createdAt: now2, username: 'stevie', name: 'Stevie', contact: 'stevie@mail.com', kind: 'bug', message: 'Dock dữ liệu tràn màn hình mobile', workspaceId: 'ws-demo-2', status: 'doing', source: 'intake', _demo: true }, { id: 'q-demo-3', createdAt: now2, username: 'user1', name: 'User One', contact: '', kind: 'question', message: 'Sync local sang Mongo chạy lúc nào?', workspaceId: null, status: 'done', source: 'intake', _demo: true } ], workspaces: [ { id: 'ws-demo-1', name: 'Portfolio Lab', slug: 'portfolio-lab', owner: 'stevie', members: ['stevie', 'user1'], order: 0, createdAt: now2, _demo: true }, { id: 'ws-demo-2', name: 'Daily Task Prod', slug: 'daily-task-prod', owner: 'stevie', members: ['stevie'], order: 1, createdAt: now2, _demo: true } ] };
    for (const k of Object.keys(extra)) { await mutate(k, a => a.length ? a : extra[k]); }
    let seeded = 0;
    for (const key of Object.keys(demo)) { const next = await mutate(key, a => a.length ? a : demo[key]); if (next && next.length === demo[key].length) seeded += demo[key].length; }
    res.json({ seeded });
  } catch (e) { res.status(500).json({ message: e.message }); }
});
router.delete('/demo', async (_req, res) => {
  try { const cols = await listCols(); let removed = 0; for (const c of cols) { const next = await mutate(c.name, a => a.filter(r => !(r && r._demo))); if (next) removed += 1; } res.json({ cleaned: removed }); }
  catch (e) { res.status(500).json({ message: e.message }); }
});
module.exports = router;
