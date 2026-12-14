#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
jar=${FIRESTORE_EMULATOR_JAR:?Set FIRESTORE_EMULATOR_JAR to the official Firestore emulator jar}
tmp=$(mktemp -d)
java -jar "$jar" --host 127.0.0.1 --port 8184 --project_id demo-sleutelstad --rules school/firestore.rules >"$tmp/firestore.log" 2>&1 &
emu=$!
server=""
cleanup(){ if [[ -n "$server" ]]; then kill "$server" 2>/dev/null || true; fi; kill "$emu" 2>/dev/null || true; }
trap cleanup EXIT
for i in {1..100}; do if grep -q 'Dev App Server is now running' "$tmp/firestore.log"; then break; fi; kill -0 "$emu" || { cat "$tmp/firestore.log"; exit 1; }; sleep .1; done
grep -q 'Dev App Server is now running' "$tmp/firestore.log" || { cat "$tmp/firestore.log"; exit 1; }
SLEUTELSTAD_RUN_FIRESTORE=1 node --test school/*.test.mjs
if [[ -n "${CHROMIUM_PATH:-}" ]]; then
 node school/server.mjs & server=$!
 for i in {1..50}; do if curl -fsS http://127.0.0.1:18770/school/ > /dev/null 2>&1; then break; fi; sleep .1; done
 python tooling/verify-vlieger.py "$CHROMIUM_PATH" "${SLEUTELSTAD_SCREEN_DIR:-$tmp}"
 python tooling/verify-math-lesson.py "$CHROMIUM_PATH" "${SLEUTELSTAD_SCREEN_DIR:-$tmp}"
fi
