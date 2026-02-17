# Epitech School Management Platform - Documentation

Welcome to the comprehensive documentation for the Epitech Africa School Management Platform.

> **Quick Navigation**: See [DOCUMENTATION_INDEX.md](DOCUMENTATION_INDEX.md) for a comprehensive index of all 47 documentation files.

## Table of Contents

### Getting Started
- [Main README](../README.md) - Quick start and overview
- [Quick Start Guide](QUICK_START.md) - 5-minute setup instructions
- [Development Guide](DEVELOPMENT.md) - Development environment setup
- [Contributing Guidelines](CONTRIBUTING.md) - How to contribute
- [Project Structure](PROJECT_STRUCTURE.md) - Codebase organization

### Architecture & Design
- **[Design Guidelines](architecture/DESIGN_GUIDELINES.md)** - **PRIMARY REFERENCE** for all UI/UX decisions (1144 lines)
- **[Feature Inventory](FEATURE_INVENTORY.csv)** - Complete feature list with implementation status
- [Module Status](architecture/MODULE_STATUS.md) - Current state of all modules
- [Refactoring Plan](architecture/REFACTORING_PLAN.md) - Architecture improvement roadmap
- [Test Plan](architecture/TEST_PLAN.md) - Testing strategy and coverage

### API Documentation
- [API Reference](api/README_API.md) - REST API endpoints and usage
- [Authentication](api/AUTHENTICATION.md) - Auth flows and security
- [Moodle API](api/README_MOODLE.md) - Moodle integration API

### User Guides
- [Candidate Portal](guides/CANDIDATE_PORTAL.md) - Admissions and candidate management
- [Enrollment System](guides/ENROLLMENT_SYSTEM.md) - Student enrollment workflows
- [Curriculum Import](guides/CURRICULUM_IMPORT_GUIDE.md) - Importing academic curricula
- [Template Builder](guides/TEMPLATE_BUILDER_GUIDE.md) - Building document templates
  - [Implementation](guides/TEMPLATE_BUILDER_IMPLEMENTATION.md)
  - [Testing](guides/TEMPLATE_BUILDER_TESTING.md)

### Integration Guides
- [DocuSeal Integration](integrations/DOCUSEAL_SETUP.md) - Document signing
  - [Getting Tokens](integrations/GET_DOCUSEAL_TOKEN.md)
  - [Advanced Integration](integrations/DOCUSEAL_INTEGRATION.md)

**Deprecated Integrations** (archived Feb 2026):
- ~~Moodle Integration~~ - Removed from roadmap
- ~~Formbricks Integration~~ - Removed from roadmap

### Deployment
- [Docker Deployment](deployment/DOCKER.md) - Containerized deployment (main guide)
- [Docker Quick Reference](deployment/README.docker.md) - Quick docker reference
- [Traefik Migration](deployment/TRAEFIK_MIGRATION.md) - Nginx to Traefik migration
- [Production Deployment](deployment/DEPLOYMENT.md) - Full deployment guide
- [Deployment Checklist](deployment/DEPLOYMENT_CHECKLIST.md) - Pre-deployment verification
- [GitHub Secrets](deployment/GITHUB_SECRETS.md) - CI/CD configuration
  - [Setup Guide](deployment/GITHUB_SECRETS_SETUP.md)

## Quick Links

### For Developers
- [API Documentation](api/)
- [Architecture](architecture/)
- [Contributing Guidelines](../CONTRIBUTING.md)

### For Administrators
- [Deployment](deployment/)
- [Integration Guides](integrations/)

### For Users
- [User Guides](guides/)

## Getting Help

If you need assistance:
1. Check the relevant documentation section above
2. Review the [Main README](../README.md)
3. Contact the development team

### Historical Reports (Archive)
- [Initial Audit Report](reports/AUDIT_REPORT.md) - First reorganization audit (Jan 2026)
- [Design Migration Summary](reports/DESIGN_MIGRATION_SUMMARY.md) - Design system migration
- [Design Refactoring Summary](reports/DESIGN_REFACTORING_SUMMARY.md) - UI component refactoring
- [Docker Stack Report](reports/DOCKER_STACK_REPORT.md) - Docker infrastructure setup
- [Reorganization Changelog](reports/REORGANIZATION_CHANGELOG.md) - File movement history
- [Archived Docs](archive/) - Outdated migration guides and cleanup reports

## Documentation Structure

```
docs/
├── README.md (this file)          # Documentation index
├── FEATURE_INVENTORY.csv          # Complete feature list with status
├── QUICK_START.md                 # Quick setup guide
├── DEVELOPMENT.md                 # Development guide
├── CONTRIBUTING.md                # Contribution guidelines
├── PROJECT_STRUCTURE.md           # Project organization
├── finance-csv-format.md          # Finance import format spec
├── api/                           # API documentation
├── architecture/                  # System design and architecture
│   ├── DESIGN_GUIDELINES.md       # PRIMARY UI/UX reference (1144 lines)
│   ├── MODULE_STATUS.md           # Implementation status
│   ├── REFACTORING_PLAN.md        # Architecture roadmap
│   └── TEST_PLAN.md               # Testing strategy
├── deployment/                    # Deployment and infrastructure
├── guides/                        # User and feature guides
├── integrations/                  # Third-party integration guides
├── reports/                       # Historical reports (archive)
└── archive/                       # Archived/outdated documentation
```

## Contributing to Documentation

When adding or updating documentation:
1. Place it in the appropriate category folder
2. Update this index with a link
3. Use clear, descriptive titles
4. Include code examples where relevant
5. Keep it up-to-date with code changes
