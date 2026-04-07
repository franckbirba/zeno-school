# Project Structure

This document provides a comprehensive overview of the Zeno School Management Platform repository structure.

## Root Directory Structure

```
epitech-school-app/
├── .github/                # GitHub workflows and CI/CD
│   ├── workflows/          # GitHub Actions workflows
│   └── scripts/            # CI/CD helper scripts
├── data/                   # Data files and curriculum
│   ├── curriculum/         # Academic curriculum JSON files
│   ├── imports/            # Import data (CSV, test data)
│   └── temp/               # Temporary data files
├── docker/                 # Docker-related files
│   ├── *.sh                # Initialization and setup scripts
│   ├── Dockerfile.*        # Docker build files
│   └── *.conf              # Service configurations
├── demo/                   # Demo scripts and recordings
├── docs/                   # Documentation (you are here!)
│   ├── api/                # API documentation
│   ├── architecture/       # System architecture docs
│   ├── deployment/         # Deployment guides
│   ├── design/             # Landing pages, data files, onboarding guide
│   ├── guides/             # User and feature guides
│   └── integrations/       # Third-party integration docs
├── landing/                # Astro.js marketing landing page (separate build)
├── public/                 # Static assets (served at root)
│   ├── curriculum-schema-example.json
│   ├── SN-001_curriculum_example.json
│   └── vite.svg
├── scripts/                # Development and build scripts
│   ├── curriculum-processing/  # Curriculum parsing scripts
│   ├── data-migration/         # Database migration scripts
│   └── deployment/             # Deployment automation
├── server/                 # Backend Node.js server
│   ├── scripts/            # Server-specific scripts
│   ├── src/                # Server source code
│   │   ├── abilities/      # Permify ReBAC schema and initialization
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── data/           # Reference seed data
│   │   ├── jobs/           # Cron jobs (meeting reminders, etc.)
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Database models (68 models)
│   │   ├── routes/         # API routes (414 routes, 547 operations)
│   │   ├── seeds/          # Database seed scripts (admissions, surveys, quizzes)
│   │   ├── services/       # Business logic
│   │   └── utils/          # Utility functions
│   ├── .env                # Server environment variables (not in git)
│   ├── .env.example        # Server env template
│   ├── package.json        # Server dependencies
│   └── Dockerfile          # Server Docker image
├── src/                    # Frontend React application
│   ├── __tests__/          # Test suites (UI, forms, setup)
│   ├── assets/             # Images, fonts, static files
│   ├── components/         # Reusable UI components
│   │   ├── Layout/         # Layout components (Sidebar, Header)
│   │   ├── ui/             # Design system components (barrel: ui/index.js)
│   │   ├── layouts/        # Page layout templates (DetailLayout, FormLayout)
│   │   ├── dataset/        # Dataset framework components
│   │   └── ...             # Feature-specific components
│   ├── contexts/           # React Context providers (ChatContext)
│   ├── config/             # Frontend configuration
│   │   ├── portal.js       # Subdomain → portal detection, cross-portal URLs
│   │   ├── api.js          # API URL config (strips portal subdomain in prod)
│   │   ├── routes.js       # Route definitions and breadcrumbs
│   │   ├── roles.js        # Role metadata
│   │   └── entities.js     # Entity type definitions
│   ├── constants/          # Application constants
│   ├── data/               # Mock data for development
│   ├── hooks/              # Custom React hooks
│   ├── i18n/               # Internationalization
│   ├── pages/              # Page components (routes, organized by module)
│   │   ├── meetings/       # Meeting slot management (Dataset, Detail, Form)
│   │   ├── partners/       # Partner management (Dataset, Detail, Form)
│   │   ├── portals/        # 6 portals (subdomain-based architecture)
│   │   │   ├── PortalLanding.jsx  # Shared landing page (per-portal branding)
│   │   │   ├── StudentPortal.jsx  # Student portal shell
│   │   │   ├── ParentPortal.jsx   # Parent portal shell
│   │   │   ├── CandidatePortal.jsx# Candidate portal shell
│   │   │   ├── PartnerPortal.jsx  # Partner portal shell
│   │   │   ├── AlumniPortal.jsx   # Alumni portal shell
│   │   │   ├── student/    # Student portal pages (Modules, Grades, Schedule...)
│   │   │   ├── parent/     # Parent portal pages (Dashboard, Grades, Payments...)
│   │   │   ├── partner/    # Partner portal pages (Dashboard, JobOffers, Events...)
│   │   │   └── alumni/     # Alumni portal pages (Dashboard, Career, Network...)
│   │   ├── shared/         # Shared pages (BookingPage - public, no-auth)
│   │   └── ...
│   ├── services/           # API client services
│   ├── store/              # Zustand state management
│   │   ├── apiStore.js     # Main data store (entities + CRUD)
│   │   ├── authStore.js    # Authentication state
│   │   ├── admissionsStore.js  # Admissions pipeline actions
│   │   ├── datasetUIStore.js   # Header ↔ Dataset bridge
│   │   └── appStore.js     # Legacy data (pedagogicalTeam, notifications)
│   ├── utils/              # Utility functions
│   ├── App.jsx             # Main app component
│   ├── main.jsx            # React entry point
│   └── index.css           # Global styles
├── .env                    # Frontend env variables (not in git)
├── .env.example            # Frontend env template
├── .gitignore              # Git ignore patterns
├── docker-compose.yml      # Main Docker Compose config
├── docker-compose.dev.yml  # Development Docker config
├── docker-compose.prod.yml # Production Docker config
├── eslint.config.js        # ESLint configuration
├── index.html              # HTML entry point
├── package.json            # Frontend dependencies
├── postcss.config.js       # PostCSS configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── vite.config.js          # Vite build configuration
├── nginx.conf              # Nginx configuration
├── README.md               # Main project README
├── TODO.md                 # Project TODO list
└── CLAUDE.md               # AI assistant instructions
```

## Key Directories Explained

### `/src` - Frontend Application

The main React application built with Vite. All client-side code lives here.

**Important subdirectories:**
- `pages/` - One file per route/page (Dashboard, Students, Grades, etc.)
- `components/` - Reusable UI components used across pages
- `store/` - Zustand stores for centralized state management
- `services/` - API client code for backend communication

### `/server` - Backend API

Express.js server providing REST API for the frontend.

**Important subdirectories:**
- `src/routes/` - API endpoint definitions (incl. `meetingSlots.js`, `partners.js`, `partnerAuth.js`, `partnerPortal.js`)
- `src/controllers/` - Request handlers and business logic
- `src/models/` - Database schemas (Mongoose for MongoDB, incl. `MeetingSlot.js`, `BookingInvitation.js`, `Partner.js`)
- `src/services/` - Business logic services (incl. `meetingEmailService.js`, `meetingWhatsAppService.js`)
- `src/jobs/` - Scheduled cron jobs (incl. `meetingReminders.js`)
- `src/middleware/` - Authentication, validation, error handling

### `/docs` - Documentation

All project documentation organized by category.

**Structure:**
- `api/` - API reference, authentication docs
- `architecture/` - System design, module status
- `deployment/` - Deployment guides, Docker, CI/CD
- `guides/` - User guides, feature documentation
- `integrations/` - Third-party service integration guides

### `/data` - Data Files

Static data files and curriculum information.

**Contents:**
- `curriculum/` - Academic program definitions (JSON)
- `imports/` - CSV files for data import
- `temp/` - Temporary files (gitignored)

### `/scripts` - Automation Scripts

Helper scripts for development, build, and deployment.

**Categories:**
- `curriculum-processing/` - Parse and transform curriculum data
- `data-migration/` - Database migration and import scripts
- `deployment/` - Deployment automation (secrets, env setup)

### `/docker` - Docker Configuration

Docker-related files for containerized deployment.

**Contents:**
- Dockerfiles for different services
- Initialization scripts (moodle-init.sh, docuseal-init.sh)
- Service configurations (nginx, moodle)

## File Naming Conventions

### Documentation Files
- `UPPERCASE.md` - Major documentation (README.md, CONTRIBUTING.md)
- `Title_Case.md` - Feature-specific docs in subdirectories

### Code Files
- `PascalCase.jsx` - React components (StudentList.jsx)
- `camelCase.js` - Utilities, configs, stores (authStore.js)
- `kebab-case.js` - Scripts and tooling (parse-html-modules.js)

### Configuration Files
- `lowercase.config.js` - Build configs (vite.config.js)
- `.lowercase` - Dotfiles (.env, .gitignore)

## Data Flow

```
User Browser
    ↓
Frontend (React + Vite)
    ↓
API Client (services/)
    ↓
Backend (Express.js)
    ↓
Database (MongoDB)
```

**State Management:**
```
Component → useStore Hook → Zustand Store → API Service → Backend
```

## Build Process

### Development
```bash
# Frontend: Vite dev server (HMR)
npm run dev

# Backend: Node with nodemon
cd server && npm run dev
```

### Production
```bash
# Frontend: Vite build → static files in dist/
npm run build

# Backend: Node server with PM2 or Docker
cd server && npm start
```

## Environment Variables

### Frontend (.env)
- `VITE_API_URL` - Backend API URL
- `VITE_*` - Other Vite-exposed variables

### Backend (server/.env)
- `MONGODB_URI` - Database connection string
- `JWT_SECRET` - Authentication secret
- `PORT` - Server port
- `ENABLE_CRON_JOBS` - Enable scheduled jobs (meeting reminders)
- Integration secrets (Moodle, DocuSeal, etc.)

## Adding New Features

### Frontend Feature
1. Create dataset config in `src/config/datasets/<entity>.config.js`
2. Add routes in `src/config/routes.js` (list, detail, new, edit)
3. Register entity type in `src/config/entities.js` (for `<EntityLink>`)
4. Add store actions in `src/store/apiStore.js` (fetch, add, update, delete)
5. Create pages in `src/pages/<module>/<entity>/` (Dataset index, Detail, Form)
6. Add routes in `src/App.jsx` (React Router)
7. Add Sidebar entry in `src/components/Layout/Sidebar.jsx`

See [DESIGN_GUIDELINES.md](DESIGN_GUIDELINES.md) for the full checklist and page patterns.

### Backend Feature
1. Create model in `server/src/models/`
2. Create controller in `server/src/controllers/`
3. Define routes in `server/src/routes/`
4. Update API documentation in `docs/api/`

## Key Dependencies

### Frontend
- React 19.2.0 - UI framework
- React Router 7.10.1 - Routing
- Zustand 5.0.9 - State management
- Tailwind CSS 3.4.19 - Styling
- Vite 7.2.4 - Build tool

### Backend
- Express.js - Web framework
- Mongoose - MongoDB ODM
- JWT - Authentication
- Bcrypt - Password hashing

## Related Documentation

- [Contributing Guidelines](../guides/CONTRIBUTING.md)
- [API Documentation](http://localhost:3001/api/docs) (Scalar, local dev)
- [Docker Guide](../deployment/DOCKER.md)
- [Main README](../../README.md)
