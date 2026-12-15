#!/usr/bin/env bash
# Course navigation and recommendation behaviour in Playwright Chromium.
set -euo pipefail
PORT=${PORT:-4177}
BASE="http://127.0.0.1:${PORT}"

bun run build >/dev/null
bunx vite preview --host 127.0.0.1 --port "$PORT" >/tmp/la-courses-preview.log 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for _ in $(seq 1 100); do
  if curl -sf "${BASE}/" >/dev/null; then break; fi
  sleep 0.1
done

COURSES_BASE="$BASE" bun run scripts/courses.ts
