const express = require("express");
const crypto = require("crypto");
const ring = [];
let ReqModel = null;

function attach(mongoose) {
  if (!mongoose) return;
  try {
    ReqModel = mongoose.model("ApiRequest", new mongoose.Schema({
      id: String, ts: String, method: String, path: String, ip: String,
      ua: String, origin: String, status: Number, ms: Number,
    }, { collection: "requests" }));
  } catch (e) { ReqModel = mongoose.models.ApiRequest || null; }
}

const middleware = (req, res, next) => {
  const t0 = Date.now();
  res.on("finish", () => {
    const rec = {
      id: crypto.randomUUID(), ts: new Date().toISOString(), method: req.method,
      path: req.originalUrl.split("?")[0],
      ip: String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim(),
      ua: String(req.headers["user-agent"] || "").slice(0, 120),
      origin: String(req.headers.origin || req.headers.referer || "").slice(0, 120),
      status: res.statusCode, ms: Date.now() - t0,
    };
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
  recs.sort((a, b) => a.ts.localeCompare(b.ts));
  const now = new Date(); const todayStr = now.toISOString().slice(0, 10);
  const days = {}; for (let i = 6; i >= 0; i--) days[new Date(now - i * 86400000).toISOString().slice(0, 10)] = 0;
  const byPath = {}; const visitors = new Set(); let today = 0;
  for (const r of recs) {
    const d = r.ts.slice(0, 10);
    if (days[d] !== undefined) days[d]++;
    if (d === todayStr) today++;
    byPath[r.path] = (byPath[r.path] || 0) + 1;
    visitors.add(r.ip + "|" + r.ua);
  }
  const top = Object.entries(byPath).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([path, count]) => ({ path, count }));
  res.json({
    total: recs.length, today, uniqueVisitors: visitors.size,
    daily: Object.entries(days).map(([date, count]) => ({ date, count })),
    top, recent: recs.slice(-20).reverse(),
  });
});

module.exports = { middleware, router, attach };
