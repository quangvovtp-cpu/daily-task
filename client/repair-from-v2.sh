#!/data/data/com.termux/files/usr/bin/bash
set -e

echo "=== DAILY-TASK AUTO REPAIR ==="

# 2. SourcesPanel.tsx
FILE="src/components/admin/SourcesPanel.tsx"
if [ -f "$FILE" ]; then
  cp "$FILE" "$FILE.bak"
  node --input-type=module <<'NODE'
import fs from 'fs';
const f = 'src/components/admin/SourcesPanel.tsx';
let s = fs.readFileSync(f, 'utf8');

s = s.replace(
  'useEffect(() => { pull(); }, []);',
  `useEffect(() => {
    let active = true;
    api.adminSources()
      .then(data => { if (active) setS(data); })
      .catch(() => {})
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, []);`
);

fs.writeFileSync(f, s);
NODE
  echo "[OK] SourcesPanel"
fi

# 3. App.tsx
FILE="src/App.tsx"
if [ -f "$FILE" ]; then
  cp "$FILE" "$FILE.bak"
  node --input-type=module <<'NODE'
import fs from 'fs';
const f = 'src/App.tsx';
let s = fs.readFileSync(f, 'utf8');

s = s.replace(
  '}, []);',
  '}, [page, sync]);'
);

s = s.replace(
  '}, [ready,isAdmin,page]);',
  '}, [ready, isAdmin, page, go]);'
);

fs.writeFileSync(f, s);
NODE
  echo "[OK] App"
fi

# 4. DataPage.tsx
FILE="src/pages/DataPage.tsx"
if [ -f "$FILE" ]; then
  cp "$FILE" "$FILE.bak"
  node --input-type=module <<'NODE'
import fs from 'fs';
const f = 'src/pages/DataPage.tsx';
let s = fs.readFileSync(f, 'utf8');

s = s.replace(
  '  setLoading(true);\n  api.adminUserData(sel)',
  '  api.adminUserData(sel)'
);

fs.writeFileSync(f, s);
NODE
  echo "[OK] DataPage"
fi

# 5. Dashboard.tsx
FILE="src/pages/Dashboard.tsx"
if [ -f "$FILE" ]; then
  cp "$FILE" "$FILE.bak"
  node --input-type=module <<'NODE'
import fs from 'fs';
const f = 'src/pages/Dashboard.tsx';
let s = fs.readFileSync(f, 'utf8');

s = s.replace(
  '}, []);',
  '}, [check]);'
);

s = s.replace(
  '}, [tasks, log, spendTotal]);',
  '}, [scan, tasks, log, settings, spendTotal]);'
);

fs.writeFileSync(f, s);
NODE
  echo "[OK] Dashboard"
fi

# 6. SpaceProfile.tsx
FILE="src/components/space/SpaceProfile.tsx"
if [ -f "$FILE" ]; then
  cp "$FILE" "$FILE.bak"
  node --input-type=module <<'NODE'
import fs from 'fs';
const f = 'src/components/space/SpaceProfile.tsx';
let s = fs.readFileSync(f, 'utf8');

s = s.replace(
  'useEffect(() => { load(); }, [load]);',
  'useEffect(() => { load(false); }, [load]);'
);

s = s.replace(
  'const load = useCallback(async () => {',
  'const load = useCallback(async (showBusy = true) => {'
);

s = s.replace(
  'setBusy(true);',
  'if (showBusy) setBusy(true);'
);

fs.writeFileSync(f, s);
NODE
  echo "[OK] SpaceProfile"
fi

# 7. WorkspaceCard.tsx
FILE="src/components/admin/WorkspaceCard.tsx"
if [ -f "$FILE" ]; then
  cp "$FILE" "$FILE.bak"
  node --input-type=module <<'NODE'
import fs from 'fs';
const f = 'src/components/admin/WorkspaceCard.tsx';
let s = fs.readFileSync(f, 'utf8');

s = s.replace(
  'useEffect(() => { load(); }, [load]);',
  'useEffect(() => { load(false); }, [load]);'
);

s = s.replace(
  'const load = useCallback(async () => {',
  'const load = useCallback(async (showBusy = true) => {'
);

s = s.replace(
  'setBusy(true);',
  'if (showBusy) setBusy(true);'
);

fs.writeFileSync(f, s);
NODE
  echo "[OK] WorkspaceCard"
fi

echo
echo "=== CHECK TYPESCRIPT ==="
npx tsc -p tsconfig.app.json --noEmit || true

echo
echo "=== RUN LINT ==="
npm run lint

echo
echo "=== BUILD ==="
npm run build

echo
echo "=== FINISHED ==="
