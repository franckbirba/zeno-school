#!/bin/bash
# Setup GitHub labels for Zeno team workflow
# Run: brew install gh && gh auth login && bash scripts/setup-github-labels.sh

set -e

echo "Creating role labels..."
gh label create "role/backend" --color "0E8A16" --description "Assigned to Backend Developer" --force
gh label create "role/fullstack" --color "1D76DB" --description "Assigned to Fullstack Developer" --force
gh label create "role/designer" --color "D4C5F9" --description "Assigned to UX/UI Designer" --force
gh label create "role/qa" --color "FBCA04" --description "Assigned to QA Engineer" --force
gh label create "role/devops" --color "5319E7" --description "Assigned to DevOps Engineer" --force
gh label create "role/cybersec" --color "B60205" --description "Assigned to Cybersecurity Analyst" --force
gh label create "role/architect" --color "006B75" --description "Assigned to Solution Architect" --force

echo "Creating priority labels..."
gh label create "priority/p0" --color "D93F0B" --description "Blocker — fix NOW" --force
gh label create "priority/p1" --color "E99695" --description "High — current sprint" --force
gh label create "priority/p2" --color "FEF2C0" --description "Medium — next sprint" --force
gh label create "priority/p3" --color "C2E0C6" --description "Low — backlog" --force

echo "Creating type labels..."
gh label create "type/feature" --color "0075CA" --description "New feature" --force
gh label create "type/bug" --color "D73A4A" --description "Bug fix" --force
gh label create "type/refactor" --color "CFD3D7" --description "Code refactoring" --force
gh label create "type/test" --color "BFD4F2" --description "Testing" --force
gh label create "type/docs" --color "0075CA" --description "Documentation" --force
gh label create "type/infra" --color "5319E7" --description "Infrastructure" --force
gh label create "type/security" --color "B60205" --description "Security" --force

echo "Creating module labels..."
gh label create "module/admissions" --color "EDEDED" --description "Admissions module" --force
gh label create "module/pedagogy" --color "EDEDED" --description "Pedagogy module" --force
gh label create "module/finance" --color "EDEDED" --description "Finance module" --force
gh label create "module/career" --color "EDEDED" --description "Career module" --force
gh label create "module/campus" --color "EDEDED" --description "Campus module" --force
gh label create "module/auth" --color "EDEDED" --description "Authentication module" --force
gh label create "module/dashboard" --color "EDEDED" --description "Dashboard module" --force
gh label create "module/crm" --color "EDEDED" --description "CRM module" --force
gh label create "module/settings" --color "EDEDED" --description "Settings module" --force
gh label create "module/core" --color "EDEDED" --description "Core/shared module" --force
gh label create "module/marketing" --color "EDEDED" --description "Marketing module" --force

echo "Creating devtool/team workflow labels..."
gh label create "bug" --color "d73a4a" --description "Bug report from devtool" --force
gh label create "feature" --color "6366f1" --description "Feature request from devtool" --force
gh label create "priority-low" --color "0e8a16" --description "Visual or cosmetic issue" --force
gh label create "priority-medium" --color "fbca04" --description "Functional issue, no crash" --force
gh label create "priority-high" --color "d93f0b" --description "Crash or data loss" --force
gh label create "priority-critical" --color "b60205" --description "Security or blocking issue" --force
gh label create "in-progress" --color "1d76db" --description "Claimed by a worker" --force
gh label create "done" --color "0e8a16" --description "PR opened, awaiting review" --force
gh label create "escalated" --color "e4e669" --description "3 attempts failed, needs human input" --force

echo "Done! All labels created."
