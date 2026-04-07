# Claude Slash Commands — Zeno Team

This document describes all available Claude slash commands (skills) for the Zeno project. These commands are defined in `.claude/commands/` and activate specialized AI agents or workflows.

---

## Team Role Commands

These commands activate a specialized AI persona for a specific role on the Zeno development team. Each agent knows the codebase, stack, and conventions in depth.

### `/architect`

**Role**: Solution Architect (codename: ARCH)

**Purpose**: System design, API contract definition, data model design, and architecture review. Use before writing code for any non-trivial feature.

**When to use**:
- Designing a new feature end-to-end (models, API, frontend pages, state)
- Reviewing a module for architectural issues or anti-patterns
- Defining API contracts between frontend and backend
- Auditing model consistency, route coverage, and store alignment

**Sub-commands**:
- `design <feature>` — Full technical design document
- `api <resource>` — REST API contract design
- `model <entity>` — Mongoose schema design
- `review <file|module>` — Architecture review
- `audit` — Full codebase architecture audit
- `diagram <scope>` — System diagram description

**Example**:
```
/architect design student-import
/architect api grades
/architect audit
```

---

### `/backend`

**Role**: Backend Developer (codename: BACK)

**Purpose**: Implement Express API routes, Mongoose models, tests, and Swagger annotations. Owns everything in `/server/`.

**When to use**:
- Adding a new API endpoint
- Creating or modifying a Mongoose model
- Writing or fixing backend tests
- Regenerating OpenAPI documentation
- Picking up and resolving a backend GitHub issue

**Sub-commands**:
- `implement <feature>` — Full backend feature (model + routes + tests + swagger)
- `model <entity>` — Create/modify a Mongoose model
- `route <resource>` — Create/modify Express routes
- `test <module>` — Write or fix tests
- `fix <issue>` — Fix a bug
- `swagger` — Regenerate OpenAPI docs (`cd server && npm run openapi:generate`)
- `issues` — List open backend issues
- `next` — Pick and start the highest-priority backend issue

**Example**:
```
/backend implement attendance-export
/backend test grades
/backend next
```

---

### `/fullstack`

**Role**: Fullstack Developer (codename: FULL)

**Purpose**: Build frontend pages, integrate with API via Zustand stores, and wire routing. Follows DESIGN_GUIDELINES.md strictly.

**When to use**:
- Building a new page (Dataset, Detail, Form, or Dashboard type)
- Creating or modifying a reusable UI component
- Integrating a new API endpoint into the frontend store
- Picking up and resolving a fullstack GitHub issue

**Sub-commands**:
- `implement <feature>` — Complete frontend feature (pages + components + store + routes + dataset config)
- `page <type> <name>` — Create a page of type `dataset`, `detail`, `form`, or `dashboard`
- `component <name>` — Create or modify a UI component
- `integrate <api-endpoint>` — Wire a frontend page to a backend API
- `fix <issue>` — Fix a frontend bug
- `review <file>` — Code review against DESIGN_GUIDELINES.md
- `issues` — List open fullstack issues
- `next` — Pick and start the highest-priority fullstack issue

**Example**:
```
/fullstack implement student-import
/fullstack page dataset payments
/fullstack next
```

---

### `/designer`

**Role**: UX/UI Designer (codename: UX)

**Purpose**: Design system consistency, UX audit, component library improvements, and accessibility. Enforces DESIGN_GUIDELINES.md.

**When to use**:
- Auditing a module for UX/design violations
- Designing a new UI component (props API, variants, accessibility)
- Reviewing a page for layout, spacing, hierarchy issues
- Updating DESIGN_GUIDELINES.md with new patterns

**Sub-commands**:
- `audit <module|file>` — UX audit (delegates to `/audit-ux`)
- `component <name>` — Design or improve a UI component
- `review <page>` — UX review of a page
- `system` — Audit the entire design system
- `guideline <topic>` — Update DESIGN_GUIDELINES.md
- `responsive <page>` — Responsive behavior check
- `accessibility <page|module>` — Accessibility audit
- `issues` — List open designer issues
- `next` — Pick and start the highest-priority designer issue

**Example**:
```
/designer audit admissions
/designer component DateRangePicker
/designer accessibility student-profile
```

---

### `/devops`

**Role**: DevOps Engineer (codename: OPS)

**Purpose**: Docker, CI/CD, deployment, infrastructure reliability. Owns the stack configuration and GitHub Actions pipeline.

**When to use**:
- Diagnosing a Docker/deployment issue
- Improving the CI/CD pipeline
- Reviewing or updating Nginx/Traefik configuration
- Managing environment variables and secrets
- Setting up monitoring or backup procedures

**Sub-commands**:
- `status` — Check infrastructure status
- `deploy` — Review/improve deployment pipeline
- `docker <action>` — Docker operations
- `ci <action>` — CI/CD pipeline work
- `nginx <action>` — Nginx configuration
- `traefik <action>` — Traefik configuration
- `env` — Review environment configuration
- `monitor` — Set up/improve monitoring
- `backup` — Review backup strategy
- `issues` — List open devops issues
- `next` — Pick and start the highest-priority devops issue

**Example**:
```
/devops status
/devops docker optimize
/devops ci add-test-step
```

---

### `/cybersec`

**Role**: Cybersecurity Analyst (codename: SEC)

**Purpose**: Security audits, vulnerability management, auth integrity, data protection. Uses OWASP Top 10 as reference.

**When to use**:
- Running a security audit before a major release
- Investigating a potential vulnerability
- Reviewing auth/JWT changes
- Checking dependency CVEs

**Sub-commands**:
- `audit` — Full security audit (OWASP Top 10)
- `audit:auth` — JWT/OAuth/session audit
- `audit:api` — API injection, validation, rate limiting
- `audit:deps` — Dependency vulnerabilities (`npm audit`)
- `audit:docker` — Container security
- `audit:secrets` — Leaked secrets and env vars
- `audit:headers` — HTTP security headers
- `fix <vulnerability>` — Remediate a vulnerability
- `review <file>` — Security code review
- `issues` — List open security issues
- `next` — Pick and start the highest-priority security issue

**Example**:
```
/cybersec audit
/cybersec audit:deps
/cybersec review server/src/middleware/auth.js
```

---

### `/marketer`

**Role**: Growth Marketer (codename: MKT)

**Purpose**: Landing page, copywriting, release notes, stats freshness, storytelling. Owns all public-facing content.

**When to use**:
- Updating the landing page after shipping features
- Writing release notes for the latest deploy
- Refreshing stats (LOC, commits, days)
- Improving hero copy or section hooks
- Adding a new competitor comparison
- Auditing the landing page for stale data

**Sub-commands**:
- `audit` — Full landing page audit (stale data, weak copy, broken sections)
- `release <description>` — Add a new release note entry
- `stats` — Refresh all stats from git data
- `hero` — Review and improve hero section copy
- `copy <section>` — Improve copywriting for a specific section
- `compare <competitor>` — Add/update a competitor comparison
- `roadmap` — Sync roadmap with shipped features
- `inventory` — Update module inventory
- `story` — Review full narrative flow

**Example**:
```
/marketer audit
/marketer release partner portal + alumni portal + QR check-in
/marketer stats
/marketer hero
```

---

### `/pm`

**Role**: Project Manager (codename: PM)

**Purpose**: Milestones, GitHub issues, roadmap, team coordination. Owns planning and issue hygiene.

**When to use**:
- Planning a new feature or epic
- Creating a milestone with scoped issues
- Reviewing issue quality (labels, acceptance criteria)
- Getting a project status overview
- Planning a sprint

**Sub-commands**:
- `status` — Open milestones, issue counts, blockers
- `plan <feature/epic>` — Break down a feature into a milestone + issues
- `milestone <name>` — Create a milestone
- `issues` — List all open issues grouped by milestone + priority
- `review` — Review all open issues for quality
- `sprint <duration>` — Plan a sprint
- `sync` — Detect drift between code and issues
- `report` — Generate a progress report

**Example**:
```
/pm status
/pm plan student-portal-v2
/pm sprint 2w
```

---

### `/qa`

**Role**: QA Engineer (codename: QA)

**Purpose**: Test coverage, bug detection, quality gates. Owns frontend (Vitest + RTL) and backend (Vitest + Supertest) tests.

**When to use**:
- Writing tests for a new feature
- Investigating a failing test
- Running the full test suite
- Finding untested code (coverage audit)

**Sub-commands**:
- `test <module>` — Write tests for a module
- `test:frontend <component|page>` — Frontend component tests
- `test:backend <route|model>` — Backend API tests
- `run` — Run all tests (frontend + backend)
- `run:frontend` / `run:backend` — Run tests for one layer
- `coverage` — Generate coverage report
- `audit` — Find untested routes/pages
- `bug <description>` — Investigate and fix a bug
- `issues` — List open QA issues
- `next` — Pick and start the highest-priority QA issue

**Example**:
```
/qa run
/qa test finance
/qa bug "grade calculation returns NaN for retakes"
```

---

### `/team`

**Role**: Team Orchestrator

**Purpose**: Coordinates all agents for cross-cutting tasks. Use when a task spans multiple roles (planning + design + implementation + testing).

**When to use**:
- Kicking off a new feature involving multiple roles
- Getting a full team status report
- Running a pre-deployment checklist (tests + security + infra)

**Sub-commands**:
- `kickoff <feature/epic>` — Full kickoff: PM plan + Architect design
- `status` — Team-wide status report
- `sprint <goal>` — Sprint planning across all roles
- `review` — Full review: tests + UX + security + issue hygiene
- `deploy` — Pre-deployment go/no-go: tests + security + infra

**Example**:
```
/team kickoff internship-tracking-module
/team status
/team deploy
```

---

## Audit Commands

### `/audit-ux`

**Purpose**: Strict, exhaustive UX audit against every principle in DESIGN_GUIDELINES.md. This is the pre-push quality gate.

**When to use**:
- Before submitting a PR for any frontend change
- After refactoring a module
- Periodic quality checks on the codebase

**Scope argument**:
- No argument → scan all `src/pages/**/*.jsx`
- Module name (e.g., `admissions`) → scan `src/pages/admissions/**/*.jsx`
- File path (e.g., `finance/PaymentForm.jsx`) → scan only that file
- Multiple modules → scan each listed module

**Output**: Summary table with violation counts by category, detailed violations with file + line, and a PASS / WARN / FAIL verdict.

**Example**:
```
/audit-ux
/audit-ux admissions
/audit-ux finance/PaymentForm.jsx
/audit-ux admissions finance pedagogy
```

---

## Module Lifecycle Commands

These two commands are the **primary entry points for all development work** on Zeno. Every developer should use them instead of starting from scratch.

### `/new-module`

**Purpose**: Guided, full-stack module creation. Orchestrates the entire team (Architect → Backend → Fullstack → Designer → QA) to build a new module or sub-module from scratch, ensuring every layer is complete and consistent.

**When to use**:
- Building any new feature module (top-level or sub-module)
- Adding a new tab or section to an existing page
- Anything that requires new routes, models, pages, or dataset configs

**How it works** (3 phases):
1. **Intake** — asks 9 structured questions (name, description, users, page types, data model, connections, input files, priority) — mandatory before any code
2. **Plan** — reads similar existing modules, proposes a complete implementation plan (files, schema, routes, checklist) — waits for approval
3. **Implement** — dispatches Backend → Store → Dataset Config → Pages → UX Review → QA in order

**Accepts inputs**:
- Module name and description in the chat
- CSV files, screenshots, or mockups dragged into the chat
- References to existing modules for style/structure

**Example**:
```
/new-module internship-tracking
/new-module  (will ask all questions interactively)
```

---

### `/debug-module`

**Purpose**: Structured bug investigation and fix. Reads the code before forming a hypothesis, presents a Root Cause Analysis for confirmation, fixes the bug, and always adds a regression test.

**When to use**:
- Any reported bug, whether frontend, backend, or data layer
- Unexpected behavior in any module
- Performance issues or broken flows

**How it works** (4 phases):
1. **Intake** — collects module name, expected vs actual behavior, reproduction steps, logs/screenshots, environment
2. **Investigate** — reads relevant files, traces data flow, checks git log for recent changes, forms a documented hypothesis
3. **Fix** — dispatches the right agent (backend/fullstack/designer) only after root cause is confirmed
4. **Regression** — writes a test that would have caught the bug, runs the full suite

**Accepts inputs**:
- Bug description and steps to reproduce
- Pasted error logs or console output
- Screenshots of the broken UI

**Example**:
```
/debug-module
/debug-module "finance — payment total is wrong when multiple installments"
```

---

## Documentation Commands

### `/update-docs`

**Purpose**: Analyzes recent git commits and updates documentation to reflect code changes, including the landing page.

**When to use**:
- After a significant batch of commits
- When docs feel stale relative to the codebase
- Periodically as part of sprint close-out

**What it checks**:
- New routes/endpoints → PROJECT_STRUCTURE.md + CONTRIBUTING.md (API docs are auto-generated via Scalar — no manual route inventory needed)
- New components → DESIGN_GUIDELINES.md
- New env vars → .env.example + DOCKER.md
- New Claude commands → CLAUDE_COMMANDS.md (this file)
- New features / modules → landing page (`docs/design/zeno-vs-stack.html`)

**Example**:
```
/update-docs
```

---

### `/cost-estimate`

**Purpose**: Estimate the development cost of the current codebase based on lines of code, complexity, market rates, and Claude ROI analysis.

**When to use**:
- Evaluating the value of the codebase for stakeholders
- Comparing AI-assisted vs. traditional development costs
- Generating a professional cost breakdown for reporting

**How it works** (7 steps):
1. **Analyze** — scans the entire codebase (languages, frameworks, LOC, complexity)
2. **Calculate Hours** — estimates development time by code category using industry productivity rates
3. **Research Rates** — searches current market rates for the detected stack
4. **Organizational Overhead** — converts raw hours to realistic calendar time
5. **Full Team Cost** — calculates fully-loaded cost including PM, Design, QA, DevOps roles
6. **Generate Report** — produces a comprehensive cost estimate with confidence intervals
7. **Claude ROI** — calculates value per Claude hour and speed multiplier vs. human developers

**Example**:
```
/cost-estimate
```

---

## Quick Reference

| Command | Role | Primary Use |
|---------|------|-------------|
| `/new-module` | Orchestrator | **Start here** — create any new module |
| `/debug-module` | Orchestrator | **Start here** — fix any bug |
| `/architect` | ARCH | Design systems, review architecture |
| `/backend` | BACK | API, models, tests |
| `/fullstack` | FULL | Frontend pages, components, store |
| `/designer` | UX | Design system, UX review |
| `/devops` | OPS | Docker, CI/CD, deployment |
| `/cybersec` | SEC | Security audits, vulnerability fixes |
| `/pm` | PM | Issues, milestones, roadmap |
| `/qa` | QA | Tests, coverage, bug investigation |
| `/team` | Orchestrator | Multi-role coordination |
| `/audit-ux` | — | Pre-push UX quality gate |
| `/update-docs` | — | Keep docs in sync with code |
| `/cost-estimate` | — | Estimate development cost of the codebase |

---

## Notes

- **For new features**: always start with `/new-module` — it handles planning, team dispatch, and ensures nothing is missed
- **For bugs**: always start with `/debug-module` — it reads before guessing and always adds a regression test
- Use `/architect` for standalone design work or major architectural decisions outside of a module creation
- Always run `/audit-ux <module>` before submitting a PR with frontend changes
- The `/team review` command combines QA + UX + security + PM hygiene into one pass
