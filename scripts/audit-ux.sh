#!/usr/bin/env bash
# ============================================
# UX Design Guidelines Audit Script
# ============================================
# Scans src/pages/ for design guideline violations.
#
# Usage:
#   bash scripts/audit-ux.sh                        # Full codebase scan
#   bash scripts/audit-ux.sh admissions             # Scan module (src/pages/admissions/)
#   bash scripts/audit-ux.sh finance/PaymentForm.jsx # Scan single file
#   make audit-ux                                   # Full scan via Make
#   make audit-ux SCOPE=admissions                  # Module scan via Make
#   make audit-ux SCOPE=finance/PaymentForm.jsx     # File scan via Make
# ============================================

set -euo pipefail

RED='\033[0;31m'
YELLOW='\033[0;33m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

# Change to project root
cd "$(dirname "$0")/.."

SCOPE="${1:-}"
TOTAL_VIOLATIONS=0
TOTAL_WARNINGS=0

# Determine search target
if [ -z "$SCOPE" ]; then
  SEARCH_DIR="src/pages"
  SCOPE_LABEL="Full codebase (src/pages/)"
elif [ -f "src/pages/$SCOPE" ]; then
  SEARCH_DIR="src/pages/$SCOPE"
  SCOPE_LABEL="File: src/pages/$SCOPE"
elif [ -d "src/pages/$SCOPE" ]; then
  SEARCH_DIR="src/pages/$SCOPE"
  SCOPE_LABEL="Module: src/pages/$SCOPE/"
else
  echo -e "${RED}Error: '$SCOPE' is not a valid file or directory under src/pages/${NC}"
  echo ""
  echo "Available modules:"
  ls -1 src/pages/ | grep -v '\.' | sed 's/^/  /'
  echo ""
  echo "Usage:"
  echo "  bash scripts/audit-ux.sh                          # Full scan"
  echo "  bash scripts/audit-ux.sh <module>                 # Module scan"
  echo "  bash scripts/audit-ux.sh <module>/File.jsx        # File scan"
  exit 1
fi

echo -e "${BLUE}${BOLD}============================================"
echo "  UX DESIGN GUIDELINES AUDIT"
echo -e "============================================${NC}"
echo -e "${CYAN}  Scope: $SCOPE_LABEL${NC}"
echo ""

# Generic check function — runs rg and reports results
check_pattern() {
  local label="$1"
  local pattern="$2"
  local severity="$3"

  local results
  if [ -f "$SEARCH_DIR" ]; then
    results=$(rg --no-heading -n "$pattern" "$SEARCH_DIR" 2>/dev/null || true)
  else
    results=$(rg --no-heading -n --glob '*.jsx' "$pattern" "$SEARCH_DIR" 2>/dev/null || true)
  fi

  if [ -n "$results" ]; then
    local count
    count=$(echo "$results" | wc -l | tr -d ' ')
    if [ "$severity" = "CRITICAL" ]; then
      echo -e "${RED}${BOLD}[$severity] $label ($count)${NC}"
      TOTAL_VIOLATIONS=$((TOTAL_VIOLATIONS + count))
    elif [ "$severity" = "WARNING" ]; then
      echo -e "${YELLOW}[$severity] $label ($count)${NC}"
      TOTAL_WARNINGS=$((TOTAL_WARNINGS + count))
    else
      echo -e "${BLUE}[$severity] $label ($count)${NC}"
    fi
    echo "$results" | sed 's/^/  /'
    echo ""
  fi
}

# ============================================
# CRITICAL — these must be zero before pushing
# ============================================
echo -e "${BOLD}--- CRITICAL: Browser Dialogs ---${NC}"
echo ""
check_pattern "alert() — use Toast/showToast" \
  '\balert\(' "CRITICAL"
check_pattern "confirm() — use ConfirmDialog/showConfirm" \
  '\bconfirm\(' "CRITICAL"
check_pattern "prompt() — use form input" \
  '\bprompt\(' "CRITICAL"

echo -e "${BOLD}--- CRITICAL: Page Reloads ---${NC}"
echo ""
check_pattern "window.location.reload() — use store re-fetch" \
  'window\.location\.reload' "CRITICAL"

# ============================================
# WARNING — should fix, not blocking
# ============================================
echo -e "${BOLD}--- WARNING: Raw HTML Elements ---${NC}"
echo ""
check_pattern "Raw <button> — use Button/IconButton" \
  '<button' "WARNING"
check_pattern "Raw <table>/<thead>/<tbody> — use DataTable" \
  '<table|<thead|<tbody' "WARNING"
check_pattern "Raw <select> — use Select/SelectField" \
  '<select' "WARNING"
check_pattern "Raw <input> — use Input/InputField" \
  '<input' "WARNING"

echo -e "${BOLD}--- WARNING: Anti-patterns ---${NC}"
echo ""
check_pattern "console.log — remove debug logging" \
  'console\.log\(' "WARNING"
check_pattern "useState for URL state — use useURLTab/useURLSearch/useURLFilter" \
  "useState.*'tab'\\|useState.*\"tab\"\\|useState.*activeTab\\|useState.*currentTab" "WARNING"

# ============================================
# INFO — awareness items
# ============================================
echo -e "${BOLD}--- INFO: Modal Count ---${NC}"
echo ""
if [ -f "$SEARCH_DIR" ]; then
  modal_files=$(rg --no-heading -l '<Modal' "$SEARCH_DIR" 2>/dev/null || true)
else
  modal_files=$(rg --no-heading -l --glob '*.jsx' '<Modal' "$SEARCH_DIR" 2>/dev/null || true)
fi
if [ -n "$modal_files" ]; then
  modal_count=$(echo "$modal_files" | wc -l | tr -d ' ')
  echo -e "${BLUE}[INFO] Files using <Modal>: $modal_count${NC}"
  echo "$modal_files" | sed 's/^/  /'
  echo ""
fi

# ============================================
# SUMMARY
# ============================================
echo -e "${BOLD}============================================"
echo "  AUDIT SUMMARY"
echo -e "============================================${NC}"
echo -e "${CYAN}  Scope: $SCOPE_LABEL${NC}"
echo ""

if [ "$TOTAL_VIOLATIONS" -gt 0 ]; then
  echo -e "${RED}${BOLD}  CRITICAL VIOLATIONS: $TOTAL_VIOLATIONS${NC}"
else
  echo -e "${GREEN}${BOLD}  CRITICAL VIOLATIONS: 0${NC}"
fi

if [ "$TOTAL_WARNINGS" -gt 0 ]; then
  echo -e "${YELLOW}  WARNINGS: $TOTAL_WARNINGS${NC}"
else
  echo -e "${GREEN}  WARNINGS: 0${NC}"
fi

echo ""

if [ "$TOTAL_VIOLATIONS" -gt 0 ]; then
  echo -e "${RED}${BOLD}AUDIT FAILED — fix critical violations before pushing.${NC}"
  exit 1
else
  echo -e "${GREEN}${BOLD}AUDIT PASSED${NC}"
  exit 0
fi
