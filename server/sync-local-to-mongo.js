const fs = require("fs"), path = require("path");
const uri = process.env.MONGODB_URI;
if (!uri) { console.error("❌ Thiếu MONGODB_URI"); process.exit(1); }
const mongoose = require("mongoose");
(async () => {
  await mongoose.connect(uri);
  const S = mongoose.Schema;
  const WS = mongoose.model("Workspace", new S({ id: String, nickname: String, key: String, kind: String, createdAt: String, lastSeen: String }, { collection: "workspaces" }));
  const Cat = mongoose.model("Category", new S({ id: String, workspaceId: String, name: String, color: String }, { collection: "categories" }));
  const Task = mongoose.model("Task", new S({ id: String, workspaceId: String, categoryId: String, title: String, note: String, status: String, priority: String, date: String, startTime: String, dueAt: String, estimateMin: Number, energyCost: Number, subtasks: [{ sid: String, title: String, done: Boolean }], dependsOn: [String], timeEntries: [{ startedAt: String, endedAt: String }], createdAt: String, updatedAt: String }, { collection: "tasks" }));
  const Res = mongoose.model("Result", new S({ id: String, workspaceId: String, taskId: String, categoryId: String, outcome: String, completedAt: String, estimateMin: Number, actualMin: Number, onTime: Boolean, note: String }, { collection: "results" }));
  const db = JSON.parse(fs.readFileSync(path.join(__dirname, "db.json"), "utf8"));
  const W = "owner";
  await WS.updateOne({ id: W }, { $set: { lastSeen: new Date().toISOString() }, $setOnInsert: { id: W, nickname: "Stevie", kind: "owner", createdAt: new Date().toISOString() } }, { upsert: true });
  let c = 0, t = 0, r = 0;
  for (const x of db.categories || []) { await Cat.updateOne({ id: x.id }, { $set: { ...x, workspaceId: W } }, { upsert: true }); c++; }
  for (const x of db.tasks || []) {
    const doc = { ...x, workspaceId: W, subtasks: (x.subtasks || []).map(s => ({ sid: s.id, title: s.title, done: s.done })), dependsOn: x.dependsOn || [], timeEntries: x.timeEntries || [] };
    await Task.updateOne({ id: x.id }, { $set: doc }, { upsert: true }); t++;
  }
  for (const x of db.results || []) { await Res.updateOne({ id: x.id }, { $set: { ...x, workspaceId: W } }, { upsert: true }); r++; }
  console.log(`✅ synced: ${c} categories, ${t} tasks, ${r} results -> Mongo (${W})`);
  await mongoose.disconnect(); process.exit(0);
})().catch(e => { console.error("❌", e.message); process.exit(1); });
