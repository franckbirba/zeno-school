# Documentation Index

**Last Updated**: March 15, 2026

---

## Start Here

| Document | Purpose | When to Use |
|----------|---------|-------------|
| **[DESIGN_GUIDELINES.md](architecture/DESIGN_GUIDELINES.md)** | UI/UX component library & page patterns | Before coding ANY feature |
| [FEATURE_INVENTORY.csv](FEATURE_INVENTORY.csv) | Complete feature status (260+ pages) | Check what's implemented or planned |
| [QUICK_START.md](guides/QUICK_START.md) | 5-minute Docker setup | First-time setup |
| [DEVELOPMENT.md](guides/DEVELOPMENT.md) | Development workflows | Daily development |

---

## Documentation by Category

### Getting Started — `guides/`
- [QUICK_START.md](guides/QUICK_START.md) — Docker setup in 5 minutes
- [DEVELOPMENT.md](guides/DEVELOPMENT.md) — Local development environment
- [CONTRIBUTING.md](guides/CONTRIBUTING.md) — How to contribute
- [DEV_MODE_ROLE_SWITCHER.md](guides/DEV_MODE_ROLE_SWITCHER.md) — Test all portals in dev mode

### Architecture & Planning — `architecture/`
- **[DESIGN_GUIDELINES.md](architecture/DESIGN_GUIDELINES.md)** — Component library, page patterns, URL state rules
- [PROJECT_STRUCTURE.md](architecture/PROJECT_STRUCTURE.md) — Codebase organization
- [MODULE_STATUS.md](architecture/MODULE_STATUS.md) — Feature implementation status
- [REFACTORING_PLAN.md](architecture/REFACTORING_PLAN.md) — Technical debt roadmap
- [TEST_PLAN.md](architecture/TEST_PLAN.md) — Testing strategy
- [MISSING_FEATURES.md](architecture/MISSING_FEATURES.md) — Planned features not yet built
- [BACKLOG_POST_AUDIT.md](architecture/BACKLOG_POST_AUDIT.md) — Platform audit results (completed)
- [PHASE1_AUTOMATISATION_AUDIT.md](architecture/PHASE1_AUTOMATISATION_AUDIT.md) — Automation audit

### API — `api/`
- [README_API.md](api/README_API.md) — REST API reference
- [AUTHENTICATION.md](api/AUTHENTICATION.md) — OAuth + JWT auth flows

### Feature Guides — `guides/`
- [CANDIDATE_PORTAL.md](guides/CANDIDATE_PORTAL.md) — Admissions portal
- [ENROLLMENT_SYSTEM.md](guides/ENROLLMENT_SYSTEM.md) — Student enrollment workflow
- [CURRICULUM_IMPORT_GUIDE.md](guides/CURRICULUM_IMPORT_GUIDE.md) — Import curricula
- [TEMPLATE_BUILDER_GUIDE.md](guides/TEMPLATE_BUILDER_GUIDE.md) — PDF template builder
- [TEMPLATE_BUILDER_TESTING.md](guides/TEMPLATE_BUILDER_TESTING.md) — Template testing
- [FILE_SYSTEM_IMPLEMENTATION.md](guides/FILE_SYSTEM_IMPLEMENTATION.md) — File management system
- [FILE_SYSTEM_QUICKSTART.md](guides/FILE_SYSTEM_QUICKSTART.md) — File system quickstart
- [PARENT_PORTAL_IMPLEMENTATION_TASK.md](guides/PARENT_PORTAL_IMPLEMENTATION_TASK.md) — Parent portal spec
- [finance-csv-format.md](guides/finance-csv-format.md) — CSV import format for payments

### Integrations — `integrations/`
- [DOCUSEAL_INTEGRATION.md](integrations/DOCUSEAL_INTEGRATION.md) — Document signing
- [DOCUSEAL_SETUP.md](integrations/DOCUSEAL_SETUP.md) — DocuSeal setup
- [GET_DOCUSEAL_TOKEN.md](integrations/GET_DOCUSEAL_TOKEN.md) — Token setup

### Deployment — `deployment/`
- [DEPLOYMENT.md](deployment/DEPLOYMENT.md) — Full deployment guide
- [DEPLOYMENT_CHECKLIST.md](deployment/DEPLOYMENT_CHECKLIST.md) — Pre-deploy checklist
- [DOCKER.md](deployment/DOCKER.md) — Docker stack reference
- [README.docker.md](deployment/README.docker.md) — Quick Docker reference
- [GITHUB_SECRETS.md](deployment/GITHUB_SECRETS.md) — CI/CD secrets
- [GITHUB_SECRETS_SETUP.md](deployment/GITHUB_SECRETS_SETUP.md) — Secrets setup guide

### Design — `design/`
- [DESIGN_SYSTEM.md](design/DESIGN_SYSTEM.md) — Colors, spacing, typography specs
- [zeno-vs-stack.html](design/zeno-vs-stack.html) — Landing page

### Archive — `archive/`
Historical reports and completed migration guides. Read-only.

---

## Find Documentation by Task

**Building a new feature?**
1. [DESIGN_GUIDELINES.md](architecture/DESIGN_GUIDELINES.md) — Read FIRST
2. [FEATURE_INVENTORY.csv](FEATURE_INVENTORY.csv) — Check for similar features
3. [CONTRIBUTING.md](guides/CONTRIBUTING.md) — Follow the workflow

**Setting up the project?**
1. [QUICK_START.md](guides/QUICK_START.md) — Docker in 5 minutes
2. [DEVELOPMENT.md](guides/DEVELOPMENT.md) — Daily workflow

**Deploying to production?**
1. [DEPLOYMENT_CHECKLIST.md](deployment/DEPLOYMENT_CHECKLIST.md) — Pre-deploy check
2. [GITHUB_SECRETS_SETUP.md](deployment/GITHUB_SECRETS_SETUP.md) — CI/CD config
3. [DOCKER.md](deployment/DOCKER.md) — Container setup

**Understanding the codebase?**
1. [PROJECT_STRUCTURE.md](architecture/PROJECT_STRUCTURE.md) — File organization
2. [DESIGN_GUIDELINES.md](architecture/DESIGN_GUIDELINES.md) — Component library
3. [FEATURE_INVENTORY.csv](FEATURE_INVENTORY.csv) — Feature locations
