// @file-audit-routes-v1
const express = require('express');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const router = express.Router();
const FILE = path.join(__dirname, '../../audit.json');
const SECRET = process.env.JWT_SECRET || 'dev-secret';
const load = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return []; } };
function auth(req, res, next) {
  const a = req.headers.authorization;
  if (!a || !a.startsWith('Bearer ')) return res.status(401).json({ message: 'Chưa đăng nhập' });
  try { req.me = jwt.verify(a.slice(7), SECRET); next(); }
  catch { res.status(401).json({ message: 'Phiên hết hạn' }); }
}
router.get('/', auth, (req, res) => {
  let rows = load().reverse();
  if (req.me.role !== 'admin') rows = rows.filter(r => r.username === req.me.username);
  res.json({ count: rows.length, rows: rows.slice(0, Number(req.query.limit) || 100) });
});
router.get('/fields', auth, (req, res) => {
  let entries = load().reverse();
  if (req.me.role !== 'admin') entries = entries.filter(r => r.username === req.me.username);
  const rows = [];
  for (const e of entries.slice(0, Number(req.query.limit) || 200)) {
    for (const src of ['body', 'query']) {
      const o = e[src];
      if (!o || typeof o !== 'object') continue;
      for (const k of Object.keys(o)) rows.push({ time: e.timestamp, username: e.username || '(khách)', method: e.method, path: e.path, field: k, value: typeof o[k] === 'object' ? JSON.stringify(o[k]) : String(o[k]) });
    }
  }
  res.json({ count: rows.length, rows });
});
module.exports = router;
