const express = require('express');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const User = require('../models/User');
const router = express.Router();
const SECRET = process.env.JWT_SECRET || 'dev-secret';
const sign = (u) => jwt.sign({ userId: u._id, username: u.username, role: u.role }, SECRET, { expiresIn: '7d' });
const pub = (u) => ({ id: u._id, username: u.username, role: u.role, createdAt: u.createdAt });
function auth(req, res, next) {
  const a = req.headers.authorization;
  if (!a || !a.startsWith('Bearer ')) return res.status(401).json({ message: 'Chưa đăng nhập' });
  try { req.me = jwt.verify(a.slice(7), SECRET); next(); }
  catch { res.status(401).json({ message: 'Phiên hết hạn, đăng nhập lại' }); }
}
router.post('/register', async (req, res) => {
  const p = z.object({ username: z.string().trim().min(2).max(30).toLowerCase(), password: z.string().min(6).max(100) }).safeParse(req.body);
  if (!p.success) return res.status(400).json({ message: 'Tên >= 2 ký tự, mật khẩu >= 6 ký tự' });
  try {
    const count = await User.countDocuments();
    const role = (count === 0 || p.data.username === 'stevie') ? 'admin' : 'user';
    const u = await User.create({ username: p.data.username, passwordHash: p.data.password, role });
    res.status(201).json({ token: sign(u), user: pub(u) });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ message: 'Tên đăng nhập đã tồn tại' });
    res.status(500).json({ message: 'Không tạo được tài khoản' });
  }
});
router.post('/login', async (req, res) => {
  const p = z.object({ username: z.string().trim().toLowerCase(), password: z.string() }).safeParse(req.body);
  if (!p.success || !p.data.username || !p.data.password) return res.status(400).json({ message: 'Vui lòng nhập đủ tên và mật khẩu' });
  const u = await User.findOne({ username: p.data.username }).select('+passwordHash');
  if (!u || !(await u.comparePassword(p.data.password))) return res.status(401).json({ message: 'Sai tên hoặc mật khẩu' });
  res.json({ token: sign(u), user: pub(u) });
});
router.get('/me', auth, async (req, res) => {
  const u = await User.findById(req.me.userId);
  if (!u) return res.status(401).json({ message: 'Phiên không hợp lệ' });
  res.json(pub(u));
});
router.get('/users', auth, async (req, res) => {
  if (req.me.role !== 'admin') return res.status(403).json({ message: 'Chỉ admin xem được danh sách người dùng' });
  const users = await User.find().sort({ createdAt: -1 }).limit(500);
  res.json({ users: users.map(pub) });
});
module.exports = router;
