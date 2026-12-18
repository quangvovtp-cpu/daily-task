const express = require("express");
const crypto = require("crypto");
const ring = [];
let ReqModel = null;
const featureOf = p => p.startsWith("/api/tasks") ? "tasks" : p.startsWith("/api/health") ? "health" : p.startsWith("/api/spend") ? "spend" : p.startsWith("/api/settings") ? "settings" : p.startsWith("/api/workspaces") ? "identity" : (p.startsWith("/api/metrics") || p.startsWith("/api/admin")) ? "admin" : "other";
const categoryOf = m => m === "GET" ? "read" : m === "POST" ? "create" : (m === "PATCH" || m === "PUT") ? "update" : m === "DELETE" ? "delete" : "other";
const norm = r => ({ ...r, feature: r.feature || featureOf(r.path || ""), category: r.category || categoryOf(r.method || "GET") });
function attach(mongoose) {
  if (!mongoose) return;
  try { ReqModel = mongoose.model("ApiRequest", new mongoose.Schema({ id: String, ts: String, method: String, path: String, ws: String, feature: String, category: String, ip: String, ua: String, origin: String, status: Number, ms: Number }, { collection: "requests" })); }
  catch (e) { ReqModel = mongoose.models.ApiRequest || null; }
}
const middleware = (req, res, next) => {
  const t0 = Date.now();
  res.on("finish", () => {
    const path = req.originalUrl.split("?")[0];
    const rec = { id: crypto.randomUUID(), ts: new Date().toISOString(), method: req.method, path, ws: req.ws || "owner", feature: featureOf(path), category: categoryOf(req.method),
      ip: String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim(),
      ua: String(req.headers["user-agent"] || "").slice(0, 120), origin: String(req.headers.origin || req.headers.referer || "").slice(0, 120),
      status: res.statusCode, ms: Date.now() - t0 };
    ring.push(rec); if (ring.length > 500) ring.shift();
    if (ReqModel) ReqModel.create(rec).catch(() => {});
  });
  next();
};
const router = express.Router();
router.get("/requests", async (req, res) => {
  const limit = +req.query.limit || 3000;
  let recs = ring.slice();
  if (ReqModel) { try { const db = await ReqModel.find({}).sort({ ts: -1 }).limit(limit); if (db.length) recs = db; } catch (e) {} }
  recs = recs.map(norm).sort((a, b) => a.ts.localeCompare(b.ts));
  const now = new Date(); const todayStr = now.toISOString().slice(0, 10);
  const days = {}; for (let i = 6; i >= 0; i--) days[new Date(now - i * 86400000).toISOString().slice(0, 10)] = 0;
  const byPath = {}; const visitors = new Set(); let today = 0;
  for (const r of recs) { const d = r.ts.slice(0, 10); if (days[d] !== undefined) days[d]++; if (d === todayStr) today++; byPath[r.path] = (byPath[r.path] || 0) + 1; visitors.add(r.ip + "|" + r.ua); }
  const top = Object.entries(byPath).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([path, count]) => ({ path, count }));
  res.json({ total: recs.length, today, uniqueVisitors: visitors.size, daily: Object.entries(days).map(([date, count]) => ({ date, count })), top, recent: recs.slice(-20).reverse() });
});
router.get("/admin/requests", async (req, res) => {
  const { feature, category, q, limit = 200 } = req.query;
  let recs = ring.slice();
  if (ReqModel) { try { const db = await ReqModel.find({}).sort({ ts: -1 }).limit(2000); if (db.length) recs = db; } catch (e) {} }
  recs = recs.map(norm).filter(r => (!feature || r.feature === feature) && (!category || r.category === category) && (!q || (r.path || "").includes(q) || (r.ws || "").includes(q)));
  recs.sort((a, b) => b.ts.localeCompare(a.ts));
  res.json({ total: recs.length, items: recs.slice(0, +limit) });
});
module.exports = { middleware, router, attach };
