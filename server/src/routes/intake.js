// @intake-v1
const express = require('express');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const router = express.Router();
const ROOT = path.join(__dirname, '../..');
const REQ = path.join(ROOT, 'requests.json');
const WS = path.join(ROOT, 'workspaces.json');
const SECRET = process.env.JWT_SECRET || 'dev-secret';
const load = (p, f) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return f; } };
const save = (p, v) => fs.writeFileSync(p, JSON.stringify(v, null, 2));
const who = (req) => { const a = req.headers.authorization; if (!a || !a.startsWith('Bearer ')) return null; try { return jwt.verify(a.slice(7), SECRET); } catch { return null; } };
router.get('/workspaces', (_req, res) => res.json({ workspaces: load(WS, []).map(w => ({ id: w.id, name: w.name })) }));
router.post('/', (req, res) => {
  const b = req.body || {};
  const name = String(b.name || '').trim();
  const message = String(b.message || '').trim();
  if (!name || !message) return res.status(400).json({ message: 'Cần tên và nội dung yêu cầu' });
  const me = who(req);
  const rec = { id: 'q' + Date.now() + Math.random().toString(36).slice(2, 6), createdAt: new Date().toISOString(), username: me ? me.username : name, name, contact: String(b.contact || '').trim(), kind: String(b.kind || 'general'), message, workspaceId: b.workspaceId || null, status: 'new', source: 'intake' };
  const rows = load(REQ, []); rows.push(rec); save(REQ, rows);
  res.status(201).json({ record: rec });
});
router.get('/mine', (req, res) => {
  const me = who(req); if (!me) return res.status(401).json({ message: 'Chưa đăng nhập' });
  res.json({ records: load(REQ, []).filter(r => r.username === me.username).reverse() });
});
router.get('/', (req, res) => {
  const me = who(req); if (!me || me.role !== 'admin') return res.status(403).json({ message: 'Chỉ admin' });
  res.json({ records: load(REQ, []).reverse() });
});
router.patch('/:id', (req, res) => {
  const me = who(req); if (!me || me.role !== 'admin') return res.status(403).json({ message: 'Chỉ admin' });
  let found = null;
  const rows = load(REQ, []).map(r => { if (r.id === req.params.id) { found = Object.assign({}, r, req.body); return found; } return r; });
  if (!found) return res.status(404).json({ message: 'Không có yêu cầu' });
  save(REQ, rows); res.json({ record: found });
});
module.exports = router;
