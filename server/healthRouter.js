const express = require("express");
const crypto = require("crypto");
const fileStore = require("./fileStore");
const router = express.Router();

// Có MONGODB_URI -> dùng Mongo; không có -> dùng file JSON cục bộ (fileStore.js), để chạy được ở local dev.
const USE_MONGO = !!process.env.MONGODB_URI;
const HealthLog = USE_MONGO
  ? require("mongoose").model("HealthLog", new (require("mongoose").Schema)({
      id: String, workspaceId: String, date: String, respondentId: String, respondentName: String, consent: Boolean,
      sleepHours: Number, sleepQuality: Number, steps: Number, exerciseMin: Number,
      waterMl: Number, mealsQuality: Number, mealsCount: Number, caloriesKcal: Number,
      mood: Number, stress: Number, createdAt: String,
    }, { collection: "healthlogs" }))
  : fileStore.collection("healthlogs");

const today = () => new Date().toISOString().slice(0, 10);
const clean = b => ({
  sleepHours: +b.sleepHours || 0, sleepQuality: +b.sleepQuality || 3,
  steps: +b.steps || 0, exerciseMin: +b.exerciseMin || 0,
  waterMl: +b.waterMl || 0, mealsQuality: +b.mealsQuality || 3,
  mealsCount: +b.mealsCount || 0, caloriesKcal: +b.caloriesKcal || 0,
  mood: +b.mood || 3, stress: +b.stress || 3,
});

router.get("/health-log", async (req, res) => {
  const date = req.query.date || today();
  res.json({ log: await HealthLog.findOne({ workspaceId: req.ws, date }) });
});
router.post("/health-log", async (req, res) => {
  const date = req.body.date || today();
  const payload = { ...clean(req.body), date, workspaceId: req.ws, respondentId: req.ws, respondentName: req.ws, consent: true, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  const log = await HealthLog.findOneAndUpdate({ workspaceId: req.ws, date }, payload, { upsert: true, returnDocument: "after" });
  res.status(201).json({ log });
});
router.post("/health-check", async (req, res) => {
  if (!req.body.consent) return res.status(400).json({ error: "consent_required" });
  const name = String(req.body.respondentName || "").trim().slice(0, 40);
  if (!name) return res.status(400).json({ error: "name_required" });
  const doc = await HealthLog.create({ ...clean(req.body), date: today(), workspaceId: req.ws,
    respondentId: "guest:" + crypto.randomUUID(), respondentName: name, consent: true, id: crypto.randomUUID(), createdAt: new Date().toISOString() });
  res.status(201).json({ ok: true, id: doc.id });
});
router.get("/health-checks/summary", async (_req, res) => {
  const docs = await HealthLog.find({ respondentId: /^guest:/ });
  const n = docs.length;
  const avg = k => n ? +(docs.reduce((s, d) => s + (d[k] || 0), 0) / n).toFixed(1) : 0;
  res.json({ responses: n, avgSleep: avg("sleepHours"), avgMood: avg("mood"), avgStress: avg("stress"), avgExercise: avg("exerciseMin"), avgCalories: avg("caloriesKcal") });
});
module.exports = router;
