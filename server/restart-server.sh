#!/usr/bin/env bash
cd "$(dirname "$0")" || exit 1
[ -f server.pid ] && kill -9 $(cat server.pid) 2>/dev/null
pkill -9 -f "server\.js" 2>/dev/null
sleep 2
nohup node server.js > server.log 2>&1 & echo $! > server.pid
sleep 3
head -3 server.log
curl -s --max-time 5 localhost:3001/api/health; echo
