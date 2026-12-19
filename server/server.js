const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const MET = require("./metrics");

const MILESTONES = [];
const mark = name => MILESTONES.push({ name, ts: new Date().toISOString() });
mark("process:start");

const app = express();
// @early-mounts-v3
app.use(express.json());
app.get("/api/health", (_req, res) => res.json({ ok: true, time: new Date().toISOString(), db: process.env.MONGODB_URI ? "mongo" : "file" }));
app.use(require("./src/middleware/auditFile"));
app.use("/api/auth", require("./src/routes/authFile"));
app.use("/api/audit", require("./src/routes/auditFile"));

// @early-mounts-v3
app.use(express.json());

const ALLOWED = ["http://localhost:5173", "http://127.0.0.1:5173", process.env.ALLOWED_ORIGIN].filter(Boolean);
app.use(cors({ origin: (o, cb) => { const ok = !o || ALLOWED.includes(o) || /\.github\.io$/.test(o) || process.env.NODE_ENV !== "production"; cb(ok ? null : new Error("CORS"), ok); } }));
app.use(express.json());

app.use((req, _res, next) => { req.ws = String(req.headers["x-workspace-id"] || "owner"); next(); });
app.use(MET.middleware);

const isAdminReq = q => q.ws === "owner" || (process.env.ADMIN_KEY && q.headers["x-admin-key"] === process.env.ADMIN_KEY);
app.use((q, r, next) => {
  const pth = q.path; const seg = pth.split("/");
  const wsPatchOther = pth.startsWith("/api/workspaces/") && q.method === "PATCH" && decodeURIComponent(seg[3] || "") !== q.ws;
  const needsAdmin = pth.startsWith("/api/admin") || (pth === "/api/workspaces" && q.method === "GET") || wsPatchOther;
  if (needsAdmin && !isAdminReq(q)) return r.status(403).json({ error: "admin_only" });
  next();
});

const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const keyFor = nick => crypto.createHash("sha256").update(String(nick).toLowerCase().trim() + "::daily-task").digest("hex");
const featureOf = p => p.startsWith("/api/tasks") ? "tasks" : p.startsWith("/api/health") ? "health" : p.startsWith("/api/spend") ? "spend" : p.startsWith("/api/settings") ? "settings" : p.startsWith("/api/workspaces") ? "identity" : (p.startsWith("/api/metrics") || p.startsWith("/api/admin")) ? "admin" : "other";
const categoryOf = m => m === "GET" ? "read" : m === "POST" ? "create" : (m === "PATCH" || m === "PUT") ? "update" : m === "DELETE" ? "delete" : "other";
const totalMin = es => es.reduce((s, e) => s + Math.max(0, ((e.endedAt ? new Date(e.endedAt) : new Date()) - new Date(e.startedAt)) / 60000), 0);
const seedCats = ws => [{ id: uid(), workspaceId: ws, name: "Work", color: "#f59e0b" }, { id: uid(), workspaceId: ws, name: "Personal", color: "#6366f1" }];

let store; let WS = null; let Audit = null; let models = null;
const USE_MONGO = !!process.env.MONGODB_URI;

// AUDIT: ghi lại MỌI thao tác ghi (ai nhập gì)
app.use((req, res, next) => {
  if (["POST", "PATCH", "PUT", "DELETE"].includes(req.method)) {
    const t0 = Date.now(); const body = req.body; const p = req.originalUrl.split("?")[0];
    res.on("finish", () => {
      const base = { id: uid(), ts: now(), ws: req.ws, feature: featureOf(p), category: categoryOf(req.method), method: req.method, path: p, status: res.statusCode, ms: Date.now() - t0, body };
      const nickP = WS ? WS.findOne({ id: req.ws }).then(w => (w && w.nickname) || req.ws).catch(() => req.ws) : Promise.resolve(req.ws);
      nickP.then(nickname => { if (Audit) Audit.create({ ...base, nickname }).catch(() => {}); });
    });
  }
  next();
});

const mapT = t => ({
  id: t.id || uid(), title: typeof t.title === "string" ? t.title : "Untitled", note: t.note || "",
  status: ["todo","doing","done"].includes(t.status) ? t.status : "todo",
  priority: ["low","medium","high"].includes(t.priority) ? t.priority : "medium",
  date: t.date || new Date().toISOString().slice(0,10), startTime: t.startTime || "", dueAt: t.dueAt || "",
  estimateMin: t.estimateMin || 60, energyCost: t.energyCost || 3, categoryId: t.categoryId || "",
  nextAction: t.nextAction || "", habitStack: t.habitStack || "",
  subtasks: (t.subtasks || []).map(s => ({ id: s.sid || s.id || uid(), title: s.title || "?", done: !!s.done })),
  timeEntries: t.timeEntries || [], dependsOn: t.dependsOn || [],
  createdAt: t.createdAt || now(), updatedAt: t.updatedAt || now(), _id: undefined, __v: undefined,
});

async function initMongo() {
  mark("mongo:connect:start");
  const mongoose = require("mongoose");
  await mongoose.connect(process.env.MONGODB_URI);
  mark("mongo:connect:ok");
  MET.attach(mongoose);
  const S = mongoose.Schema;
  WS = mongoose.model("Workspace", new S({ id: String, nickname: String, key: String, kind: String, createdAt: String, lastSeen: String }, { collection: "workspaces" }));
  Audit = mongoose.model("Audit", new S({ id: String, ts: String, ws: String, nickname: String, feature: String, category: String, method: String, path: String, status: Number, ms: Number, body: S.Types.Mixed }, { collection: "auditlogs" }));
  const catM = mongoose.model("Category", new S({ id: String, workspaceId: String, name: String, color: String }, { collection: "categories" }));
  const taskM = mongoose.model("Task", new S({ id: String, workspaceId: String, categoryId: String, title: String, note: String, status: String, priority: String, date: String, startTime: String, dueAt: String, estimateMin: Number, energyCost: Number, nextAction: String, habitStack: String, subtasks: [{ sid: String, title: String, done: Boolean }], dependsOn: [String], timeEntries: [{ startedAt: String, endedAt: String }], createdAt: String, updatedAt: String }, { collection: "tasks" }));
  const resM = mongoose.model("Result", new S({ id: String, workspaceId: String, taskId: String, categoryId: String, outcome: String, completedAt: String, estimateMin: Number, actualMin: Number, onTime: Boolean, note: String }, { collection: "results" }));
  const setM = mongoose.model("Setting", new S({ key: String, val: S.Types.Mixed }, { collection: "settings" }));
  models = { mongoose, catM, taskM, resM, setM };
  mark("models:ready");
  app.use("/api", require("./healthRouter"));
  app.use("/api", require("./spendRouter"));
  mark("routers:mounted");
  const SP = mongoose.model("Spend");
  await SP.deleteMany({ workspaceId: { $ne: "owner" }, label: { $in: ["Cà phê", "Xe bus", "Ăn trưa"] } });
  await SP.updateMany({ workspaceId: { $ne: "owner" }, label: "Quick" }, { amount: 0 });
  mark("guest:zeroed");

  const getSet = async ws => { let s = await setM.findOne({ key: "app:" + ws }); if (!s) s = await setM.create({ key: "app:" + ws, val: { dailyLimitMin: 480 } }); return s; };
  const ensureCats = async ws => { if (await catM.countDocuments({ workspaceId: ws }) === 0) await catM.insertMany(seedCats(ws)); };

  store = {
    async getAll(ws) { await ensureCats(ws); const [c, t, r, s] = await Promise.all([catM.find({ workspaceId: ws }), taskM.find({ workspaceId: ws }), resM.find({ workspaceId: ws }), getSet(ws) ]); return { categories: c, tasks: t.map(mapT), results: r, settings: s.val }; },
    async create(ws, b) { await ensureCats(ws); const cid = b.categoryId || (await catM.findOne({ workspaceId: ws }))?.id;
      const t = await taskM.create({ id: uid(), workspaceId: ws, categoryId: cid, title: b.title || "New task", note: b.note, status: "todo", priority: b.priority || "medium", date: b.date || new Date().toISOString().slice(0,10), startTime: b.startTime, dueAt: b.dueAt, estimateMin: b.estimateMin || 60, energyCost: b.energyCost || 3, nextAction: b.nextAction || "", habitStack: b.habitStack || "", subtasks: (b.subtasks || []).map(s => ({ sid: s.id, title: s.title, done: s.done })), dependsOn: b.dependsOn || [], timeEntries: [], createdAt: now(), updatedAt: now() });
      return mapT(t.toObject()); },
    async patch(ws, id, b) { const t = await taskM.findOne({ id, workspaceId: ws }); if (!t) return { __404: true };
      if (["doing", "done"].includes(b.status) && t.status !== "done") { const blocked = []; for (const x of t.dependsOn) { const p = await taskM.findOne({ id: x, workspaceId: ws }); if (p && p.status !== "done") blocked.push(x); } if (blocked.length) return { __409: true, blocked }; }
      const wasDone = t.status === "done";
      if (b.subtasks) t.subtasks = b.subtasks.map(s => ({ sid: s.id, title: s.title, done: s.done }));
      if (b.timeEntries) t.timeEntries = b.timeEntries;
      ["title","note","status","priority","date","startTime","dueAt","estimateMin","categoryId","energyCost","nextAction","habitStack"].forEach(k => { if (b[k] !== undefined) t[k] = b[k]; });
      t.updatedAt = now(); await t.save();
      if (t.status === "done" && !wasDone) await resM.create({ id: uid(), workspaceId: ws, taskId: t.id, categoryId: t.categoryId, outcome: "completed", completedAt: now(), estimateMin: t.estimateMin, actualMin: Math.round(totalMin(t.timeEntries)), onTime: t.dueAt ? new Date() <= new Date(t.dueAt) : true });
      return mapT(t.toObject()); },
    async remove(ws, id) { await taskM.deleteOne({ id, workspaceId: ws }); return { ok: true }; },
    async setSettings(ws, b) { const s = await getSet(ws); s.val = { ...s.val, ...b }; s.markModified("val"); await s.save(); return s.val; },
  };
  console.log("🍃 Connected MongoDB Atlas");
}

function initFile() {
  mark("file:init");
  const DB = path.join(__dirname, "db.json"); let cache = null, dirty = false, timer = null;
  const w = () => { const tmp = DB + ".tmp"; fs.writeFileSync(tmp, JSON.stringify(cache, null, 2)); fs.renameSync(tmp, DB); dirty = false; };
  const p = () => { dirty = true; clearTimeout(timer); timer = setTimeout(w, 300); };
  try { cache = JSON.parse(fs.readFileSync(DB, "utf8")); if (!cache.tasks) throw 0; } catch { cache = { categories: seedCats("owner"), tasks: [], results: [], settings: { dailyLimitMin: 480 } }; w(); }
  store = {
    async getAll() { return cache; },
    async create(_ws, b) { const t = { id: uid(), categoryId: b.categoryId || cache.categories[0].id, title: b.title || "New task", note: b.note, status: "todo", priority: b.priority || "medium", date: b.date || new Date().toISOString().slice(0,10), startTime: b.startTime, dueAt: b.dueAt, estimateMin: b.estimateMin || 60, energyCost: b.energyCost || 3, nextAction: b.nextAction || "", habitStack: b.habitStack || "", subtasks: b.subtasks || [], dependsOn: b.dependsOn || [], timeEntries: [], createdAt: now(), updatedAt: now() }; cache.tasks.push(t); p(); return t; },
    async patch(_ws, id, b) { const t = cache.tasks.find(x => x.id === id); if (!t) return { __404: true }; const wasDone = t.status === "done";
      if (["doing", "done"].includes(b.status) && t.status !== "done") { const blocked = t.dependsOn.filter(x => { const pp = cache.tasks.find(y => y.id === x); return pp && pp.status !== "done"; }); if (blocked.length) return { __409: true, blocked }; }
      Object.assign(t, b, { updatedAt: now() });
      if (t.status === "done" && !wasDone) cache.results.push({ id: uid(), taskId: t.id, categoryId: t.categoryId, outcome: "completed", completedAt: now(), estimateMin: t.estimateMin, actualMin: Math.round(totalMin(t.timeEntries)), onTime: t.dueAt ? new Date() <= new Date(t.dueAt) : true });
      p(); return t; },
    async remove(_ws, id) { cache.tasks = cache.tasks.filter(x => x.id !== id); p(); return { ok: true }; },
    async setSettings(_ws, b) { Object.assign(cache.settings, b); p(); return cache.settings; },
  };
  console.log("📄 File mode (db.json)");
}

app.use((req, _res, next) => {
  if (WS) WS.updateOne({ id: req.ws }, { $set: { lastSeen: now() }, $setOnInsert: { id: req.ws, nickname: req.ws === "owner" ? "Stevie" : "Guest", key: keyFor(req.ws), kind: req.ws === "owner" ? "owner" : "guest", createdAt: now() } }, { upsert: true }).catch(() => {});
  next();
});

app.post("/api/workspaces", async (q, r) => {
  const nick = String(q.body.nickname || "Guest").trim().slice(0, 40) || "Guest";
  const key = keyFor(nick); const id = "ws_" + key.slice(0, 12);
  if (!WS) return r.status(201).json({ id, key, nickname: nick, kind: "guest", createdAt: now(), lastSeen: now() });
  const doc = await WS.findOneAndUpdate({ id }, { $set: { nickname: nick, key, lastSeen: now() }, $setOnInsert: { id, kind: "guest", createdAt: now() } }, { upsert: true, returnDocument: "after" });
  r.status(201).json(doc);
});
app.get("/api/workspaces", async (_q, r) => r.json(WS ? await WS.find({}).sort({ lastSeen: -1 }) : []));
app.patch("/api/workspaces/:id", async (q, r) => {
  const id = q.params.id;
  const nickname = String(q.body?.nickname || "").trim().slice(0, 40);
  if (!nickname) return r.status(400).json({ error: "nickname_required" });
  if (!WS) return r.json({ id, nickname, kind: id === "owner" ? "owner" : "guest", createdAt: now(), lastSeen: now() });
  const doc = await WS.findOneAndUpdate({ id }, { $set: { nickname } }, { returnDocument: "after" });
  if (!doc) return r.status(404).json({ error: "not_found" });
  r.json(doc);
});
app.get("/api/admin/overview", async (_q, r) => {
  if (!models) { const c = store ? await store.getAll("owner") : { tasks: [], results: [] }; return r.json([{ id: "owner", nickname: "Stevie", kind: "owner", createdAt: "", lastSeen: "", tasks: c.tasks.length, health: 0, spends: 0, results: c.results.length }]); }
  const { mongoose, taskM, resM } = models;
  const HL = mongoose.model("HealthLog"), SP = mongoose.model("Spend");
  let wss = await WS.find({}).sort({ lastSeen: -1 });
  if (!wss.length) {
    const ids = new Set();
    for (const M of [taskM, resM, mongoose.model("HealthLog"), mongoose.model("Spend")]) { try { (await M.distinct("workspaceId")).forEach(x => x && ids.add(x)); } catch (e) {} }
    ids.add("owner");
    wss = [...ids].map(id => ({ toObject: () => ({ id, nickname: id === "owner" ? "Stevie" : String(id).slice(0, 8), kind: id === "owner" ? "owner" : "guest", createdAt: "", lastSeen: "" }) }));
  }
  const out = [];
  for (const w of wss) {
    const [t, h, sp, re] = await Promise.all([taskM.countDocuments({ workspaceId: w.id }), HL.countDocuments({ workspaceId: w.id }), SP.countDocuments({ workspaceId: w.id }), resM.countDocuments({ workspaceId: w.id })]);
    out.push({ ...w.toObject(), tasks: t, health: h, spends: sp, results: re });
  }
  r.json(out);
});
app.get("/api/admin/audit", async (q, r) => {
  if (!Audit) return r.json({ total: 0, items: [] });
  const { ws, feature, category, q: qq, limit = 100 } = q.query;
  const filter = {};
  if (ws) filter.ws = ws; if (feature) filter.feature = feature; if (category) filter.category = category;
  let items = await Audit.find(filter).sort({ ts: -1 }).limit(+limit);
  if (qq) items = items.filter(x => (x.path || "").includes(qq) || JSON.stringify(x.body || {}).includes(qq) || (x.nickname || "").includes(qq));
  r.json({ total: items.length, items });
});
app.get("/api/admin/user/:id/data", async (q, r) => {
  if (!models) return r.json({ workspace: null, tasks: [], healthlogs: [], spends: [], results: [] });
  const { mongoose, taskM, resM } = models;
  const id = q.params.id;
  const HL = mongoose.model("HealthLog"), SP = mongoose.model("Spend");
  const w = WS ? await WS.findOne({ id }) : null;
  const [t, h, sp, re] = await Promise.all([
    taskM.find({ workspaceId: id }).sort({ updatedAt: -1 }).limit(100),
    HL.find({ workspaceId: id }).sort({ createdAt: -1 }).limit(50),
    SP.find({ workspaceId: id }).sort({ order: 1 }).limit(100),
    resM.find({ workspaceId: id }).sort({ completedAt: -1 }).limit(50),
  ]);
  r.json({ workspace: w, tasks: t.map(mapT), healthlogs: h, spends: sp, results: re });
});
// Dữ liệu thô của CHÍNH người gọi (không cần quyền admin) - dùng cho trang "Dữ liệu" tab User.
// Hoạt động cả khi không có Mongo (file-mode) bằng cách đọc trực tiếp từ fileStore qua các router con.
const fileStore = require("./fileStore");
app.get("/api/me/data", async (q, r) => {
  const id = q.ws;
  const w = WS ? await WS.findOne({ id }) : { id, nickname: id === "owner" ? "Stevie" : id.slice(0, 8) };
  const d = await store.getAll(id);
  const HL = models ? models.mongoose.model("HealthLog") : fileStore.collection("healthlogs");
  const SP = models ? models.mongoose.model("Spend") : fileStore.collection("spends");
  const [h, sp] = await Promise.all([
    HL.find({ workspaceId: id }).sort({ createdAt: -1 }).limit(50),
    SP.find({ workspaceId: id }).sort({ order: 1 }).limit(100),
  ]);
  r.json({ workspace: w, tasks: d.tasks, healthlogs: h, spends: sp, results: d.results });
});
app.get("/api/admin/connection", async (q, r) => {
  const t0 = Date.now();
  let ping = { ok: !USE_MONGO, ms: 0 };
  let counts = { tasks: 0, health: 0, spend: 0 };
  if (models) {
    const s = Date.now();
    try { await models.mongoose.connection.db.command({ ping: 1 }); ping = { ok: true, ms: Date.now() - s }; } catch (e) { ping = { ok: false, ms: Date.now() - s }; }
    const HL = models.mongoose.model("HealthLog"), SP = models.mongoose.model("Spend");
    counts = { tasks: await models.taskM.countDocuments({}), health: await HL.countDocuments({}), spend: await SP.countDocuments({}) };
  }
  const hops = [
    { name: "UI Browser → REST API", ok: true, ms: 0, detail: "request received" },
    { name: "REST API → workspace", ok: !!q.ws, ms: 0, detail: q.ws },
    { name: "Node host → DB ping", ok: ping.ok, ms: ping.ms, detail: USE_MONGO ? "atlas" : "file" },
    { name: "DB → collections", ok: ping.ok, ms: 0, detail: `tasks=${counts.tasks} health=${counts.health} spend=${counts.spend}` },
  ];
  r.json({ milestones: MILESTONES, hops, uptimeSec: Math.round(process.uptime()), node: process.version, db: USE_MONGO ? "mongodb" : "file", probeMs: Date.now() - t0 });
});

app.get("/api/ping", (_q, r) => r.json({ ok: true, ts: Date.now() }));
app.get("/api/tasks", async (q, r) => r.json(await store.getAll(q.ws)));
app.post("/api/tasks", async (q, r) => r.status(201).json(await store.create(q.ws, q.body)));
app.patch("/api/tasks/:id", async (q, r) => { const o = await store.patch(q.ws, q.params.id, q.body);
  if (o.__404) return r.status(404).json({ error: "not found" });
  if (o.__409) return r.status(409).json({ error: "dependency_locked", blocked: o.blocked });
  r.json(o); });
app.delete("/api/tasks/:id", async (q, r) => r.json(await store.remove(q.ws, q.params.id)));
app.get("/api/settings", async (q, r) => r.json((await store.getAll(q.ws)).settings));
app.patch("/api/settings", async (q, r) => r.json(await store.setSettings(q.ws, q.body)));
app.use("/api/metrics", MET.router);

const PORT = process.env.PORT || 3001;
(async () => {
  try { USE_MONGO ? await initMongo() : initFile(); } catch (e) { console.error("❌ DB init fail:", e.message); mark("db:fail"); process.exit(1); }
  app.listen(PORT, "0.0.0.0", () => { mark("server:listen"); console.log(`✅ Server :${PORT} | DB=${USE_MONGO ? "MongoDB Atlas" : "file"}`); });
})();

app.get("/api/debug", (q, r) => r.json({ node: process.version, pid: process.pid, uptimeSec: Math.round(process.uptime()), db: USE_MONGO ? "mongodb" : "file", ws: q.ws, milestones: MILESTONES.length }));

app.get("/api/me/summary", async (q, r) => {
  if (!models) return r.json({ id: q.ws, nickname: q.ws === "owner" ? "Stevie" : "Guest", kind: q.ws === "owner" ? "owner" : "guest", tasks: 0, health: 0, spends: 0, results: 0 });
  const { mongoose, taskM, resM } = models;
  const HL = mongoose.model("HealthLog"), SP = mongoose.model("Spend");
  const [t, h, sp, re] = await Promise.all([
    taskM.countDocuments({ workspaceId: q.ws }), HL.countDocuments({ workspaceId: q.ws }),
    SP.countDocuments({ workspaceId: q.ws }), resM.countDocuments({ workspaceId: q.ws })]);
  const w = WS ? await WS.findOne({ id: q.ws }) : null;
  r.json({ ...(w ? w.toObject() : { id: q.ws, nickname: q.ws === "owner" ? "Stevie" : "Guest", kind: q.ws === "owner" ? "owner" : "guest" }), tasks: t, health: h, spends: sp, results: re });
});

app.delete("/api/me/reset", async (q, r) => {
  if (!models) return r.json({ ok: true });
  const { mongoose, taskM, resM } = models;
  const HL = mongoose.model("HealthLog"), SP = mongoose.model("Spend");
  const [a, b, c, d] = await Promise.all([
    taskM.deleteMany({ workspaceId: q.ws }), resM.deleteMany({ workspaceId: q.ws }),
    HL.deleteMany({ workspaceId: q.ws }), SP.deleteMany({ workspaceId: q.ws })]);
  r.json({ ok: true, deleted: { tasks: a.deletedCount, results: b.deletedCount, health: c.deletedCount, spends: d.deletedCount } });
});

app.get("/api/health-logs", async (q, r) => {
  if (!models) return r.json({ items: [] });
  const HL = models.mongoose.model("HealthLog");
  r.json({ items: await HL.find({ workspaceId: q.ws }).sort({ date: -1 }).limit(60) });
});

app.delete("/api/health-log", async (q, r) => {
  if (!models) return r.json({ ok: true });
  const HL = models.mongoose.model("HealthLog");
  const date = q.query.date || new Date().toISOString().slice(0, 10);
  const out = await HL.deleteMany({ workspaceId: q.ws, date });
  r.json({ ok: true, deleted: out.deletedCount });
});

app.post("/api/auth/login", async (q, r) => {
  const nick = String(q.body?.nickname || "").trim().slice(0, 40);
  const pw = String(q.body?.password || "");
  if (!nick) return r.status(400).json({ error: "nickname_required" });
  const ADMIN_KEY = process.env.ADMIN_KEY || "";
  if (ADMIN_KEY && pw === ADMIN_KEY) {
    if (WS) await WS.updateOne({ id: "owner" }, { $set: { lastSeen: now() }, $setOnInsert: { id: "owner", nickname: nick, kind: "owner", createdAt: now(), key: keyFor(nick) } }, { upsert: true });
    return r.json({ id: "owner", nickname: nick, kind: "owner", key: keyFor(nick), createdAt: now(), lastSeen: now() });
  }
  return r.status(401).json({ error: "invalid_admin_password" });
});

/* ---------- HISTORY: gộp mọi luồng dữ liệu theo bucket ngày/tuần/tháng/năm ---------- */
const bucketKey = (d, range) => {
  const s = String(d || "");
  const dt = new Date(s);
  if (isNaN(dt.getTime())) return "";
  if (range === "year") return String(dt.getUTCFullYear());
  if (range === "month") return s.slice(0, 7);
  if (range === "week") { const day = (dt.getUTCDay() + 6) % 7; const mon = new Date(dt); mon.setUTCDate(dt.getUTCDate() - day); return mon.toISOString().slice(0, 10); }
  return s.slice(0, 10);
};
const rangeBuckets = (range) => {
  const out = []; const now = new Date();
  if (range === "day") { for (let i = 13; i >= 0; i--) { const d = new Date(now); d.setUTCDate(now.getUTCDate() - i); out.push(d.toISOString().slice(0, 10)); } }
  else if (range === "week") { for (let i = 11; i >= 0; i--) { const d = new Date(now); d.setUTCDate(now.getUTCDate() - i * 7); const day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day); out.push(d.toISOString().slice(0, 10)); } }
  else if (range === "month") { for (let i = 11; i >= 0; i--) { const d = new Date(now); d.setUTCMonth(now.getUTCMonth() - i); out.push(d.toISOString().slice(0, 7)); } }
  else { for (let i = 4; i >= 0; i--) out.push(String(now.getUTCFullYear() - i)); }
  return out;
};
async function historyFor(ws, range) {
  const buckets = rangeBuckets(range);
  const idx = {}; buckets.forEach((k, i) => { idx[k] = i; });
  const ser = buckets.map(k => ({ key: k, tasks: 0, done: 0, onTime: 0, checkins: 0, sleep: 0, water: 0, steps: 0, cal: 0, spend: 0, income: 0, req: 0 }));
  if (!models) return { range, buckets, series: ser };
  const { mongoose, taskM, resM } = models;
  const HL = mongoose.model("HealthLog"), SP = mongoose.model("Spend");
  const [tasks, results, logs, spends] = await Promise.all([
    taskM.find({ workspaceId: ws }).select("createdAt date").lean(),
    resM.find({ workspaceId: ws }).select("completedAt onTime").lean(),
    HL.find({ workspaceId: ws }).select("date sleepHours waterMl steps caloriesKcal").lean(),
    SP.find({ workspaceId: ws }).select("date amount kind").lean(),
  ]);
  for (const x of tasks) { const i = idx[bucketKey(x.createdAt || x.date, range)]; if (i !== undefined) ser[i].tasks++; }
  for (const x of results) { const i = idx[bucketKey(x.completedAt, range)]; if (i !== undefined) { ser[i].done++; if (x.onTime) ser[i].onTime++; } }
  for (const x of logs) { const i = idx[bucketKey(x.date, range)]; if (i !== undefined) { ser[i].checkins++; ser[i].sleep += x.sleepHours || 0; ser[i].water += x.waterMl || 0; ser[i].steps += x.steps || 0; ser[i].cal += x.caloriesKcal || 0; } }
  for (const x of spends) { const i = idx[bucketKey(x.date, range)]; if (i !== undefined) { if (x.kind === "income") ser[i].income += x.amount || 0; else ser[i].spend += x.amount || 0; } }
  try { const AR = mongoose.model("ApiRequest"); const reqs = await AR.find({ ws }).select("ts").lean(); for (const x of reqs) { const i = idx[bucketKey(x.ts, range)]; if (i !== undefined) ser[i].req++; } } catch {}
  return { range, buckets, series: ser };
}
app.get("/api/me/history", async (q, r) => { r.json(await historyFor(q.ws, String(q.query.range || "day"))); });
app.get("/api/admin/history", async (q, r) => {
  if (!WS || !models) return r.json({ range: String(q.query.range || "day"), rows: [] });
  const range = String(q.query.range || "day");
  const wss = await WS.find({}).sort({ lastSeen: -1 }).limit(50);
  const rows = [];
  for (const w of wss) {
    const h = await historyFor(w.id, range);
    const tot = h.series.reduce((a, s) => ({ tasks: a.tasks + s.tasks, done: a.done + s.done, onTime: a.onTime + s.onTime, checkins: a.checkins + s.checkins, spend: a.spend + s.spend, income: a.income + s.income, req: a.req + s.req, sleep: a.sleep + s.sleep }), { tasks: 0, done: 0, onTime: 0, checkins: 0, spend: 0, income: 0, req: 0, sleep: 0 });
    rows.push({ ws: w.id, nickname: w.nickname, kind: w.kind, totals: { ...tot, sleepAvg: tot.checkins ? +(tot.sleep / tot.checkins).toFixed(1) : 0 }, series: h.series.map(s => s.done) });
  }
  r.json({ range, rows });
});

/* ---------- OFFERS ENGINE: sinh gợi ý cá nhân hoá từ dữ liệu ---------- */
async function offersFor(ws) {
  const out = [];
  if (!models) return out;
  const { mongoose, taskM } = models;
  const HL = mongoose.model("HealthLog"), SP = mongoose.model("Spend");
  const today = new Date().toISOString().slice(0, 10);
  const [log, logs, spends, tasks] = await Promise.all([
    HL.findOne({ workspaceId: ws, date: today }).lean(),
    HL.find({ workspaceId: ws }).sort({ date: -1 }).limit(7).lean(),
    SP.find({ workspaceId: ws, date: today }).lean(),
    taskM.find({ workspaceId: ws }).lean(),
  ]);
  const spend = spends.filter(s => s.kind !== "income").reduce((a, s) => a + (s.amount || 0), 0);
  const byCat = {}; spends.filter(s => s.kind !== "income").forEach(s => { byCat[s.category] = (byCat[s.category] || 0) + (s.amount || 0); });
  const avgSleep = logs.length ? +(logs.reduce((a, l) => a + (l.sleepHours || 0), 0) / logs.length).toFixed(1) : 0;
  const overdue = tasks.filter(x => x.status !== "done" && x.dueAt && new Date(x.dueAt) < new Date());
  const stalled = tasks.filter(x => x.status === "doing" && x.updatedAt && (Date.now() - new Date(x.updatedAt)) / 86400000 > 2);
  if (avgSleep && avgSleep < 7) out.push({ kind: "o_sleep_low", params: { n: avgSleep }, priority: 2 });
  if (log && (log.waterMl || 0) < 1200) out.push({ kind: "o_water_low", params: { n: 2000 - (log.waterMl || 0) }, priority: 3 });
  if (log && (log.steps || 0) < 4000) out.push({ kind: "o_steps_low", params: { n: 8000 - (log.steps || 0) }, priority: 3 });
  if (log && (log.stress || 0) >= 4) out.push({ kind: "o_stress_high", params: { n: log.stress }, priority: 1 });
  if (log && (log.caloriesKcal || 0) > 2500) out.push({ kind: "o_cal_high", params: { n: log.caloriesKcal }, priority: 3 });
  if (spend > 200) out.push({ kind: "o_spend_over", params: { n: spend - 200 }, priority: 1 });
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];
  if (top && spend > 0 && top[1] / spend > 0.45) out.push({ kind: "o_spend_cat", params: { cat: top[0], pct: Math.round((top[1] / spend) * 100) }, priority: 2 });
  if (overdue.length) out.push({ kind: "o_tasks_overdue", params: { n: overdue.length }, priority: 1 });
  if (stalled.length) out.push({ kind: "o_tasks_stalled", params: { t: stalled[0].title || "?", n: Math.floor((Date.now() - new Date(stalled[0].updatedAt)) / 86400000) }, priority: 2 });
  if (logs.length >= 3) out.push({ kind: "o_streak_good", params: { n: logs.length }, priority: 4 });
  return out.sort((a, b) => a.priority - b.priority).map((o, i) => ({ id: "of" + i, ...o }));
}
app.get("/api/me/offers", async (q, r) => { r.json({ offers: await offersFor(q.ws) }); });
app.get("/api/admin/offers", async (_q, r) => {
  if (!WS) return r.json({ rows: [] });
  const wss = await WS.find({}).sort({ lastSeen: -1 }).limit(50);
  const rows = [];
  for (const w of wss) { const o = await offersFor(w.id); rows.push({ ws: w.id, nickname: w.nickname, count: o.length, kinds: o.map(x => x.kind) }); }
  r.json({ rows });
});

app.get("/api/admin/sources", async (_q, r) => {
  const out = { mode: USE_MONGO ? "mongodb" : "file", mongo: null, file: null };
  if (models) {
    const { mongoose, taskM, resM } = models;
    const HL = mongoose.model("HealthLog"), SP = mongoose.model("Spend");
    let req = 0; try { req = await mongoose.model("ApiRequest").countDocuments({}); } catch (e) {}
    let ws = 0; try { ws = await WS.countDocuments({}); } catch (e) {}
    out.mongo = { workspaces: ws, tasks: await taskM.countDocuments({}), results: await resM.countDocuments({}), healthlogs: await HL.countDocuments({}), spends: await SP.countDocuments({}), requests: req };
  }
  const DB = path.join(__dirname, "db.json");
  if (fs.existsSync(DB)) {
    try { const c = JSON.parse(fs.readFileSync(DB, "utf8")); out.file = { present: true, tasks: (c.tasks || []).length, results: (c.results || []).length, categories: (c.categories || []).length }; }
    catch (e) { out.file = { present: true, tasks: 0, results: 0, categories: 0 }; }
  }
  r.json(out);
});
