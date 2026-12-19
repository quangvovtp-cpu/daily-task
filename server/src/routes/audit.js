const express = require('express');
const jwt = require('jsonwebtoken');
const AuditLog = require('../models/AuditLog');
const router = express.Router();
const SECRET = process.env.JWT_SECRET || 'dev-secret';
function auth(req, res, next) {
  const a = req.headers.authorization;
  if (!a || !a.startsWith('Bearer ')) return res.status(401).json({ message: 'Chưa đăng nhập' });
  try { req.me = jwt.verify(a.slice(7), SECRET); next(); }
  catch { res.status(401).json({ message: 'Phiên hết hạn' }); }
}
router.get('/', auth, async (req, res) => {
  const q = {};
  if (req.me.role !== 'admin') q.username = req.me.username;
  else if (req.query.username) q.username = req.query.username;
  const rows = await AuditLog.find(q).sort({ timestamp: -1 }).limit(Math.min(Number(req.query.limit) || 100, 1000));
  res.json({ count: rows.length, rows });
});
router.get('/fields', auth, async (req, res) => {
  const q = {};
  if (req.me.role !== 'admin') q.username = req.me.username;
  const entries = await AuditLog.find(q).sort({ timestamp: -1 }).limit(Math.min(Number(req.query.limit) || 200, 1000));
  const rows = [];
  for (const e of entries) {
    for (const src of ['body', 'query']) {
      const obj = e[src];
      if (!obj || typeof obj !== 'object') continue;
      for (const k of Object.keys(obj)) {
        rows.push({ time: e.timestamp, username: e.username || '(khách)', method: e.method, path: e.path, field: k, value: typeof obj[k] === 'object' ? JSON.stringify(obj[k]) : String(obj[k]) });
      }
    }
  }
  res.json({ count: rows.length, rows });
});
module.exports = router;
