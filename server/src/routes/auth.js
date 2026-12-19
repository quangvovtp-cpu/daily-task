// src/routes/auth.js — register + login + me + JWT
const express = require('express');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const User = require('../models/User');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me-in-prod';

// Schema validation
const registerSchema = z.object({
  username: z.string().trim().min(2).max(30).toLowerCase(),
  password: z.string().min(6).max(100),
});
const loginSchema = z.object({
  username: z.string().trim().toLowerCase(),
  password: z.string(),
});

/** POST /auth/register — hash password ở server, unique check ở Mongo */
router.post('/register', async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Dữ liệu đăng ký không hợp lệ', issues: parsed.error.issues });
  }
  const { username, password } = parsed.data;

  try {
    // User constructor → truyền passwordHash = password plaintext
    // pre('save') hook sẽ hash nó trước khi ghi
    const user = await User.create({ username, passwordHash: password });

    const token = jwt.sign({ userId: user._id, username: user.username, role: user.role },
      JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: { id: user._id, username: user.username, role: user.role },
    });
  } catch (e) {
    if (e.code === 11000) { // MongoDB duplicate key
      return res.status(409).json({ message: 'Tên đăng nhập đã tồn tại' });
    }
    res.status(500).json({ message: 'Không tạo được tài khoản' });
  }
});

/** POST /auth/login — bcrypt.compare ở server, không trả hash */
router.post('/login', async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success || !parsed.data.username || !parsed.data.password) {
    return res.status(400).json({ message: 'Vui lòng nhập đủ tên và mật khẩu' });
  }
  const { username, password } = parsed.data;

  // select('+passwordHash') vì schema mặc định select: false
  const user = await User.findOne({ username }).select('+passwordHash');
  if (!user) return res.status(401).json({ message: 'Sai tên hoặc mật khẩu' });

  const ok = await user.comparePassword(password);
  if (!ok) return res.status(401).json({ message: 'Sai tên hoặc mật khẩu' });

  const token = jwt.sign({ userId: user._id, username: user.username, role: user.role },
    JWT_SECRET, { expiresIn: '7d' });

  res.json({
    token,
    user: { id: user._id, username: user.username, role: user.role },
  });
});

/** GET /auth/me — verify JWT, return user profile */
router.get('/me', async (req, res) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Chưa đăng nhập' });
  }
  try {
    const payload = jwt.verify(auth.slice(7), JWT_SECRET);
    const user = await User.findById(payload.userId);
    if (!user) return res.status(401).json({ message: 'Phiên không hợp lệ' });
    res.json({ id: user._id, username: user.username, role: user.role });
  } catch {
    res.status(401).json({ message: 'Phiên hết hạn, đăng nhập lại' });
  }
});

module.exports = router;
