#!/usr/bin/env bash
# scripts/zeno-start.sh — Launch Zeno AI Team in a tmux session
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

SESSION="zeno"

# Check dependencies
command -v tmux >/dev/null 2>&1 || { echo "Error: tmux is required. Install with: brew install tmux"; exit 1; }
command -v gh >/dev/null 2>&1 || { echo "Error: gh CLI is required. Install with: brew install gh"; exit 1; }
command -v claude >/dev/null 2>&1 || { echo "Error: claude CLI is required."; exit 1; }
command -v node >/dev/null 2>&1 || { echo "Error: node is required."; exit 1; }

# Check if session already exists
if tmux has-session -t "$SESSION" 2>/dev/null; then
  echo "Zeno team is already running. Attach with: tmux attach -t $SESSION"
  exit 0
fi

# Create tmux session with orchestrator window
tmux new-session -d -s "$SESSION" -n orchestrator -c "$ROOT"
tmux send-keys -t "$SESSION:orchestrator" "node scripts/team-runner.js" C-m

# Create a log window
tmux new-window -t "$SESSION" -n logs -c "$ROOT"
tmux send-keys -t "$SESSION:logs" "tail -f scripts/team.log 2>/dev/null || echo 'Waiting for logs...'" C-m

echo ""
echo "  Zeno AI Team started!"
echo ""
echo "  Orchestrator: http://localhost:3333"
echo "  Status:       http://localhost:3333/status"
echo ""
echo "  Attach: tmux attach -t zeno"
echo "  Stop:   scripts/zeno-stop.sh"
echo ""
