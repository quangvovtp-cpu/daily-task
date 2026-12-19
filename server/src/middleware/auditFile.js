// @file-audit-v1
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const FILE = path.join(__dirname, '../../audit.json');
const SECRET = process.env.JWT_SECRET || 'dev-secret';
const SKIP = ['/api/health', '/api/audit', '/favicon.ico'];
const REDACT = new Set(['password', 'token', 'authorization']);
const load = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return []; } };
const redact = (o) => {
  if (!o || typeof o !== 'object') return o;
  const out = Array.isArray(o) ? [] : {};
  for (const k of Object.keys(o)) out[k] = REDACT.has(k.toLowerCase()) ? '[REDACTED]' : o[k];
  return out;
};
const who = (req) => {
  const a = req.headers.authorization;
  if (!a || !a.startsWith('Bearer ')) return null;
  try { return jwt.verify(a.slice(7), SECRET).username || null; } catch { return null; }
};
module.exports = function (req, res, next) {
  if (SKIP.some(x => req.path.startsWith(x))) return next();
  const t0 = Date.now();
  const end = res.end;
  res.end = function (c, e) {
    try {
      const rows = load();
      rows.push({ timestamp: new Date().toISOString(), method: req.method, path: req.originalUrl || req.path, username: who(req), status: res.statusCode, durationMs: Date.now() - t0, body: req.method !== 'GET' ? redact(req.body) : null, query: Object.keys(req.query || {}).length ? redact(req.query) : null });
      fs.writeFileSync(FILE, JSON.stringify(rows.slice(-5000)));
    } catch {}
    end.call(res, c, e);
  };
  next();
};
