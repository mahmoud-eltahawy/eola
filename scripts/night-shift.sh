#!/usr/bin/env bash
# Unattended roadmap worker.
#
# Usage:  scripts/night-shift.sh [phase ...]
#         (no phases = 0 1)
#
# Each phase runs in a fresh OpenCode session with the `night` agent, then a local
# `bun run check` gate decides whether the shift continues. Logs: .night-shift/.
# Run it inside tmux/nohup if you plan to leave it for hours.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .night-shift

ROADMAP="${ROADMAP:-docs/perfection-roadmap.md}"
if [ ! -f "$ROADMAP" ]; then
  echo "roadmap not found: $ROADMAP" >&2
  exit 1
fi

if [ "$#" -eq 0 ]; then
  set -- 0 1
fi

for phase in "$@"; do
  log=".night-shift/phase-${phase}.log"
  echo "=== night shift -> phase ${phase} (log: ${log}) ==="
  opencode run --agent night --auto \
    "Implement Phase ${phase} of the roadmap at ${ROADMAP} following your operating rules. Work until every item is done or blocked, verify with bun run check and bun run build, and commit the phase." \
    2>&1 | tee -a "$log"
  if ! bun run check >/dev/null 2>&1; then
    echo "=== bun run check failed after phase ${phase} -> stopping the shift (see ${log}) ===" | tee -a "$log"
    exit 1
  fi
  echo "=== phase ${phase} finished with green checks ==="
done

echo "=== night shift done ==="
