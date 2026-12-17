#!/usr/bin/env bash
set -e
cd ~/daily-task
echo "==> check types & build"
cd client && npm run typecheck && npm run build && cd ..
echo "==> git status"
git add .
git status --short
echo "==> commit & push"
git commit -m "sync: $(date '+%Y-%m-%d %H:%M')" || echo "(nothing to commit)"
git push
echo "==> done. Watch: https://github.com/quangvovtp-cpu/daily-task/actions"
