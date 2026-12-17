const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");
const router = express.Router();

const HealthLog = mongoose.model("HealthLog", new mongoose.Schema({
  id: String, date: String,
  sleepHours: Number, sleepQuality: Number,
  steps: Number, exerciseMin: Number,
  waterMl: Number, mealsQuality: Number,
  mood: Number, stress: Number,
  createdAt: String,
}, { collection: "healthlogs" }));

router.get("/health-log", async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  res.json({ log: await HealthLog.findOne({ date }) });
});

router.post("/health-log", async (req, res) => {
  const date = req.body.date || new Date().toISOString().slice(0, 10);
  const payload = { ...req.body, date, id: req.body.id || crypto.randomUUID(), createdAt: new Date().toISOString() };
  const log = await HealthLog.findOneAndUpdate({ date }, payload, { upsert: true, new: true, setDefaultsOnInsert: true });
  res.status(201).json({ log });
});

module.exports = router;
