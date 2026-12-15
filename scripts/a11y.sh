#!/usr/bin/env bash
# axe-core over the chapter page, the quiz dialog and the overview, in Playwright Chromium.
set -euo pipefail
PORT=${PORT:-4175}
BASE="http://127.0.0.1:${PORT}"

bun run build >/dev/null
bunx vite preview --host 127.0.0.1 --port "$PORT" >/tmp/la-a11y-preview.log 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for _ in $(seq 1 100); do
  if curl -sf "${BASE}/" >/dev/null; then break; fi
  sleep 0.1
done

A11Y_BASE="$BASE" bun run scripts/a11y.ts
