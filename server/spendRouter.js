const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");
const router = express.Router();

const Spend = mongoose.model("Spend", new mongoose.Schema({
  id: String, date: String, label: String, category: String, amount: Number,
  kind: String, note: String, order: Number, createdAt: String, updatedAt: String,
}, { collection: "spends" }));

const today = () => new Date().toISOString().slice(0, 10);
const now = () => new Date().toISOString();
const sums = es => {
  const expense = es.filter(e => e.kind !== "income").reduce((s, e) => s + e.amount, 0);
  const income = es.filter(e => e.kind === "income").reduce((s, e) => s + e.amount, 0);
  return { expense, income, net: income - expense };
};
async function seed(date) {
  if (await Spend.countDocuments({ date }) === 0) {
    const base = [
      { label: "Cà phê", category: "food", amount: 35, kind: "expense" },
      { label: "Xe bus", category: "transport", amount: 12, kind: "expense" },
      { label: "Ăn trưa", category: "food", amount: 45, kind: "expense" },
      { label: "Quick", category: "other", amount: 0, kind: "expense" },
    ];
    let o = 0;
    await Spend.insertMany(base.map(b => ({ ...b, id: crypto.randomUUID(), date, order: o++, note: "", createdAt: now(), updatedAt: now() })));
  }
}

router.get("/spend", async (req, res) => {
  const date = req.query.date || today();
  await seed(date);
  const es = await Spend.find({ date }).sort({ order: 1 });
  res.json({ date, entries: es, ...sums(es) });
});
router.post("/spend", async (req, res) => {
  const date = req.body.date || today();
  const count = await Spend.countDocuments({ date });
  const e = await Spend.create({
    id: crypto.randomUUID(), date, label: req.body.label || "Khoản chi",
    category: req.body.category || "other", amount: +req.body.amount || 0,
    kind: req.body.kind || "expense", note: req.body.note || "", order: count,
    createdAt: now(), updatedAt: now(),
  });
  res.status(201).json(e);
});
router.post("/spend/adjust", async (req, res) => {
  const date = req.body.date || today();
  const delta = +req.body.delta || 0;
  await seed(date);
  let q = await Spend.findOne({ date, label: "Quick" });
  if (!q) q = await Spend.create({ id: crypto.randomUUID(), date, label: "Quick", category: "other", amount: 0, kind: "expense", note: "", order: 999, createdAt: now(), updatedAt: now() });
  q.amount = Math.max(0, q.amount + delta);
  q.updatedAt = now(); await q.save();
  const es = await Spend.find({ date }).sort({ order: 1 });
  res.json({ date, entries: es, ...sums(es) });
});
router.patch("/spend/reorder", async (req, res) => {
  const ids = req.body.ids || [];
  for (let i = 0; i < ids.length; i++) await Spend.updateOne({ id: ids[i] }, { order: i });
  res.json({ ok: true });
});
router.patch("/spend/:id", async (req, res) => {
  const e = await Spend.findOne({ id: req.params.id });
  if (!e) return res.status(404).json({ error: "not found" });
  ["label", "category", "amount", "kind", "note"].forEach(k => { if (req.body[k] !== undefined) e[k] = req.body[k]; });
  e.updatedAt = now(); await e.save(); res.json(e);
});
router.delete("/spend/:id", async (req, res) => {
  await Spend.deleteOne({ id: req.params.id }); res.json({ ok: true });
});

module.exports = router;
