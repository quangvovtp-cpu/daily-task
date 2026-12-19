const jwt = require('jsonwebtoken');
const AuditLog = require('../models/AuditLog');
const SECRET = process.env.JWT_SECRET || 'dev-secret';
const SKIP = ['/api/health', '/api/audit', '/favicon.ico'];
const REDACT = new Set(['password', 'token', 'authorization']);
function redact(o) {
  if (!o || typeof o !== 'object') return o;
  const out = Array.isArray(o) ? [] : {};
  for (const k of Object.keys(o)) out[k] = REDACT.has(k.toLowerCase()) ? '[REDACTED]' : o[k];
  return out;
}
function who(req) {
  const a = req.headers.authorization;
  if (!a || !a.startsWith('Bearer ')) return null;
  try { const p = jwt.verify(a.slice(7), SECRET); return p.username || null; } catch { return null; }
}
module.exports = function (req, res, next) {
  if (SKIP.some(x => req.path.startsWith(x))) return next();
  const t0 = Date.now();
  const end = res.end;
  res.end = function (c, e) {
    AuditLog.create({
      timestamp: new Date(), method: req.method, path: req.originalUrl || req.path,
      username: who(req), workspaceId: req.headers['x-workspace-id'] || null,
      ip: req.headers['x-forwarded-for'] || req.socket.remoteAddress,
      userAgent: (req.headers['user-agent'] || '').slice(0, 200),
      status: res.statusCode, durationMs: Date.now() - t0,
      body: req.method !== 'GET' ? redact(req.body) : null,
      query: Object.keys(req.query || {}).length ? redact(req.query) : null,
    }).catch(() => {});
    end.call(res, c, e);
  };
  next();
};
