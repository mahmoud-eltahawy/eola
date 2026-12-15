#!/usr/bin/env bash
# True keyboard-only e2e: build, serve, and drive with Playwright using only Tab/Enter.
set -euo pipefail
PORT=${PORT:-4174}
URL="http://127.0.0.1:${PORT}/?chapter=ch01"

bun run build >/dev/null
bunx vite preview --host 127.0.0.1 --port "$PORT" >/tmp/la-keyboard-preview.log 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for _ in $(seq 1 100); do
  if curl -sf "http://127.0.0.1:${PORT}/" >/dev/null; then break; fi
  sleep 0.1
done

KEYBOARD_URL="$URL" bun run scripts/keyboard.ts
