#!/data/data/com.termux/files/usr/bin/bash

set -u

ROOT="$PWD"
LOG_DIR="$ROOT/repair-logs"
mkdir -p "$LOG_DIR"

LOG="$LOG_DIR/repair-$(date +%Y%m%d-%H%M%S).log"

exec > >(tee -a "$LOG") 2>&1

echo "=== DAILY TASK REPAIR START ==="

# 1. Xác định frontend
if [ -d "$ROOT/client/src" ]; then
    FRONTEND="$ROOT/client"
elif [ -d "$ROOT/src" ]; then
    FRONTEND="$ROOT"
else
    echo "ERROR: Không tìm thấy src/"
    exit 1
fi

echo "Frontend: $FRONTEND"

# 2. Kiểm tra useAuth
mkdir -p "$FRONTEND/src/hooks"

if [ ! -f "$FRONTEND/src/hooks/useAuth.ts" ]; then
    echo "WARNING: Thiếu useAuth.ts"
    echo "Chưa tự tạo hook giả vì cần xác định auth API thực tế."
else
    echo "OK: useAuth.ts exists"
fi

# 3. Kiểm tra package manager
cd "$FRONTEND"

if [ -f package-lock.json ]; then
    PM=npm
elif [ -f pnpm-lock.yaml ]; then
    PM=pnpm
elif [ -f yarn.lock ]; then
    PM=yarn
else
    PM=npm
fi

# 4. Cài dependencies nếu thiếu
if [ ! -d node_modules ]; then
    echo "Installing dependencies..."
    case "$PM" in
        npm) npm install ;;
        pnpm) pnpm install ;;
        yarn) yarn install ;;
    esac
fi

# 5. TypeScript check
echo "=== TYPESCRIPT CHECK ==="
if [ -f tsconfig.json ]; then
    npx tsc --noEmit || echo "TYPESCRIPT ERRORS FOUND"
fi

# 6. Build
echo "=== BUILD CHECK ==="
node -e "process.exit(require('./package.json').scripts?.build ? 0 : 1)" 2>/dev/null

if [ $? -eq 0 ]; then
    case "$PM" in
        npm) npm run build ;;
        pnpm) pnpm run build ;;
        yarn) yarn build ;;
    esac
else
    echo "No build script found"
fi

echo "=== REPAIR FINISHED ==="
echo "Log: $LOG"
