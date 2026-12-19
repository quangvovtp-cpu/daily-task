#!/usr/bin/env bash
# inject.sh <file> <marker> <mode> [anchor-regex] <code-file>
# marker = chuỗi idempotent (vd "// @add-spend-v2")
# mode: "append" (cuối file) | "after" (sau dòng match anchor) | "before" (trước dòng match)
set -e
FILE="$1"; MARK="$2"; MODE="$3"; ANCHOR="$4"; CODEFILE="$5"
[ -z "$FILE" ] && echo "Usage: bash inject.sh <file> <marker> <mode> [anchor] <code-file>" && exit 1
[ ! -f "$FILE" ] && echo "❌ $FILE not found" && exit 1

# Nếu append, anchor = rỗng, code-file = $4
if [ "$MODE" = "append" ]; then CODEFILE="$ANCHOR"; ANCHOR=""; fi
[ -z "$CODEFILE" ] && echo "❌ thiếu code-file" && exit 1
[ ! -f "$CODEFILE" ] && echo "❌ $CODEFILE not found" && exit 1

# Backup
cp "$FILE" "$FILE.bak.$(date +%s)"

node -e "
const fs=require('fs');
const file='$FILE', mark='$MARK', mode='$MODE', anchor='$ANCHOR', cf='$CODEFILE';
let s=fs.readFileSync(file,'utf8');
const block=fs.readFileSync(cf,'utf8');
if(s.includes(mark)){console.log('already has '+mark+', skip');process.exit(0);}
let out;
if(mode==='append'){out=s.trimEnd()+'\n\n'+block+'\n';}
else{
  const lines=s.split('\n');
  const re=new RegExp(anchor);
  const idx=lines.findIndex(l=>re.test(l));
  if(idx<0){console.log('anchor not found: '+anchor);process.exit(1);}
  const ins=block.split('\n');
  if(mode==='after') lines.splice(idx+1,0,...ins);
  else lines.splice(idx,0,...ins);
  out=lines.join('\n');
}
fs.writeFileSync(file,out);
console.log('OK: '+mode+' @ '+mark);
"

echo "✅ Injected. Verify:"
grep -n "$MARK" "$FILE"
