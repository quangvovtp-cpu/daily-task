const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const os = require("os");

const app = express();

// CORS: cho phép GitHub Pages + localhost dev
const ALLOWED = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  process.env.ALLOWED_ORIGIN, // sẽ set trên Render
].filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || ALLOWED.includes(origin)) return cb(null, true);
    // dev mode: cho tất cả
    if (process.env.NODE_ENV !== "production") return cb(null, true);
    cb(new Error("Not allowed by CORS"));
  },
  credentials: true,
}));
app.use(express.json());

const DB = path.join(__dirname, "db.json");
const BOOT = Date.now();
const uid = () => Math.random().toString(36).slice(2, 10);
const now = () => new Date().toISOString();

const seed = {
  version: 1,
  categories: [
    { id: "c1", name: "Work", color: "#f59e0b" },
    { id: "c2", name: "Personal", color: "#6366f1" },
  ],
  tasks: [
    { id: "t1", categoryId: "c1", title: "Landing page + mobile app", status: "doing",
      priority: "high", date: new Date().toISOString().slice(0,10), startTime: "09:00",
      estimateMin: 120, subtasks: [{id:"s1",title:"Wireframe",done:true},{id:"s2",title:"Build UI",done:false},{id:"s3",title:"QA",done:false}],
      dependsOn: [], timeEntries: [{ startedAt: now() }], createdAt: now(), updatedAt: now() },
    { id: "t2", categoryId: "c1", title: "Financial App branding", status: "todo",
      priority: "medium", date: new Date().toISOString().slice(0,10), startTime: "11:00",
      estimateMin: 90, subtasks: [{id:"s4",title:"Logo",done:false},{id:"s5",title:"Colors",done:false}],
      dependsOn: ["t1"], timeEntries: [], createdAt: now(), updatedAt: now() },
    { id: "t3", categoryId: "c2", title: "Gym session", status: "todo", priority: "low",
      date: "2026-12-15", dueAt: "2026-12-15T18:00:00.000Z", estimateMin: 60,
      subtasks: [], dependsOn: [], timeEntries: [], createdAt: now(), updatedAt: now() },
  ],
  results: [],
  settings: { dailyLimitMin: 480 },
};

let cache = null;
let dirty = false;
let saveTimer = null;

function writeDisk() {
  try {
    const tmp = DB + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(cache, null, 2));
    fs.renameSync(tmp, DB);
    dirty = false;
  } catch (e) { console.error("❌ save fail:", e.message); }
}
function persist() { dirty = true; clearTimeout(saveTimer); saveTimer = setTimeout(writeDisk, 300); }
function load() {
  try {
    if (!fs.existsSync(DB)) throw new Error("missing");
    const raw = fs.readFileSync(DB, "utf8");
    if (!raw.trim()) throw new Error("empty");
    const d = JSON.parse(raw);
    if (!Array.isArray(d.tasks)) throw new Error("shape");
    cache = d;
  } catch (e) {
    console.warn(`⚠️  db.json hỏng (${e.message}) — khôi phục seed`);
    cache = JSON.parse(JSON.stringify(seed));
    writeDisk();
  }
}
load();
process.on("exit", () => { if (dirty) writeDisk(); });

const totalMin = (es) => es.reduce((s, e) =>
  s + Math.max(0, ((e.endedAt ? new Date(e.endedAt) : new Date()) - new Date(e.startedAt)) / 60000), 0);

app.get("/api/ping", (_q, res) => res.json({ ok: true, ts: Date.now() }));
app.get("/api/health", (_q, res) => res.json({
  ok: true, db: !!cache, tasks: cache?.tasks.length ?? 0,
  uptimeSec: Math.round((Date.now() - BOOT) / 1000), time: now(),
  env: process.env.NODE_ENV || "dev",
}));

app.get("/api/tasks", (_q, res) => res.json({
  categories: cache.categories, tasks: cache.tasks,
  results: cache.results, settings: cache.settings,
}));

app.post("/api/tasks", (req, res) => {
  const t = { id: uid(), categoryId: req.body.categoryId || cache.categories[0].id,
    title: req.body.title || "New task", note: req.body.note, status: "todo",
    priority: req.body.priority || "medium", date: req.body.date || new Date().toISOString().slice(0,10),
    startTime: req.body.startTime, dueAt: req.body.dueAt, estimateMin: req.body.estimateMin || 60,
    subtasks: req.body.subtasks || [], dependsOn: req.body.dependsOn || [],
    timeEntries: [], createdAt: now(), updatedAt: now() };
  cache.tasks.push(t); persist(); res.status(201).json(t);
});

app.patch("/api/tasks/:id", (req, res) => {
  const t = cache.tasks.find((x) => x.id === req.params.id);
  if (!t) return res.status(404).json({ error: "not found" });
  const wasDone = t.status === "done";
  if (req.body.status === "doing") {
    const blocked = t.dependsOn.filter((id) => {
      const p = cache.tasks.find((x) => x.id === id);
      return p && p.status !== "done";
    });
    if (blocked.length) return res.status(409).json({ error: "dependency_locked", blocked });
  }
  Object.assign(t, req.body, { updatedAt: now() });
  if (t.status === "done" && !wasDone) {
    cache.results.push({ id: uid(), taskId: t.id, categoryId: t.categoryId,
      outcome: "completed", completedAt: now(), estimateMin: t.estimateMin,
      actualMin: Math.round(totalMin(t.timeEntries)),
      onTime: t.dueAt ? new Date() <= new Date(t.dueAt) : true });
  }
  persist(); res.json(t);
});

app.delete("/api/tasks/:id", (req, res) => {
  cache.tasks = cache.tasks.filter((x) => x.id !== req.params.id);
  persist(); res.json({ ok: true });
});

const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server listening on port ${PORT}`);
});
server.keepAliveTimeout = 65000;
server.headersTimeout = 66000;
