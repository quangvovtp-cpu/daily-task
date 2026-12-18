const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const MET = require("./metrics");

const app = express();
const ALLOWED = ["http://localhost:5173", "http://127.0.0.1:5173", process.env.ALLOWED_ORIGIN].filter(Boolean);
app.use(cors({ origin: (o, cb) => (!o || ALLOWED.includes(o) || process.env.NODE_ENV !== "production") ? cb(null, true) : cb(new Error("CORS")) }));
app.use(express.json());
app.use(MET.middleware);

const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();
const totalMin = es => es.reduce((s, e) => s + Math.max(0, ((e.endedAt ? new Date(e.endedAt) : new Date()) - new Date(e.startedAt)) / 60000), 0);
const seedCats = () => [{ id: uid(), name: "Work", color: "#f59e0b" }, { id: uid(), name: "Personal", color: "#6366f1" }];

let store; const USE_MONGO = !!process.env.MONGODB_URI;

async function initMongo() {
  const mongoose = require("mongoose");
  await mongoose.connect(process.env.MONGODB_URI);
  MET.attach(mongoose);
  app.use("/api", require("./healthRouter"));
  app.use("/api", require("./spendRouter"));
  const S = mongoose.Schema;
  const catM = mongoose.model("Category", new S({ id: String, name: String, color: String }, { collection: "categories" }));
  const taskM = mongoose.model("Task", new S({ id: String, categoryId: String, title: String, note: String, status: String, priority: String, date: String, startTime: String, dueAt: String, estimateMin: Number, energyCost: Number, subtasks: [{ sid: String, title: String, done: Boolean }], dependsOn: [String], timeEntries: [{ startedAt: String, endedAt: String }], createdAt: String, updatedAt: String }, { collection: "tasks" }));
  const resM = mongoose.model("Result", new S({ id: String, taskId: String, categoryId: String, outcome: String, completedAt: String, estimateMin: Number, actualMin: Number, onTime: Boolean, note: String }, { collection: "results" }));
  const setM = mongoose.model("Setting", new S({ key: String, val: S.Types.Mixed }, { collection: "settings" }));
  if (await catM.countDocuments() === 0) await catM.insertMany(seedCats());
  const getSet = async () => { let s = await setM.findOne({ key: "app" }); if (!s) s = await setM.create({ key: "app", val: { dailyLimitMin: 480 } }); return s; };
  
  const mapT = t => ({
    id: t.id || uid(),
    title: typeof t.title === "string" ? t.title : "Untitled",
    note: t.note || "",
    status: ["todo", "doing", "done"].includes(t.status) ? t.status : "todo",
    priority: ["low", "medium", "high"].includes(t.priority) ? t.priority : "medium",
    date: t.date || new Date().toISOString().slice(0, 10),
    startTime: t.startTime || "",
    dueAt: t.dueAt || "",
    estimateMin: t.estimateMin || 60,
    energyCost: t.energyCost || 3,
    categoryId: t.categoryId || "",
    subtasks: (t.subtasks || []).map(s => ({ id: s.sid || s.id || uid(), title: s.title || "?", done: !!s.done })),
    timeEntries: t.timeEntries || [],
    dependsOn: t.dependsOn || [],
    createdAt: t.createdAt || now(),
    updatedAt: t.updatedAt || now(),
    _id: undefined, __v: undefined
  });

  store = {
    async getAll() { const [c, t, r, s] = await Promise.all([catM.find({}), taskM.find({}), resM.find({}), getSet()]); return { categories: c, tasks: t.map(mapT), results: r, settings: s.val }; },
    async create(b) { const cid = b.categoryId || (await catM.findOne())?.id;
      const t = await taskM.create({ id: uid(), categoryId: cid, title: b.title || "New task", note: b.note, status: "todo", priority: b.priority || "medium", date: b.date || new Date().toISOString().slice(0, 10), startTime: b.startTime, dueAt: b.dueAt, estimateMin: b.estimateMin || 60, energyCost: b.energyCost || 3, subtasks: (b.subtasks || []).map(s => ({ sid: s.id, title: s.title, done: s.done })), dependsOn: b.dependsOn || [], timeEntries: [], createdAt: now(), updatedAt: now() });
      return mapT(t.toObject()); },
    async patch(id, b) { const t = await taskM.findOne({ id }); if (!t) return { __404: true };
      if (b.status === "doing") { const blocked = []; for (const x of t.dependsOn) { const p = await taskM.findOne({ id: x }); if (p && p.status !== "done") blocked.push(x); } if (blocked.length) return { __409: true, blocked }; }
      const wasDone = t.status === "done";
      if (b.subtasks) t.subtasks = b.subtasks.map(s => ({ sid: s.id, title: s.title, done: s.done }));
      if (b.timeEntries) t.timeEntries = b.timeEntries;
      ["title", "note", "status", "priority", "date", "startTime", "dueAt", "estimateMin", "categoryId", "energyCost", "nextAction", "habitStack"].forEach(k => { if (b[k] !== undefined) t[k] = b[k]; });
      t.updatedAt = now(); await t.save();
      if (t.status === "done" && !wasDone) await resM.create({ id: uid(), taskId: t.id, categoryId: t.categoryId, outcome: "completed", completedAt: now(), estimateMin: t.estimateMin, actualMin: Math.round(totalMin(t.timeEntries)), onTime: t.dueAt ? new Date() <= new Date(t.dueAt) : true });
      return mapT(t.toObject()); },
    async remove(id) { await taskM.deleteOne({ id }); return { ok: true }; },
    async setSettings(b) { const s = await getSet(); s.val = { ...s.val, ...b }; s.markModified("val"); await s.save(); return s.val; },
  };
  console.log("🍃 Connected MongoDB Atlas");
}

function initFile() {
  const DB = path.join(__dirname, "db.json"); let cache = null, dirty = false, timer = null;
  const w = () => { const tmp = DB + ".tmp"; fs.writeFileSync(tmp, JSON.stringify(cache, null, 2)); fs.renameSync(tmp, DB); dirty = false; };
  const p = () => { dirty = true; clearTimeout(timer); timer = setTimeout(w, 300); };
  try { cache = JSON.parse(fs.readFileSync(DB, "utf8")); if (!cache.tasks) throw 0; } catch { cache = { categories: seedCats(), tasks: [], results: [], settings: { dailyLimitMin: 480 } }; w(); }
  store = {
    async getAll() { return cache; },
    async create(b) { const t = { id: uid(), categoryId: b.categoryId || cache.categories[0].id, title: b.title || "New task", note: b.note, status: "todo", priority: b.priority || "medium", date: b.date || new Date().toISOString().slice(0, 10), startTime: b.startTime, dueAt: b.dueAt, estimateMin: b.estimateMin || 60, energyCost: b.energyCost || 3, subtasks: b.subtasks || [], dependsOn: b.dependsOn || [], timeEntries: [], createdAt: now(), updatedAt: now() }; cache.tasks.push(t); p(); return t; },
    async patch(id, b) { const t = cache.tasks.find(x => x.id === id); if (!t) return { __404: true }; const wasDone = t.status === "done";
      if (b.status === "doing") { const blocked = t.dependsOn.filter(x => { const pp = cache.tasks.find(y => y.id === x); return pp && pp.status !== "done"; }); if (blocked.length) return { __409: true, blocked }; }
      Object.assign(t, b, { updatedAt: now() });
      if (t.status === "done" && !wasDone) cache.results.push({ id: uid(), taskId: t.id, categoryId: t.categoryId, outcome: "completed", completedAt: now(), estimateMin: t.estimateMin, actualMin: Math.round(totalMin(t.timeEntries)), onTime: t.dueAt ? new Date() <= new Date(t.dueAt) : true });
      p(); return t; },
    async remove(id) { cache.tasks = cache.tasks.filter(x => x.id !== id); p(); return { ok: true }; },
    async setSettings(b) { Object.assign(cache.settings, b); p(); return cache.settings; },
  };
  console.log("📄 File mode (db.json)");
}

app.get("/api/ping", (_q, r) => r.json({ ok: true, ts: Date.now() }));
app.get("/api/health", async (_q, r) => { const d = await store.getAll(); r.json({ ok: true, db: USE_MONGO ? "mongodb" : "file", tasks: d.tasks.length, time: now() }); });
app.get("/api/tasks", async (_q, r) => r.json(await store.getAll()));
app.post("/api/tasks", async (q, r) => r.status(201).json(await store.create(q.body)));
app.patch("/api/tasks/:id", async (q, r) => { const o = await store.patch(q.params.id, q.body);
  if (o.__404) return r.status(404).json({ error: "not found" });
  if (o.__409) return r.status(409).json({ error: "dependency_locked", blocked: o.blocked });
  r.json(o); });
app.delete("/api/tasks/:id", async (q, r) => r.json(await store.remove(q.params.id)));
app.get("/api/settings", async (_q, r) => r.json((await store.getAll()).settings));
app.patch("/api/settings", async (q, r) => r.json(await store.setSettings(q.body)));
app.use("/api/metrics", MET.router);

const PORT = process.env.PORT || 3001;
(async () => {
  try { USE_MONGO ? await initMongo() : initFile(); } catch (e) { console.error("❌ DB init fail:", e.message); process.exit(1); }
  app.listen(PORT, "0.0.0.0", () => console.log(`✅ Server :${PORT} | DB=${USE_MONGO ? "MongoDB Atlas" : "file"}`));
})();
