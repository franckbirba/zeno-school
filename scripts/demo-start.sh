#!/usr/bin/env bash
# scripts/demo-start.sh — Open 3 browser windows for the cinematic demo
#
# Usage:
#   ./scripts/demo-start.sh          # Uses default localhost:5173
#   ./scripts/demo-start.sh <url>    # Custom base URL
#
# Requirements:
# - Google Chrome installed
# - Dev server running (npm run dev)
# - macOS (uses `open` command + AppleScript for window positioning)

APP_URL="${1:-http://localhost:5173/app}"

echo "🎬 Zeno Demo Director"
echo "====================="
echo ""
echo "Opening 3 browser windows for cinematic demo..."
echo "Base URL: $APP_URL"
echo ""

# Detect screen resolution for positioning
SCREEN_WIDTH=$(system_profiler SPDisplaysDataType 2>/dev/null | grep Resolution | head -1 | awk '{print $2}')
SCREEN_WIDTH=${SCREEN_WIDTH:-1920}
WINDOW_WIDTH=$((SCREEN_WIDTH / 3))
WINDOW_HEIGHT=900

echo "Screen width: ${SCREEN_WIDTH}px"
echo "Window size: ${WINDOW_WIDTH}x${WINDOW_HEIGHT}px"
echo ""

# Open 3 Chrome windows with demo params
echo "🎓 Opening Admission window (left)..."
open -na "Google Chrome" --args --new-window "${APP_URL}/login?demo=admission"

sleep 1

echo "👩‍🎓 Opening Student window (center)..."
open -na "Google Chrome" --args --new-window "${APP_URL}/login?demo=student"

sleep 1

echo "👨‍👩‍👧 Opening Parent window (center-right)..."
open -na "Google Chrome" --args --new-window "${APP_URL}/login?demo=parent"

sleep 2

# Position windows using AppleScript (macOS)
echo ""
echo "📐 Positioning windows..."
osascript <<EOF
tell application "Google Chrome"
  set windowList to every window
  set windowCount to count of windowList

  -- Position the last 3 windows (the ones we just opened)
  if windowCount >= 3 then
    -- Window 1: Admission (left third)
    set bounds of window 1 to {0, 0, ${WINDOW_WIDTH}, ${WINDOW_HEIGHT}}

    -- Window 2: Student (center third)
    set bounds of window 2 to {${WINDOW_WIDTH}, 0, $((WINDOW_WIDTH * 2)), ${WINDOW_HEIGHT}}

    -- Window 3: Parent (right third)
    set bounds of window 3 to {$((WINDOW_WIDTH * 2)), 0, $((WINDOW_WIDTH * 3)), ${WINDOW_HEIGHT}}
  end if
end tell
EOF

echo ""
echo "✅ Demo windows ready!"
echo ""
echo "Instructions:"
echo "  1. Start OBS/QuickTime screen recording"
echo "  2. Click Play (▶) in any window to start the demo"
echo "  3. All 3 windows sync via BroadcastChannel"
echo "  4. Demo runs ~5 minutes across 6 acts"
echo "  5. Stop recording when done"
echo ""
echo "Controls:"
echo "  ▶/⏸  Play/Pause the demo"
echo "  ⏭    Skip to next act"
