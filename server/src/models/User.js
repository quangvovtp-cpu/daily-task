// src/models/User.js — unique username + BCrypt hash
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,          // MongoDB index unique — reject duplicate
    trim: true,
    lowercase: true,
    minlength: 2,
    maxlength: 30,
  },
  passwordHash: {
    type: String,
    required: true,
    select: false,         // không trả hash khi query User
  },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

// Pre-save hook: hash password MỌI LẦN khi passwordHash thay đổi
userSchema.pre('save', async function(next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12); // 12 rounds ~ 250ms, an toàn
  next();
});

// Method so sánh password nhập với hash
userSchema.methods.comparePassword = async function(plainPassword) {
  return bcrypt.compare(plainPassword, this.passwordHash);
};

module.exports = mongoose.model('User', userSchema);
