# Epitech Docker Stack - Quick Start Guide

## First Time Setup (5 minutes)

```bash
# 1. Navigate to project directory
cd epitech-school-app

# 2. Copy environment file
cp .env.example .env

# 3. (Optional) Edit .env if you want custom passwords
nano .env

# 4. Initialize the entire stack
make init

# 5. Wait for services to be ready (~60 seconds)
make status
```

## Access Your Services

Once `make status` shows all services as healthy:

| What | URL | Login |
|------|-----|-------|
| **Main App** | http://localhost | Use app credentials |
| **Traefik Dashboard** | http://localhost:8082 | No login |
| **Mongo Admin** | http://localhost/mongo-admin | admin / admin123 |
| **MinIO Storage** | http://localhost/minio-console | minioadmin / minioadmin123 |
| **DocuSeal** | http://localhost/docuseal | admin@epitech.ci / Admin123! |
| **Moodle LMS** | http://localhost/moodle | admin / Admin123! |

## Daily Commands

```bash
# Start everything
make up

# View logs (all services)
make logs

# View logs (specific service)
make logs-api
make logs-moodle

# Stop everything (keeps data)
make down

# Restart a service
make restart-api
make restart-moodle
```

## Common Tasks

### Check if everything is working
```bash
make health
make status
```

### Access database
```bash
# MongoDB shell
make shell-mongo

# PostgreSQL shell
make shell-postgres
```

### Backup database
```bash
make backup-mongo
```

### Fix Moodle if it's restarting
```bash
make fix-moodle
make rebuild-moodle
```

### See all available commands
```bash
make help
```

## Troubleshooting

**Problem**: Service not starting
```bash
# Step 1: Check status
make status

# Step 2: View logs
make logs-SERVICE

# Step 3: Restart service
make restart-SERVICE
```

**Problem**: Port already in use
```bash
# Find what's using the port
lsof -i :80

# Stop the conflicting service or change port in docker-compose.yml
```

**Problem**: Need to reset everything
```bash
# Stop and remove all data (WARNING: deletes everything)
make down-volumes

# Reinitialize
make init
```

## Project Structure

```
epitech-school-app/
├── docker-compose.yml          # All services defined here
├── Makefile                    # All commands (make help)
├── .env                        # Your configuration (copy from .env.example)
├── .env.example                # Template with defaults
├── DOCKER_STACK_REPORT.md      # Complete overview
├── docs/
│   └── deployment/
│       ├── DOCKER.md           # Detailed documentation
│       └── TRAEFIK_MIGRATION.md # Traefik vs Nginx guide
└── docker/                     # Service-specific files
    ├── docuseal-init.sh
    ├── moodle-entrypoint-nginx.sh
    └── ...
```

## Architecture Overview

```
         http://localhost
              │
         ┌────▼─────┐
         │ TRAEFIK  │ (Port 80, Dashboard: 8082)
         └────┬─────┘
              │
    ┌─────────┼─────────┬──────────┬────────┐
    │         │         │          │        │
┌───▼───┐ ┌──▼──┐ ┌────▼────┐ ┌───▼───┐ ┌─▼───┐
│  App  │ │ API │ │ Moodle  │ │DocuSeal│ │MinIO│
└───────┘ └──┬──┘ └────┬────┘ └───┬────┘ └─────┘
             │         │          │
        ┌────┴────┬────┴──────────┴──┐
        │         │                   │
    ┌───▼──┐  ┌──▼──────┐      ┌─────▼─────┐
    │MongoDB│ │MariaDB  │      │PostgreSQL │
    └───────┘ └─────────┘      └───────────┘
```

## Need Help?

1. **Check documentation**: `docs/deployment/DOCKER.md`
2. **See all commands**: `make help`
3. **View service logs**: `make logs-SERVICE`
4. **Check Traefik dashboard**: http://localhost:8082
5. **Read complete report**: `DOCKER_STACK_REPORT.md`

## Production Deployment

Before deploying to production:

1. Change all passwords in `.env`
2. Generate secrets: `openssl rand -hex 32`
3. Set your domain name
4. Enable HTTPS (Let's Encrypt)
5. Review security checklist in `DOCKER_STACK_REPORT.md`

See `docs/deployment/DOCKER.md` for complete production guide.

---

**Stack Version**: 1.0.0
**Last Updated**: 2026-01-26

**Quick Commands**:
- `make init` - First setup
- `make up` - Start
- `make down` - Stop
- `make logs` - View logs
- `make status` - Check status
- `make help` - All commands
