# Documentation Index - Quick Reference

**Last Updated**: February 16, 2026
**Platform Version**: Production Ready
**Total Documentation Files**: 47

---

## 🎯 Start Here

| Document | Purpose | When to Use |
|----------|---------|-------------|
| **[DESIGN_GUIDELINES.md](architecture/DESIGN_GUIDELINES.md)** | **PRIMARY UI/UX reference** (1144 lines) | Before coding ANY feature, form, or page |
| [FEATURE_INVENTORY.csv](FEATURE_INVENTORY.csv) | Complete feature status list | Check what's implemented, planned, or deprecated |
| [QUICK_START.md](QUICK_START.md) | 5-minute Docker setup | First-time setup |
| [DEVELOPMENT.md](DEVELOPMENT.md) | Development workflows | Daily development |

---

## 📚 Documentation Categories

### Getting Started (5 docs)
- [README.md](README.md) - Documentation index
- [QUICK_START.md](QUICK_START.md) - 5-minute Docker setup
- [DEVELOPMENT.md](DEVELOPMENT.md) - Development environment
- [CONTRIBUTING.md](CONTRIBUTING.md) - How to contribute
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) - Codebase organization

### Architecture & Design (4 docs)
- **[DESIGN_GUIDELINES.md](architecture/DESIGN_GUIDELINES.md)** - **PRIMARY REFERENCE** (1144 lines)
- [MODULE_STATUS.md](architecture/MODULE_STATUS.md) - Implementation status
- [REFACTORING_PLAN.md](architecture/REFACTORING_PLAN.md) - Architecture roadmap
- [TEST_PLAN.md](architecture/TEST_PLAN.md) - Testing strategy

### API Documentation (3 docs)
- [README_API.md](api/README_API.md) - REST API reference
- [AUTHENTICATION.md](api/AUTHENTICATION.md) - Auth flows
- [README_MOODLE.md](api/README_MOODLE.md) - Moodle integration API

### Feature Guides (5 docs)
- [CANDIDATE_PORTAL.md](guides/CANDIDATE_PORTAL.md) - Admissions portal
- [ENROLLMENT_SYSTEM.md](guides/ENROLLMENT_SYSTEM.md) - Student enrollment
- [CURRICULUM_IMPORT_GUIDE.md](guides/CURRICULUM_IMPORT_GUIDE.md) - Import curricula
- [TEMPLATE_BUILDER_IMPLEMENTATION.md](guides/TEMPLATE_BUILDER_IMPLEMENTATION.md) - PDF templates
- [TEMPLATE_BUILDER_TESTING.md](guides/TEMPLATE_BUILDER_TESTING.md) - Template testing

### Integration Guides (7 docs)
- [MOODLE_INTEGRATION.md](integrations/MOODLE_INTEGRATION.md) - LMS integration
- [MOODLE_INTEGRATION_COMPLETE.md](integrations/MOODLE_INTEGRATION_COMPLETE.md) - Complete setup
- [MOODLE_AUTO_SETUP.md](integrations/MOODLE_AUTO_SETUP.md) - Auto setup
- [DOCUSEAL_SETUP.md](integrations/DOCUSEAL_SETUP.md) - Document signing
- [DOCUSEAL_INTEGRATION.md](integrations/DOCUSEAL_INTEGRATION.md) - Advanced integration
- [GET_DOCUSEAL_TOKEN.md](integrations/GET_DOCUSEAL_TOKEN.md) - Token setup
- [FORMBRICKS_INTEGRATION.md](integrations/FORMBRICKS_INTEGRATION.md) - Survey integration

### Deployment (7 docs)
- [DOCKER.md](deployment/DOCKER.md) - **Main Docker guide**
- [README.docker.md](deployment/README.docker.md) - Quick reference
- [TRAEFIK_MIGRATION.md](deployment/TRAEFIK_MIGRATION.md) - Nginx to Traefik
- [DEPLOYMENT.md](deployment/DEPLOYMENT.md) - Full deployment guide
- [DEPLOYMENT_CHECKLIST.md](deployment/DEPLOYMENT_CHECKLIST.md) - Pre-deployment check
- [GITHUB_SECRETS.md](deployment/GITHUB_SECRETS.md) - CI/CD config
- [GITHUB_SECRETS_SETUP.md](deployment/GITHUB_SECRETS_SETUP.md) - Setup guide

### Historical Reports (6 docs - Archive)
- [AUDIT_REPORT.md](reports/AUDIT_REPORT.md) - Initial audit (Jan 2026)
- [DESIGN_MIGRATION_SUMMARY.md](reports/DESIGN_MIGRATION_SUMMARY.md) - Design migration
- [DESIGN_REFACTORING_SUMMARY.md](reports/DESIGN_REFACTORING_SUMMARY.md) - UI refactoring
- [DOCKER_STACK_REPORT.md](reports/DOCKER_STACK_REPORT.md) - Docker setup
- [REORGANIZATION_CHANGELOG.md](reports/REORGANIZATION_CHANGELOG.md) - File movements
- [START_HERE.md](reports/START_HERE.md) - Historical context

### Archived Documentation (4 docs - Outdated)
- DESIGN_BEFORE_AFTER.md - Archived migration guide
- MIGRATION_GUIDE.md - Archived migration guide
- BEFORE_AFTER_COMPARISON.md - Archived report
- CLEANUP_SUMMARY.md - Archived report

---

## 🔍 Find Documentation By Task

### "I want to build a new feature"
1. Read **[DESIGN_GUIDELINES.md](architecture/DESIGN_GUIDELINES.md)** (PRIMARY REFERENCE)
2. Check [FEATURE_INVENTORY.csv](FEATURE_INVENTORY.csv) for similar features
3. Follow [CONTRIBUTING.md](CONTRIBUTING.md) workflow
4. Review [MODULE_STATUS.md](architecture/MODULE_STATUS.md) for current state

### "I want to set up the project"
1. Start with [QUICK_START.md](QUICK_START.md) (5 minutes)
2. Read [DEVELOPMENT.md](DEVELOPMENT.md) for daily workflow
3. Configure integrations from [integrations/](integrations/)

### "I want to deploy to production"
1. Follow [DEPLOYMENT_CHECKLIST.md](deployment/DEPLOYMENT_CHECKLIST.md)
2. Use [DOCKER.md](deployment/DOCKER.md) for containerization
3. Set up CI/CD with [GITHUB_SECRETS_SETUP.md](deployment/GITHUB_SECRETS_SETUP.md)

### "I want to integrate a third-party service"
1. Check [integrations/](integrations/) for existing guides
2. Review [API_README.md](api/README_API.md) for API patterns
3. Follow integration pattern in [MOODLE_INTEGRATION_COMPLETE.md](integrations/MOODLE_INTEGRATION_COMPLETE.md)

### "I want to understand the codebase"
1. Read [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)
2. Review [DESIGN_GUIDELINES.md](architecture/DESIGN_GUIDELINES.md) for component library
3. Check [FEATURE_INVENTORY.csv](FEATURE_INVENTORY.csv) for feature locations

---

## 📊 Documentation Statistics

| Category | Count | Status |
|----------|-------|--------|
| Active Documentation | 43 | ✅ Current |
| Archived Documentation | 4 | 📦 Historical |
| Total Files | 47 | - |
| Primary Reference | 1 | DESIGN_GUIDELINES.md |
| Total Lines (DESIGN_GUIDELINES) | 1144 | - |

---

## 🎨 Design System

The **authoritative** design reference is:
- **[DESIGN_GUIDELINES.md](architecture/DESIGN_GUIDELINES.md)** (1144 lines)

This document contains:
- Component library (50+ reusable components)
- Page layout templates (4 types)
- Navigation & routing patterns
- Form & data display conventions
- State management patterns
- URL-driven state rules
- Deep-linking requirements
- Responsive design rules

**Every developer MUST read this before coding.**

---

## 🔄 Recent Changes (Feb 2026)

1. **Archived outdated migration guides**
   - Moved DESIGN_BEFORE_AFTER.md to archive/
   - Moved MIGRATION_GUIDE.md to archive/
   - Cleaned up 4 redundant cleanup reports

2. **Updated feature inventory**
   - Moved to docs/FEATURE_INVENTORY.csv
   - Added recent changes (Chat, Templates migration, Portal refactoring)
   - Updated summary statistics

3. **Updated documentation index**
   - Highlighted DESIGN_GUIDELINES.md as PRIMARY REFERENCE
   - Added archive/ folder documentation
   - Updated MODULE_STATUS.md to Feb 2026

4. **Created this comprehensive index**
   - Quick reference for all documentation
   - Task-based navigation
   - Statistics and status tracking

---

## 📝 Documentation Maintenance

### Adding New Documentation
1. Place in appropriate category folder
2. Update this index (DOCUMENTATION_INDEX.md)
3. Update docs/README.md
4. Use clear, descriptive titles
5. Include last updated date

### Archiving Old Documentation
1. Move to docs/archive/
2. Update docs/README.md historical section
3. Add note in this index
4. Keep for historical reference only

### Updating Existing Documentation
1. Update "Last Updated" date at top
2. Note changes in version history (if present)
3. Update relevant indexes
4. Review cross-references

---

## 🆘 Need Help?

1. **Can't find what you need?** → Check this index by task or category
2. **Setting up for first time?** → [QUICK_START.md](QUICK_START.md)
3. **Building a feature?** → [DESIGN_GUIDELINES.md](architecture/DESIGN_GUIDELINES.md)
4. **Deploying?** → [DEPLOYMENT_CHECKLIST.md](deployment/DEPLOYMENT_CHECKLIST.md)
5. **Still stuck?** → Contact the development team

---

**Made with ❤️ for Epitech Africa**
