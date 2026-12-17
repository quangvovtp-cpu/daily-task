#!/usr/bin/env bash
cd ~/daily-task/server
echo "🛑 Kill process on port 3001..."
fuser -k 3001/tcp 2>/dev/null || true
sleep 1
echo "🚀 Starting server..."
node server.js
