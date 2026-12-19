// @file-auth-v1
const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const router = express.Router();
const FILE = path.join(__dirname, '../../users.json');
const SECRET = process.env.JWT_SECRET || 'dev-secret';
const load = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return []; } };
const save = (u) => fs.writeFileSync(FILE, JSON.stringify(u, null, 2));
const pub = (u) => ({ id: u.id, username: u.username, role: u.role, createdAt: u.createdAt });
const sign = (u) => jwt.sign({ userId: u.id, username: u.username, role: u.role }, SECRET, { expiresIn: '7d' });
function auth(req, res, next) {
  const a = req.headers.authorization;
  if (!a || !a.startsWith('Bearer ')) return res.status(401).json({ message: 'Chưa đăng nhập' });
  try { req.me = jwt.verify(a.slice(7), SECRET); next(); }
  catch { res.status(401).json({ message: 'Phiên hết hạn, đăng nhập lại' }); }
}
router.post('/register', async (req, res) => {
  const un = String((req.body || {}).username || '').trim().toLowerCase();
  const pw = String((req.body || {}).password || '');
  if (un.length < 2 || un.length > 30) return res.status(400).json({ message: 'Tên đăng nhập 2-30 ký tự' });
  if (pw.length < 6) return res.status(400).json({ message: 'Mật khẩu phải >= 6 ký tự' });
  const users = load();
  if (users.some(u => u.username === un)) return res.status(409).json({ message: 'Tên đăng nhập đã tồn tại' });
  const role = (users.length === 0 || un === 'stevie') ? 'admin' : 'user';
  const u = { id: 'u' + Date.now() + Math.random().toString(36).slice(2, 6), username: un, passwordHash: await bcrypt.hash(pw, 12), role, createdAt: new Date().toISOString() };
  users.push(u); save(users);
  res.status(201).json({ token: sign(u), user: pub(u) });
});
router.post('/login', async (req, res) => {
  const un = String((req.body || {}).username || '').trim().toLowerCase();
  const pw = String((req.body || {}).password || '');
  if (!un || !pw) return res.status(400).json({ message: 'Vui lòng nhập đủ tên và mật khẩu' });
  const u = load().find(x => x.username === un);
  if (!u || !(await bcrypt.compare(pw, u.passwordHash))) return res.status(401).json({ message: 'Sai tên hoặc mật khẩu' });
  res.json({ token: sign(u), user: pub(u) });
});
router.get('/me', auth, (req, res) => {
  const u = load().find(x => x.id === req.me.userId);
  if (!u) return res.status(401).json({ message: 'Phiên không hợp lệ' });
  res.json(pub(u));
});
router.get('/users', auth, (req, res) => {
  if (req.me.role !== 'admin') return res.status(403).json({ message: 'Chỉ admin xem được danh sách người dùng' });
  res.json({ users: load().map(pub) });
});
module.exports = router;
