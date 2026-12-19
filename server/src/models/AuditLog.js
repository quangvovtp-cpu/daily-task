const mongoose = require('mongoose');
const schema = new mongoose.Schema({
  timestamp: { type: Date, default: Date.now, index: true },
  method: String, path: String, username: String, workspaceId: String,
  ip: String, userAgent: String, status: Number, durationMs: Number,
  body: mongoose.Schema.Types.Mixed, query: mongoose.Schema.Types.Mixed,
}, { capped: { size: 50 * 1024 * 1024, max: 50000 } });
module.exports = mongoose.model('AuditLog', schema);
