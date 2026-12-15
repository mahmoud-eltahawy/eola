#!/usr/bin/env bash
# Lighthouse gate: build, serve dist, audit, and fail under 95 in any category.
# Needs Chromium (bunx playwright install chromium) and lighthouse (devDependency).
set -euo pipefail
PORT=${PORT:-4173}
URL="http://127.0.0.1:${PORT}/"
REPORT=/tmp/la-lighthouse
RUNS=5

CHROME=${CHROME_PATH:-$(ls -d "$HOME"/.cache/ms-playwright/chromium-*/chrome-linux64/chrome 2>/dev/null | tail -n 1)}
if [ -z "${CHROME:-}" ]; then
  echo "lighthouse: no Chromium found; run 'bunx playwright install chromium'" >&2
  exit 1
fi

bun run build >/dev/null
bunx vite preview --host 127.0.0.1 --port "$PORT" >/tmp/la-lighthouse-preview.log 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for _ in $(seq 1 100); do
  if curl -sf "$URL" >/dev/null; then break; fi
  sleep 0.1
done

# Headless software rendering is noisy: take the median of several runs.
reports=()
for i in $(seq 1 "$RUNS"); do
  CHROME_PATH="$CHROME" bunx lighthouse "$URL" \
    --only-categories=accessibility,performance,best-practices,seo \
    --output=json --output-path="$REPORT-$i.json" \
    --chrome-flags="--headless=new --no-sandbox" --quiet || true
  if [ ! -f "$REPORT-$i.json" ]; then
    echo "lighthouse: run $i produced no report" >&2
    exit 1
  fi
  reports+=("$REPORT-$i.json")
done

python3 - "${reports[@]}" <<'PY'
import json, statistics, sys
runs = [json.load(open(path)) for path in sys.argv[1:]]
bad = []
for name in runs[0].get("categories", {}):
    scores = [(run["categories"][name].get("score") or 0) for run in runs]
    median = statistics.median(scores)
    shown = ", ".join(str(round(s * 100)) for s in scores)
    print(f"{name}: {round(median * 100)} (median of {shown})")
    if median < 0.95:
        bad.append(name)
if bad:
    print(f"lighthouse: median below 95 in {', '.join(bad)}", file=sys.stderr)
    sys.exit(1)
PY
