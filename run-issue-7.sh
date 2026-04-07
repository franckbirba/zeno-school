#!/bin/bash
set -e

cd /Users/franckbirba/Documents/AEIG/zeno/files/epitech-school-app

# Clean up worktrees
rm -rf .worktrees
git worktree prune

# Create branch
git checkout main 2>/dev/null || true
git branch -D issue-7 2>/dev/null || true
git checkout -b issue-7

# Lint
npm run lint 2>&1 | tail -20

# Stage only changed files
git add src/pages/portals/alumni/Dashboard.jsx src/pages/portals/alumni/Profile.jsx src/pages/portals/alumni/Career.jsx src/pages/portals/alumni/Experiences.jsx src/pages/portals/alumni/Network.jsx

# Commit
git commit -m "$(cat <<'EOF'
Fix alumni portal: dashboard, career matching, and mentoring (#7)

- Guard handleToggleJobSearch against null profile to prevent crash
- Sync full profile state from API response on toggle
- Add optional chaining on career offers data to prevent null crash
- Fix useEffect dependency arrays across all 5 alumni portal pages
- Ensure Network mentors filter button stays in sync via proper deps

Co-Authored-By: Claude Opus 4.6 (1M context) <noreply@anthropic.com>
EOF
)"

# Push
git push -u origin issue-7

# Create PR
gh pr create --repo EpitechAfrik/Zeno --title "Fixes #7: Bug: Alumni portal — verify dashboard, career matching, and mentoring work" --body "$(cat <<'EOF'
## Summary
- Guard `handleToggleJobSearch` against null profile to prevent runtime crash
- Sync full profile state from API response (not just one field) on job search toggle
- Add optional chaining on career offers data to prevent null access crash
- Fix React `useEffect` dependency arrays across all 5 alumni portal pages (Dashboard, Profile, Career, Experiences, Network)
- Ensure Network page's Mentors filter button in Header stays in sync via proper deps

Closes #7

## Test plan
- [ ] Dashboard loads with correct alumni data
- [ ] Profile editing saves correctly
- [ ] Career page shows filtered job offers
- [ ] Mentor toggle works
- [ ] Network page shows other alumni

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"

echo "Done! Cleaning up script..."
rm -f run-issue-7.sh
