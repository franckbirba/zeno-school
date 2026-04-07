#!/usr/bin/env bash
# scripts/zeno-stop.sh — Gracefully stop Zeno AI Team
set -euo pipefail

SESSION="zeno"

if ! tmux has-session -t "$SESSION" 2>/dev/null; then
  echo "Zeno team is not running."
  exit 0
fi

echo "Stopping Zeno AI Team..."

# Send SIGTERM to orchestrator (it handles graceful worker shutdown)
tmux send-keys -t "$SESSION:orchestrator" C-c
sleep 2

# Wait up to 60 seconds for clean shutdown
for i in $(seq 1 60); do
  if ! tmux has-session -t "$SESSION" 2>/dev/null; then
    echo "Zeno team stopped cleanly."
    exit 0
  fi
  sleep 1
done

# Force kill if still running
echo "Force-killing remaining processes..."
tmux kill-session -t "$SESSION" 2>/dev/null || true
echo "Zeno team stopped."
