#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

FILE="$HOME/daily-task/client/src/components/tasks/TaskForm.tsx"

if [ ! -f "$FILE" ]; then
  echo "ERROR: Không tìm thấy TaskForm.tsx"
  exit 1
fi

cp "$FILE" "$FILE.bak.$(date +%Y%m%d-%H%M%S)"

python - "$FILE" <<'PY'
from pathlib import Path
import sys

p = Path(sys.argv[1])
s = p.read_text()

old_import = 'import { useState } from "react";'
new_import = old_import + '\nimport type { ReactNode } from "react";'

old_field = '  const Field = ({ label, children }: any) => <label className="block text-xs text-gray-500 mb-2">{label}{children}</label>;'

new_field = """
type FieldProps = {
  label: string;
  children: ReactNode;
};

function Field({ label, children }: FieldProps) {
  return (
    <label className="block text-xs text-gray-500 mb-2">
      {label}
      {children}
    </label>
  );
}

"""

if old_import not in s or old_field not in s:
    raise SystemExit("ERROR: Cấu trúc file khác dự kiến. Đã giữ nguyên file.")

s = s.replace(old_import, new_import, 1)
s = s.replace(old_field, "", 1)

marker = "export default function TaskForm() {"

if marker not in s:
    raise SystemExit("ERROR: Không tìm thấy TaskForm.")

s = s.replace(marker, new_field + marker, 1)

p.write_text(s)
print("SUCCESS: Field đã được chuyển ra ngoài TaskForm.")
PY

cd ~/daily-task/client

echo "=== TYPESCRIPT ==="
npx tsc -p tsconfig.app.json --noEmit

echo "=== BUILD ==="
npm run build

echo "=== REPAIR COMPLETE ==="
