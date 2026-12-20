#!/data/data/com.termux/files/usr/bin/bash
set -e

FILE="$HOME/daily-task/client/src/components/tasks/TaskForm.tsx"

if [ ! -f "$FILE" ]; then
  echo "ERROR: Không tìm thấy $FILE"
  exit 1
fi

cp "$FILE" "$FILE.backup"

perl -0pi -e '
s/import \{ useState \} from "react";/import { useState } from "react";\nimport type { ReactNode } from "react";/
' "$FILE"

perl -0pi -e '
s/  const Field = \(\{ label, children \}: any\) => <label className="block text-xs text-gray-500 mb-2">\{label\}\{children\}<\/label>;\n//;
' "$FILE"

perl -0pi -e '
s/export default function TaskForm\(\) \{/type FieldProps = {\n  label: string;\n  children: ReactNode;\n};\n\nfunction Field({ label, children }: FieldProps) {\n  return (\n    <label className="block text-xs text-gray-500 mb-2">\n      {label}\n      {children}\n    <\/label>\n  );\n}\n\nexport default function TaskForm() {/
' "$FILE"

if grep -q 'const Field =' "$FILE"; then
  echo "ERROR: Field vẫn nằm trong component"
  cp "$FILE.backup" "$FILE"
  exit 1
fi

echo "SUCCESS: Field đã được chuyển ra ngoài."

cd "$HOME/daily-task/client"

npx tsc -p tsconfig.app.json --noEmit
npm run build

echo "=== REPAIR V2 COMPLETE ==="
