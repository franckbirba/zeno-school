# Zeno Platform - Documentation

Documentation for the Zeno School Management Platform.

> See [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md) for a full index with task-based navigation.

## Quick Start
- [Quick Start Guide](guides/QUICK_START.md) — 5-minute Docker setup
- [Development Guide](guides/DEVELOPMENT.md) — Local development environment
- [Contributing](guides/CONTRIBUTING.md) — How to contribute

## Architecture
- **[Design Guidelines](architecture/DESIGN_GUIDELINES.md)** — PRIMARY REFERENCE for all UI/UX
- [Feature Inventory](FEATURE_INVENTORY.csv) — Complete feature status (260+ pages, 58 models, 65 routes)
- [Project Structure](architecture/PROJECT_STRUCTURE.md) — Codebase organization
- [Module Status](architecture/MODULE_STATUS.md) — Implementation status

## API
- [API Reference](api/README_API.md) — REST API endpoints
- [Authentication](api/AUTHENTICATION.md) — OAuth (Microsoft/Google) + JWT

## Guides
- [Candidate Portal](guides/CANDIDATE_PORTAL.md) — Admissions portal
- [Enrollment System](guides/ENROLLMENT_SYSTEM.md) — Student enrollment
- [File System](guides/FILE_SYSTEM_IMPLEMENTATION.md) — File management with MinIO
- [Template Builder](guides/TEMPLATE_BUILDER_GUIDE.md) — PDF document templates
- [Parent Portal](guides/PARENT_PORTAL_IMPLEMENTATION_TASK.md) — Parent portal spec

## Integrations
- [DocuSeal](integrations/DOCUSEAL_SETUP.md) — Electronic document signing
- Sarbacane / Resend — Email delivery (smart routing)
- WhatsApp Cloud API — Messaging
- Google Analytics 4 — Website analytics
- Permify — Fine-grained authorization (ReBAC)

## Deployment
- [Deployment Guide](deployment/DEPLOYMENT.md) — Production deployment
- [Docker Stack](deployment/DOCKER.md) — Container reference
- [GitHub Secrets](deployment/GITHUB_SECRETS_SETUP.md) — CI/CD configuration

## Structure

```
docs/
├── README.md                 # This file
├── DOCUMENTATION_INDEX.md    # Full index
├── FEATURE_INVENTORY.csv     # Feature status
├── architecture/             # Design guidelines, status, roadmap
├── api/                      # API reference, auth docs
├── guides/                   # Setup, dev, feature guides
├── integrations/             # DocuSeal
├── deployment/               # Docker, CI/CD, secrets
├── design/                   # Design system, landing page
└── archive/                  # Historical reports
```
