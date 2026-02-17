# Epitech School Management Platform

A comprehensive integrated management system for Epitech Africa's Abidjan campus, managing admissions, academics, attendance, finances, events, and career services.

![Platform Status](https://img.shields.io/badge/status-active-success)
![React](https://img.shields.io/badge/React-19.2.0-blue)
![Node](https://img.shields.io/badge/Node-18%2B-green)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- **Admissions Management** - Complete pipeline from lead to enrolled student with Kanban interface
- **Academic Programs** - Curriculum management, module scheduling, and grading systems
- **Student Portal** - Dedicated interface for students to track attendance, grades, and schedules
- **Attendance Tracking** - Daily check-in system with perdiem calculation
- **Finance Management** - Payment tracking, installment schedules, and financial reporting
- **Events & Campus Life** - Event management, JPO, hackathons, and logistics
- **Career Center** - Internship tracking, company database, and alumni network
- **Multi-role Access** - Admin, staff, and student roles with role-based permissions

## Quick Start

**New to the project?** See the [Quick Start Guide](docs/QUICK_START.md) for 5-minute Docker setup!

### Prerequisites

- Node.js 18+ and npm
- MongoDB 6.0+ (or use Docker)
- Git

### Local Development (without Docker)

```bash
# Clone and install
git clone <repository-url>
cd epitech-school-app
npm install
cd server && npm install && cd ..

# Configure environment
cp .env.example .env
cp server/.env.example server/.env

# Start development (2 terminals)
cd server && npm run dev          # Terminal 1: Backend
npm run dev                        # Terminal 2: Frontend
```

Access at **http://localhost:5173**

### Docker Development (Recommended)

```bash
# Quick setup
cp .env.example .env
make init

# Daily usage
make up          # Start all services
make down        # Stop services
make logs        # View logs
```

Access at **http://localhost**

See [Docker Guide](docs/deployment/DOCKER.md) for complete instructions.

## Tech Stack

### Frontend
- **React 19.2.0** - Modern UI framework
- **Vite 7.2.4** - Fast build tool with HMR
- **React Router 7.10.1** - Client-side routing
- **Zustand 5.0.9** - Lightweight state management
- **Tailwind CSS 3.4.19** - Utility-first styling
- **Lucide React** - Beautiful icon library

### Backend
- **Node.js & Express** - REST API server
- **MongoDB & Mongoose** - Database and ODM
- **JWT** - Authentication
- **Bcrypt** - Password security

## Documentation

Comprehensive documentation is available in the [`/docs`](docs/) directory (47 files):

**📖 Quick Navigation:**
- **[Documentation Index](docs/DOCUMENTATION_INDEX.md)** - Comprehensive index of all 47 documentation files

**🚀 Essential Reading:**
- [Quick Start Guide](docs/QUICK_START.md) - 5-minute Docker setup
- [Development Guide](docs/DEVELOPMENT.md) - Development environment and workflows
- [Contributing Guidelines](docs/CONTRIBUTING.md) - How to contribute
- [Project Structure](docs/PROJECT_STRUCTURE.md) - Codebase organization

**🎨 Technical Documentation:**
- **[Design Guidelines](docs/architecture/DESIGN_GUIDELINES.md)** - **PRIMARY REFERENCE** for all UI/UX decisions (1144 lines)
- [Feature Inventory](docs/FEATURE_INVENTORY.csv) - Complete feature list with implementation status
- [API Documentation](docs/api/README_API.md) - REST API reference
- [Docker Deployment](docs/deployment/DOCKER.md) - Complete Docker stack guide

**📚 Feature Guides:**
- [User Guides](docs/guides/) - Feature-specific guides (Candidate Portal, Enrollment, etc.)
- [Integration Guides](docs/integrations/) - Third-party integrations (Moodle, DocuSeal, Formbricks)
- [Architecture Docs](docs/architecture/) - System design and module status

**Browse all documentation:** [docs/README.md](docs/README.md) | [Complete Index](docs/DOCUMENTATION_INDEX.md)

## Project Structure

```
epitech-school-app/
├── docs/              # Comprehensive documentation
├── src/               # Frontend React application
├── server/            # Backend Express API
├── scripts/           # Build and deployment scripts
├── data/              # Curriculum and import data
├── docker/            # Docker configuration
└── public/            # Static assets
```

See [Project Structure](docs/PROJECT_STRUCTURE.md) for detailed breakdown.

## Available Commands

### Frontend
```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Backend
```bash
cd server
npm run dev          # Start with nodemon
npm start            # Production server
```

## Environment Variables

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:3001
```

### Backend (`server/.env`)
```env
MONGODB_URI=mongodb://localhost:27017/epitech
JWT_SECRET=your-secret-key
PORT=3001
```

See `.env.example` files for complete configuration options.

## Default Credentials

**Admin Account:**
- Email: `admin@epitech.africa`
- Password: `admin123`

**Student Account:**
- Email: `student@epitech.africa`
- Password: `student123`

> ⚠️ Change default passwords in production!

## Key Features Breakdown

### For Administrators
- Complete student lifecycle management
- Financial tracking and reporting
- Academic program configuration
- Event and logistics planning
- System settings and user management

### For Staff
- Attendance tracking with perdiem calculation
- Grade management and evaluations
- Module scheduling
- Candidate pipeline management

### For Students
- Personal dashboard with grades and attendance
- Schedule viewing
- Document access
- Event registration

## Integration Support

The platform integrates with:
- **DocuSeal** - Document signing ([Setup Guide](docs/integrations/DOCUSEAL_SETUP.md))
- **Fillout** - Form builder and data collection
- **Resend** - Transactional email service
- **MinIO** - S3-compatible object storage
- **Permify** - Authorization service (ReBAC)
- **Odoo** - CRM and accounting (planned)
- **Coderbyte** - Technical assessments (in progress)

**Deprecated Integrations** (removed Feb 2026):
- ~~Moodle~~ - LMS integration cancelled
- ~~Formbricks~~ - Survey integration cancelled

## Contributing

We welcome contributions! Please read our [Contributing Guidelines](docs/CONTRIBUTING.md) before submitting PRs.

### Development Workflow
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Deployment

### Docker Deployment

```bash
# Development
docker-compose -f docker-compose.dev.yml up

# Production
docker-compose -f docker-compose.prod.yml up -d
```

See [Deployment Guide](docs/deployment/DEPLOYMENT.md) for detailed instructions.

### Manual Deployment

See [Deployment Checklist](docs/deployment/DEPLOYMENT_CHECKLIST.md) for step-by-step production setup.

## Support & Resources

- **Documentation**: [/docs](docs/)
- **Issues**: [GitHub Issues](https://github.com/your-org/epitech-school-app/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-org/epitech-school-app/discussions)

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built for Epitech Africa - Abidjan Campus
- Powered by React, Node.js, and MongoDB
- Icons by Lucide
- Styled with Tailwind CSS

---

**Made with ❤️ for Epitech Africa**
