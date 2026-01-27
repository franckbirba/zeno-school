# Project Structure

This document provides a comprehensive overview of the Epitech School Management Platform repository structure.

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
├── docs/                   # Documentation (you are here!)
│   ├── api/                # API documentation
│   ├── architecture/       # System architecture docs
│   ├── deployment/         # Deployment guides
│   ├── guides/             # User and feature guides
│   └── integrations/       # Third-party integration docs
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
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Express middleware
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   └── utils/          # Utility functions
│   ├── .env                # Server environment variables (not in git)
│   ├── .env.example        # Server env template
│   ├── package.json        # Server dependencies
│   └── Dockerfile          # Server Docker image
├── src/                    # Frontend React application
│   ├── assets/             # Images, fonts, static files
│   ├── components/         # Reusable UI components
│   │   ├── Layout/         # Layout components (Sidebar, Header)
│   │   └── ...             # Feature-specific components
│   ├── config/             # Frontend configuration
│   ├── constants/          # Application constants
│   ├── data/               # Mock data for development
│   ├── hooks/              # Custom React hooks
│   ├── i18n/               # Internationalization
│   ├── pages/              # Page components (routes)
│   ├── services/           # API client services
│   ├── store/              # Zustand state management
│   │   ├── authStore.js    # Authentication state
│   │   └── appStore.js     # Application state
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
- `src/routes/` - API endpoint definitions
- `src/controllers/` - Request handlers and business logic
- `src/models/` - Database schemas (Mongoose for MongoDB)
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
- Integration secrets (Moodle, DocuSeal, etc.)

## Adding New Features

### Frontend Feature
1. Create page component in `src/pages/`
2. Add route in `src/App.jsx`
3. Add store actions in `src/store/appStore.js`
4. Create API service in `src/services/`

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

- [Contributing Guidelines](CONTRIBUTING.md)
- [API Documentation](api/README_API.md)
- [Deployment Guide](deployment/DEPLOYMENT.md)
- [Main README](../README.md)
