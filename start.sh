#!/usr/bin/env bash
cd ~/daily-task/server && node server.js &
SRV=$!
cd ~/daily-task/client && npm run dev &
CLI=$!
trap 'kill $SRV $CLI 2>/dev/null' INT TERM EXIT
wait
