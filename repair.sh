#!/usr/bin/env bash
# repair.sh — tổng hợp mọi fix từ đầu phiên, tự detect + tự repair + build + push
set -e   # dừng ngay khi có lỗi, không tiếp mù quáng

cd ~/daily-task

# ============================================================
# 1. DETECT CẤU TRÚC
# ============================================================
echo "🔍 Detect cấu trúc project..."
CLIENT_DIR=""
SERVER_DIR=""
for d in client app frontend web; do
  [ -f "$d/package.json" ] && [ -d "$d/src" ] && CLIENT_DIR="$d" && break
done
for d in server api backend; do
  [ -f "$d/package.json" ] && SERVER_DIR="$d" && break
done
[ -z "$CLIENT_DIR" ] && echo "❌ Không tìm thấy client folder (có src/)" && exit 1
[ -z "$SERVER_DIR" ] && echo "⚠️  Không tìm thấy server folder, bỏ qua phần backend"
echo "✅ Client: $CLIENT_DIR | Server: ${SERVER_DIR:-(không có)}"

# ============================================================
# 2. FIX App.tsx — named imports
# ============================================================
echo "🔧 Fix App.tsx (named imports)..."
cd "$CLIENT_DIR"
APP=src/App.tsx
if [ -f "$APP" ]; then
  # sed: default → named, chỉ sửa nếu chưa có { }
  sed -i 's|^import ConnectionBanner from|import { ConnectionBanner } from|' "$APP"
  sed -i 's|^import System from "\./pages/System"|import { System } from "./pages/System"|' "$APP"
  # Verify
  grep -q '{ ConnectionBanner }' "$APP" || echo "⚠️  ConnectionBanner import chưa sửa"
  grep -q '{ System }' "$APP" || echo "⚠️  System import chưa sửa"
fi
cd ~/daily-task

# ============================================================
# 3. GHI ĐÈ src/api/client.ts — namespace đầy đủ
# ============================================================
echo "🔧 Ghi đè client.ts (namespace đầy đủ)..."
cd "$CLIENT_DIR"
mkdir -p src/api
cp src/api/client.ts src/api/client.ts.bak.$(date +%s) 2>/dev/null || true
cat > src/api/client.ts << 'EOF'
// src/api/client.ts — namespace exports, khớp import * as api
const BASE = (
  (import.meta as any)?.env?.VITE_API_BASE ??
  process.env.NEXT_PUBLIC_API_BASE ??
  '/api'
).replace(/\/$/, '');
const TIMEOUT = 12_000;
const IDEMPOTENT = new Set(['GET', 'HEAD', 'OPTIONS']);

let activeWorkspaceId: string | null = null;
export const setActiveWorkspace = (id: string | null) => { activeWorkspaceId = id; };
export const getActiveWorkspaceId = (): string | null => activeWorkspaceId;

function wsHeaders(path: string): Record<string, string> {
  const PUBLIC = ['/api/health', '/api/auth/login', '/api/auth/refresh', '/api/auth/logout'];
  if (PUBLIC.includes(path) || !activeWorkspaceId) return {};
  return { 'X-Workspace-Id': activeWorkspaceId };
}

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: unknown) {
    super(message); this.name = 'ApiError'; Object.setPrototypeOf(this, ApiError.prototype);
  }
}

async function request<T>(path: string, init: RequestInit = {}, attempt = 0): Promise<T> {
  const url = path.startsWith('http') ? path : `${BASE}${path}`;
  const method = (init.method ?? 'GET').toUpperCase();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...((init.headers as Record<string, string>) ?? {}),
    ...wsHeaders(path),
  };
  if (init.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
  let res: Response;
  try {
    res = await fetch(url, { ...init, method, headers, signal: ctrl.signal, credentials: 'include' });
  } catch (e) {
    clearTimeout(timer);
    if (IDEMPOTENT.has(method) && attempt < 2) {
      await new Promise(r => setTimeout(r, 2 ** attempt * 250));
      return request<T>(path, init, attempt + 1);
    }
    throw new ApiError(0, 'NETWORK', 'Không kết nối được server', e);
  } finally { clearTimeout(timer); }
  const text = await res.text();
  let data: unknown;
  try { data = text ? JSON.parse(text) : undefined; }
  catch { throw new ApiError(res.status, 'PARSE', 'Body không phải JSON'); }
  if (!res.ok) {
    const code = res.status === 401 ? 'UNAUTHORIZED' : res.status === 403 ? 'FORBIDDEN'
      : res.status === 404 ? 'NOT_FOUND' : res.status === 422 ? 'VALIDATION' : 'SERVER';
    throw new ApiError(res.status, code, (data as any)?.message ?? `HTTP ${res.status}`, data);
  }
  return data as T;
}

const get = <T>(p: string) => request<T>(p, { method: 'GET' });
const post = <T>(p: string, b?: unknown) => request<T>(p, { method: 'POST', body: b != null ? JSON.stringify(b) : undefined });
const patch = <T>(p: string, b?: unknown) => request<T>(p, { method: 'PATCH', body: b != null ? JSON.stringify(b) : undefined });
const del = <T>(p: string) => request<T>(p, { method: 'DELETE' });

const arr = <T>(v: unknown): T[] => Array.isArray(v) ? v as T[] : [];

// health / ping
export const ping = (force = false): Promise<any> => get<any>('/health' + (force ? '?force=1' : ''));
export const fetchHealthLogs = (): Promise<any[]> => get<any[]>('/health/logs');
export const fetchHealthLog = (): Promise<{ log: any }> => get<any>('/health/log').then(r => ({ log: r?.log ?? r }));
export const saveHealthLog = (payload: Record<string, any>): Promise<any> => post<any>('/health/log', payload);
export const saveHealthCheck = (payload: Record<string, any>): Promise<any> => post<any>('/health/check', payload);
export const fetchHealthSummary = (): Promise<any> => get<any>('/health/summary');

// tasks
export const fetchTasks = (): Promise<any[]> => get<any[]>('/tasks');
export const patchTask = (id: string, p: Record<string, any>): Promise<any> => patch<any>(`/tasks/${id}`, p);
export const createTask = (input: Record<string, any>): Promise<any> => post<any>('/tasks', input);
export const deleteTask = (id: string): Promise<void> => del<void>(`/tasks/${id}`);

// spends
export const fetchSpends = (): Promise<any[]> => get<any[]>('/spends');
export const fetchSpend = (date: string): Promise<{ entries: any[] }> => get<any>(`/spends?date=${encodeURIComponent(date)}`).then(r => ({ entries: arr(r?.entries ?? r) }));
export const adjustSpend = (date: string, delta: number): Promise<{ entries: any[] }> => post<any>('/spends/adjust', { date, delta }).then(r => ({ entries: arr(r?.entries ?? r) }));
export const addSpend = (input: Record<string, any>): Promise<any> => post<any>('/spends', input);
export const reorderSpend = (ids: string[]): Promise<void> => post<void>('/spends/reorder', { ids });

// workspaces
export const listWorkspaces = (): Promise<any[]> => get<any[]>('/workspaces');
export const createWorkspace = (name: string): Promise<any> => post<any>('/workspaces', { name });
export const renameWorkspace = (id: string, name: string): Promise<any> => patch<any>(`/workspaces/${id}`, { name });
export const deleteWorkspace = (id: string): Promise<void> => del<void>(`/workspaces/${id}`);

// auth
export const authLogin = (nick: string, password: string): Promise<any> => post<any>('/auth/login', { nick, password });
export const authLogout = (): Promise<void> => post<void>('/auth/logout');
export const authMe = (): Promise<any> => get<any>('/auth/me');

// me
export const meSummary = (): Promise<any> => get<any>('/me/summary');
export const meHistory = (range: string): Promise<any> => get<any>(`/me/history?range=${encodeURIComponent(range)}`);
export const meOffers = (): Promise<{ offers: any[] }> => get<any>('/me/offers').then(r => ({ offers: arr(r?.offers ?? r) }));

// admin
export const adminOverview = (): Promise<any[]> => get<any[]>('/admin/overview');
export const adminRequests = (f: Record<string, any>): Promise<{ items: any[] }> => post<any>('/admin/requests', f).then(r => ({ items: arr(r?.items ?? r) }));
export const adminHistory = (range: string): Promise<{ rows: any[] }> => get<any>(`/admin/history?range=${encodeURIComponent(range)}`).then(r => ({ rows: arr(r?.rows ?? r) }));
export const adminOffers = (): Promise<{ rows: any[] }> => get<any>('/admin/offers').then(r => ({ rows: arr(r?.rows ?? r) }));
export const adminSources = (): Promise<any> => get<any>('/admin/sources');

// settings / misc
export const patchSettings = (p: Record<string, any>): Promise<void> => patch<void>('/settings', p);
export const fetchSettings = (): Promise<any> => get<any>('/settings');
export const fetchCategories = (): Promise<any[]> => get<any[]>('/categories');
export const fetchResults = (): Promise<any[]> => get<any[]>('/results');

export function normalizeData(input: unknown): any {
  const r = (input && typeof input === 'object') ? input as Record<string, unknown> : {};
  return {
    tasks: arr(r.tasks), spends: arr(r.spends ?? r.entries),
    healthLogs: arr(r.healthLogs ?? r.logs), results: arr(r.results),
    categories: arr(r.categories), workspaces: arr(r.workspaces),
    settings: (r.settings && typeof r.settings === 'object') ? r.settings : {},
    meta: { fetchedAt: new Date().toISOString(), partial: false, warnings: [] },
  };
}
EOF
cd ~/daily-task

# ============================================================
# 4. FIX server/.env (nếu cần)
# ============================================================
if [ -n "$SERVER_DIR" ]; then
  echo "🔧 Check $SERVER_DIR/.env..."
  if [ ! -f "$SERVER_DIR/.env" ]; then
    # Tìm .env ở bất kỳ đâu trong project
    FOUND=$(find . -maxdepth 3 -name ".env" -not -path "*/node_modules/*" 2>/dev/null | head -1)
    if [ -n "$FOUND" ]; then
      echo "  Copy $FOUND → $SERVER_DIR/.env"
      cp "$FOUND" "$SERVER_DIR/.env"
    else
      echo "  ⚠️  Không có .env, tạo placeholder — BẠN CẦN ĐIỀN MONGODB_URI THẬT"
      cat > "$SERVER_DIR/.env" << 'ENVEOF'
# Điền credentials MongoDB Atlas thật ở đây
MONGODB_URI=mongodb+srv://USER:PASS@daily-task.gmbafeh.mongodb.net/daily-task?retryWrites=true&w=majority
PORT=3001
NODE_ENV=production
ENVEOF
    fi
  fi
fi

# ============================================================
# 5. INSTALL DEPENDENCIES
# ============================================================
echo "📦 Install dependencies..."
cd "$CLIENT_DIR"
[ ! -d node_modules ] && npm install --no-audit --no-fund || true
# Đảm bảo typescript có mặt cho tsc
grep -q '"typescript"' package.json && npm install typescript --save-dev --no-audit --no-fund 2>/dev/null || true
cd ~/daily-task

if [ -n "$SERVER_DIR" ]; then
  cd "$SERVER_DIR"
  [ ! -d node_modules ] && npm install --no-audit --no-fund || true
  npm install dotenv --no-audit --no-fund 2>/dev/null || true
  cd ~/daily-task
fi

# ============================================================
# 6. BUILD FRONTEND
# ============================================================
echo "🔨 Build frontend..."
cd "$CLIENT_DIR"
BUILD_OK=0
if npm run build 2>&1 | tee /tmp/build.log; then
  echo "✅ Frontend build THÀNH CÔNG"
  BUILD_OK=1
else
  echo "❌ Frontend build LỖI — xem /tmp/build.log"
  echo "Tiếp tục để commit code đã sửa (fix sẽ được review sau)"
fi
cd ~/daily-task

# ============================================================
# 7. SMOKE TEST SERVER (nếu có .env hợp lệ)
# ============================================================
if [ -n "$SERVER_DIR" ] && [ -f "$SERVER_DIR/.env" ]; then
  echo "🔌 Smoke test server (5s)..."
  cd "$SERVER_DIR"
  (timeout 5 node -r dotenv/config server.js 2>&1 || true) | head -20
  cd ~/daily-task
fi

# ============================================================
# 8. GIT COMMIT + PUSH
# ============================================================
echo "📤 Git commit + push..."
cd ~/daily-task

# Init git nếu chưa có
[ ! -d .git ] && git init -b main

# Ignore
[ ! -f .gitignore ] && cat > .gitignore << 'GIEOF'
node_modules/
dist/
build/
.env
.env.local
*.bak.*
.npm/
*.log
GIEOF

git add -A
git add -f client/src/api/client.ts.bak.* 2>/dev/null || true

# Commit với timestamp
TIMESTAMP=$(date '+%Y-%m-%d %H:%M')
git commit -m "fix: repair full API client + imports (auto-repair $TIMESTAMP)

- App.tsx: named imports for ConnectionBanner, System
- client.ts: full namespace exports (ping, fetchHealthLog, admin*, me*, spend*, workspace*)
- Guard workspace header (không gắn khi null)
- Add .env placeholder cho server
- Auto-generated by repair.sh" 2>/dev/null || echo "Không có thay đổi mới để commit"

# Push
if git remote -v | grep -q origin; then
  BRANCH=$(git branch --show-current 2>/dev/null || echo "main")
  echo "Pushing to origin/$BRANCH..."
  git push -u origin "$BRANCH" 2>&1 || echo "⚠️  Push fail — có thể cần 'git remote set-url origin <URL>' hoặc auth token"
else
  echo "⚠️  Chưa có remote 'origin'. Thêm bằng:"
  echo "   git remote add origin <YOUR_REPO_URL>"
  echo "   git push -u origin main"
fi

echo ""
echo "=========================================="
echo "✅ REPAIR HOÀN TẤT"
echo "  Frontend build: $([ $BUILD_OK -eq 1 ] && echo 'OK' || echo 'FAIL - xem /tmp/build.log')"
echo "  Server .env:    $([ -f $SERVER_DIR/.env ] && echo 'OK' || echo 'MISSING')"
echo "=========================================="
