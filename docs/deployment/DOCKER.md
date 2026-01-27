# Epitech School Management Platform - Docker Stack Documentation

## Table of Contents
- [Overview](#overview)
- [Architecture](#architecture)
- [Services](#services)
- [Quick Start](#quick-start)
- [Service URLs](#service-urls)
- [Environment Configuration](#environment-configuration)
- [Traefik Reverse Proxy](#traefik-reverse-proxy)
- [Database Management](#database-management)
- [Troubleshooting](#troubleshooting)
- [Backup and Restore](#backup-and-restore)
- [Production Deployment](#production-deployment)

---

## Overview

The Epitech School Management Platform uses a modern, containerized architecture with Docker Compose orchestrating multiple services. The stack includes:

- **Traefik v3.0** - Dynamic reverse proxy and load balancer
- **MongoDB 7** - Main application database
- **Mongo Express** - MongoDB web admin interface
- **PostgreSQL 15** - DocuSeal database
- **MariaDB 10.11** - Moodle database
- **Redis 7** - Caching and job queue
- **MinIO** - S3-compatible object storage
- **DocuSeal** - Electronic signature platform
- **Moodle** - Learning management system
- **Node.js API** - Backend REST API
- **React App** - Frontend application (Vite + React 19)

All services are interconnected via a custom Docker bridge network (`epitech-network`) and routed through Traefik for unified access.

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                          TRAEFIK (Port 80)                      │
│                     Reverse Proxy & Dashboard                   │
└────┬─────────┬──────────┬─────────┬──────────┬────────┬────────┘
     │         │          │         │          │        │
┌────▼───┐ ┌──▼──────┐ ┌─▼───────┐ ┌▼────────┐ ┌▼──────▼───┐ ┌──▼────────┐
│  App   │ │   API   │ │ Moodle  │ │DocuSeal │ │   MinIO   │ │  Mongo    │
│ React  │ │ Node.js │ │  LMS    │ │  Docs   │ │  Storage  │ │  Admin    │
└────────┘ └────┬────┘ └────┬────┘ └────┬────┘ └───────────┘ └─────┬─────┘
                │           │           │                           │
           ┌────▼───────────▼───────────▼───────────┐          ┌───▼──────┐
           │         EPITECH NETWORK                │          │ MongoDB  │
           │      (Bridge: 172.20.0.0/16)           │          └──────────┘
           └────┬──────────┬────────────┬───────────┘
                │          │            │
         ┌──────▼──┐  ┌────▼────┐  ┌───▼──────┐
         │ MongoDB │  │  Redis  │  │PostgreSQL│
         │  (27018)│  │ (Cache) │  │ (5433)   │
         └─────────┘  └─────────┘  └──────────┘
                           │
                      ┌────▼────┐
                      │ MariaDB │
                      │ (Moodle)│
                      └─────────┘
```

**Key Design Decisions:**

1. **Traefik as Reverse Proxy**: Dynamic service discovery, automatic routing, built-in dashboard
2. **Custom Network**: Isolated subnet (172.20.0.0/16) for secure inter-service communication
3. **Health Checks**: All services have comprehensive health monitoring
4. **Volume Persistence**: Named volumes for data durability
5. **Environment-Based Config**: .env file for flexible configuration

---

## Services

### 1. Traefik (Reverse Proxy)
- **Image**: `traefik:v3.0`
- **Container**: `epitech-traefik`
- **Ports**:
  - `80` - HTTP entrypoint
  - `443` - HTTPS entrypoint (future use)
  - `8082` - Traefik dashboard
- **Purpose**: Routes all HTTP traffic to appropriate backend services
- **Dashboard**: http://localhost:8082
- **Health Check**: Built-in ping endpoint

**Features**:
- Dynamic Docker service discovery
- Label-based routing configuration
- Automatic middleware injection (CORS, strip prefix)
- Real-time service monitoring

### 2. MongoDB
- **Image**: `mongo:7`
- **Container**: `epitech-mongodb`
- **Port**: `27018` (host) → `27017` (container)
- **Purpose**: Main application database for student, promotion, module data
- **Credentials**: `admin:admin_password` (configurable via .env)
- **Volume**: `mongodb_data` (persistent)
- **Health Check**: `mongosh` ping command

**Connection String**:
```
mongodb://admin:admin_password@localhost:27018/epitech_school?authSource=admin
```

### 3. Mongo Express (MongoDB Admin UI)
- **Image**: `mongo-express:latest`
- **Container**: `epitech-mongo-admin`
- **URL**: http://localhost/mongo-admin
- **Credentials**: `admin:admin123` (HTTP Basic Auth)
- **Purpose**: Visual MongoDB database management
- **Access via**: Traefik routing with `/mongo-admin` prefix

**Features**:
- Browse collections and documents
- Execute queries
- Import/export data
- View database statistics

### 4. PostgreSQL
- **Image**: `postgres:15-alpine`
- **Container**: `epitech-postgres`
- **Port**: `127.0.0.1:5433:5432` (localhost only)
- **Purpose**: DocuSeal database backend
- **Database**: `docuseal`
- **Credentials**: `docuseal:docuseal_password`
- **Volume**: `postgres_data`

### 5. Redis
- **Image**: `redis:7-alpine`
- **Container**: `epitech-redis`
- **Purpose**:
  - DocuSeal Sidekiq job queue
  - Application caching layer
  - Session storage
- **Volume**: `redis_data` (AOF persistence)
- **Password**: Optional (configure via `REDIS_PASSWORD`)

### 6. MinIO (S3-Compatible Storage)
- **Image**: `minio/minio:latest`
- **Container**: `epitech-minio`
- **Purpose**: Object storage for file uploads (documents, images, exports)
- **Console URL**: http://localhost/minio-console
- **API URL**: http://localhost/minio-api
- **Credentials**: `minioadmin:minioadmin123`
- **Volume**: `minio_data`

**Usage**:
- Upload student documents
- Store exported reports
- Manage admission files

### 7. DocuSeal
- **Image**: `docuseal/docuseal:latest`
- **Container**: `epitech-docuseal`
- **URL**: http://localhost/docuseal
- **Purpose**: Electronic signature and document workflow
- **Admin**: `admin@epitech.ci:Admin123!`
- **Dependencies**: PostgreSQL, Redis
- **Volume**: `docuseal_data`

**Initialization**:
- Auto-configured via `docuseal-init` service
- Creates admin account on first run
- Generates API token automatically

### 8. Moodle (LMS)
- **Image**: Custom build (`Dockerfile.moodle-nginx`)
- **Container**: `epitech-moodle`
- **URL**: http://localhost/moodle
- **Purpose**: Learning management system for tests and courses
- **Admin**: `admin:Admin123!`
- **Database**: MariaDB (`epitech-moodle-db`)
- **Volumes**:
  - `moodle_data` - Moodle codebase
  - `moodle_dataroot` - User files and cache

**Architecture**: Nginx + PHP-FPM in single container

### 9. MariaDB (Moodle Database)
- **Image**: `mariadb:10.11`
- **Container**: `epitech-moodle-db`
- **Purpose**: Moodle database backend
- **Database**: `moodle`
- **Credentials**: `moodle:moodle_password`
- **Volume**: `moodle_db_data`
- **Charset**: `utf8mb4_unicode_ci`

### 10. Epitech API (Backend)
- **Image**: Custom build (`./server/Dockerfile`)
- **Container**: `epitech-api`
- **URL**: http://localhost/api
- **Purpose**: REST API for application logic
- **Port**: Internal `3001`
- **Technologies**: Node.js, Express, Mongoose
- **Health Endpoint**: `/api/health`

**Features**:
- JWT authentication
- Role-based access control
- MongoDB ORM (Mongoose)
- MinIO integration for file uploads

### 11. Epitech App (Frontend)
- **Image**: Custom build (`./Dockerfile.prod`)
- **Container**: `epitech-app`
- **URL**: http://localhost/
- **Purpose**: React SPA frontend
- **Technologies**: React 19, Vite 7, Zustand, Tailwind CSS
- **Server**: Nginx serving static files

**Routing Priority**: Lowest (catch-all for SPA)

---

## Quick Start

### Prerequisites
- Docker Engine 24.0+
- Docker Compose v2.20+
- 4GB+ RAM available
- 10GB+ disk space

### First-Time Setup

```bash
# 1. Clone the repository
cd epitech-school-app

# 2. Initialize the stack (creates .env, builds images, starts services)
make init

# 3. Wait for services to be healthy (check status)
make health

# 4. Access the application
open http://localhost
```

### Daily Development

```bash
# Start all services
make up

# View logs
make logs

# Stop services (keeps data)
make down

# Restart a specific service
make restart-api
```

---

## Service URLs

Once the stack is running, access services at:

| Service | URL | Credentials |
|---------|-----|-------------|
| **Main Application** | http://localhost | (app login) |
| **Traefik Dashboard** | http://localhost:8082 | None (dev mode) |
| **Mongo Admin** | http://localhost/mongo-admin | admin:admin123 |
| **MinIO Console** | http://localhost/minio-console | minioadmin:minioadmin123 |
| **DocuSeal** | http://localhost/docuseal | admin@epitech.ci:Admin123! |
| **Moodle** | http://localhost/moodle | admin:Admin123! |
| **API Health Check** | http://localhost/api/health | None |

**Direct Database Access** (from host):
- **MongoDB**: `localhost:27018`
- **PostgreSQL**: `localhost:5433`

---

## Environment Configuration

### .env File Structure

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

### Key Configuration Sections

#### 1. Application URLs
```bash
VITE_API_URL=http://localhost/api
VITE_DOCUSEAL_URL=http://localhost/docuseal
VITE_MOODLE_URL=http://localhost/moodle
```

#### 2. Database Credentials
```bash
# MongoDB
MONGO_ROOT_USER=admin
MONGO_ROOT_PASSWORD=admin_password

# PostgreSQL (DocuSeal)
POSTGRES_USER=docuseal
POSTGRES_PASSWORD=docuseal_password

# MariaDB (Moodle)
MOODLE_DB_USER=moodle
MOODLE_DB_PASSWORD=moodle_password
```

#### 3. Service Credentials
```bash
# Mongo Express
MONGO_EXPRESS_USER=admin
MONGO_EXPRESS_PASSWORD=admin123

# MinIO
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin123

# DocuSeal
DOCUSEAL_ADMIN_EMAIL=admin@epitech.ci
DOCUSEAL_ADMIN_PASSWORD=Admin123!
```

#### 4. Security (Production)
```bash
# Generate strong secrets for production:
DOCUSEAL_SECRET_KEY=$(openssl rand -hex 32)
REDIS_PASSWORD=$(openssl rand -hex 16)
MINIO_ROOT_PASSWORD=$(openssl rand -hex 16)
```

---

## Traefik Reverse Proxy

### How Traefik Works

Traefik automatically discovers Docker containers and routes traffic based on **labels** defined in `docker-compose.yml`.

### Routing Configuration

Each service defines routing rules via labels:

```yaml
labels:
  - "traefik.enable=true"
  - "traefik.http.routers.SERVICE_NAME.rule=PathPrefix(`/path`)"
  - "traefik.http.routers.SERVICE_NAME.service=SERVICE_NAME"
  - "traefik.http.services.SERVICE_NAME.loadbalancer.server.port=PORT"
```

### Middleware Examples

**Strip Prefix** (for `/mongo-admin` → `/`):
```yaml
- "traefik.http.middlewares.mongo-admin-stripprefix.stripprefix.prefixes=/mongo-admin"
- "traefik.http.routers.mongo-admin.middlewares=mongo-admin-stripprefix"
```

**CORS Headers** (for API):
```yaml
- "traefik.http.middlewares.api-cors.headers.accesscontrolallowmethods=GET,POST,PUT,DELETE,OPTIONS,PATCH"
- "traefik.http.middlewares.api-cors.headers.accesscontrolalloworiginlist=*"
```

### Viewing Active Routes

Access Traefik dashboard at http://localhost:8082 to see:
- Active routers and services
- Middleware chains
- Health check status
- Request metrics

---

## Database Management

### MongoDB Management

#### Via Mongo Express (Web UI)
1. Navigate to http://localhost/mongo-admin
2. Login: `admin:admin123`
3. Browse collections, run queries, export data

#### Via CLI
```bash
# Access MongoDB shell
make shell-mongo

# Or manually:
docker compose exec mongodb mongosh -u admin -p admin_password --authenticationDatabase admin

# List databases
show dbs

# Use epitech database
use epitech_school

# Query collections
db.students.find().pretty()
```

#### Backup MongoDB
```bash
# Automated backup (saves to ./backups/)
make backup-mongo

# Manual backup
docker compose exec -T mongodb mongodump \
  --uri="mongodb://admin:admin_password@localhost:27017/?authSource=admin" \
  --archive > ./backups/mongodb_backup_$(date +%Y%m%d_%H%M%S).archive
```

#### Restore MongoDB
```bash
# Restore from latest backup
make restore-mongo

# Restore from specific file
make restore-mongo BACKUP_FILE=./backups/mongodb_backup_20260126_120000.archive
```

### PostgreSQL Management (DocuSeal)

```bash
# Access PostgreSQL shell
make shell-postgres

# Or manually:
docker compose exec postgres psql -U docuseal -d docuseal

# List tables
\dt

# Query DocuSeal data
SELECT * FROM users;
```

### MinIO Management

Access MinIO Console at http://localhost/minio-console:
1. Login: `minioadmin:minioadmin123`
2. Create buckets
3. Upload objects
4. Manage access policies

---

## Troubleshooting

### Common Issues

#### 1. Moodle Restart Loop

**Symptom**: `docker compose ps` shows Moodle constantly restarting

**Cause**: Shell script format error (CRLF line endings on Windows)

**Solution**:
```bash
make fix-moodle
make rebuild-moodle

# Or manually:
dos2unix docker/moodle-entrypoint-nginx.sh
chmod +x docker/moodle-entrypoint-nginx.sh
docker compose build moodle
docker compose up -d moodle
```

#### 2. Port Conflicts

**Symptom**: `Error: bind: address already in use`

**Solution**:
```bash
# Check which service is using the port
lsof -i :80  # or :27018, :5433, etc.

# Stop conflicting service or change port in docker-compose.yml
# Example: Change MongoDB port
ports:
  - "27019:27017"  # Instead of 27018
```

#### 3. Service Unhealthy

**Check logs**:
```bash
# All services
make logs

# Specific service
make logs-api
make logs-moodle
make logs-traefik
```

**Restart service**:
```bash
make restart-api
make restart-moodle

# Or reset completely
make reset-service SERVICE=moodle
```

#### 4. Traefik Dashboard 404

**Symptom**: http://localhost:8082 returns 404

**Cause**: Traefik service not running or API not exposed

**Solution**:
```bash
# Check Traefik status
docker compose ps traefik

# View Traefik logs
make logs-traefik

# Restart Traefik
docker compose restart traefik
```

#### 5. MongoDB Connection Refused

**Symptom**: API cannot connect to MongoDB

**Check**:
```bash
# 1. Verify MongoDB is healthy
docker compose ps mongodb

# 2. Test connection from API container
docker compose exec epitech-api sh
nc -zv mongodb 27017

# 3. Check MongoDB logs
make logs-mongo
```

#### 6. Frontend SPA Routes 404

**Symptom**: Direct navigation to `/students` returns 404

**Cause**: Nginx not configured for SPA fallback

**Solution**: Ensure `nginx.conf` has:
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### Debug Commands

```bash
# Service status
make status

# Health checks
make health

# Enter container shell
make shell-api
make shell-moodle

# View service configuration
docker compose config

# View resource usage
docker stats

# Network inspection
docker network inspect epitech-network
```

---

## Backup and Restore

### Automated Backups

```bash
# Backup all databases
make backup-all

# Backup MongoDB only
make backup-mongo
```

Backups are stored in `./backups/` with timestamp:
```
./backups/
  mongodb_backup_20260126_120000.archive
```

### Manual Backup

#### MongoDB
```bash
docker compose exec -T mongodb mongodump \
  --uri="mongodb://admin:admin_password@localhost:27017/?authSource=admin" \
  --archive > mongodb_backup.archive
```

#### PostgreSQL (DocuSeal)
```bash
docker compose exec -T postgres pg_dump -U docuseal docuseal > docuseal_backup.sql
```

#### MariaDB (Moodle)
```bash
docker compose exec -T moodle-db mysqldump \
  -u moodle -pmoodle_password moodle > moodle_backup.sql
```

### Restore

#### MongoDB
```bash
# From latest backup
make restore-mongo

# From specific file
docker compose exec -T mongodb mongorestore \
  --uri="mongodb://admin:admin_password@localhost:27017/?authSource=admin" \
  --archive < mongodb_backup.archive
```

#### PostgreSQL
```bash
docker compose exec -T postgres psql -U docuseal -d docuseal < docuseal_backup.sql
```

### Backup Schedule (Production)

Set up cron job for automated backups:

```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * cd /path/to/epitech-school-app && make backup-all
```

---

## Production Deployment

### Pre-Deployment Checklist

- [ ] Update `.env` with production values
- [ ] Generate strong secrets (see below)
- [ ] Configure domain name in `.env`
- [ ] Enable HTTPS (Let's Encrypt)
- [ ] Disable Traefik insecure API
- [ ] Set up automated backups
- [ ] Configure external database (optional)
- [ ] Set up monitoring (Prometheus, Grafana)
- [ ] Configure log aggregation
- [ ] Review security headers
- [ ] Enable Redis password
- [ ] Change all default passwords

### Generate Production Secrets

```bash
# DocuSeal Secret Key (min 32 chars)
openssl rand -hex 32

# Redis Password
openssl rand -hex 16

# MinIO Password
openssl rand -hex 16

# JWT Secret
openssl rand -hex 32
```

### Production .env Example

```bash
NODE_ENV=production

# Domain
DOCUSEAL_HOST=app.epitech.ci
VITE_API_URL=https://app.epitech.ci/api
VITE_PUBLIC_URL=https://app.epitech.ci

# Security
DOCUSEAL_SECRET_KEY=<generated-secret-32-chars>
REDIS_PASSWORD=<generated-password>
MINIO_ROOT_PASSWORD=<strong-password>
FORCE_SSL=true

# CORS
CORS_ALLOWED_ORIGINS=https://app.epitech.ci

# Strong passwords
MONGO_ROOT_PASSWORD=<strong-password>
POSTGRES_PASSWORD=<strong-password>
MOODLE_DB_PASSWORD=<strong-password>
```

### Enable HTTPS with Let's Encrypt

Update `docker-compose.yml` Traefik configuration:

```yaml
traefik:
  command:
    - "--certificatesresolvers.letsencrypt.acme.email=admin@epitech.ci"
    - "--certificatesresolvers.letsencrypt.acme.storage=/certificates/acme.json"
    - "--certificatesresolvers.letsencrypt.acme.httpchallenge.entrypoint=web"
    - "--api.dashboard=true"
    - "--api.insecure=false"  # Disable insecure API
```

Update service labels:
```yaml
labels:
  - "traefik.http.routers.api.entrypoints=websecure"
  - "traefik.http.routers.api.tls.certresolver=letsencrypt"
```

### Production Docker Compose Overrides

Create `docker-compose.prod.override.yml`:

```yaml
version: '3.8'

services:
  traefik:
    command:
      - "--api.insecure=false"
      - "--certificatesresolvers.letsencrypt.acme.email=admin@epitech.ci"
    ports:
      - "443:443"

  mongodb:
    command: mongod --auth

  redis:
    command: redis-server --requirepass ${REDIS_PASSWORD}
```

Deploy:
```bash
docker compose -f docker-compose.yml -f docker-compose.prod.override.yml up -d
```

### Monitoring

Add Prometheus + Grafana to stack:

```yaml
  prometheus:
    image: prom/prometheus
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    networks:
      - epitech-network

  grafana:
    image: grafana/grafana
    ports:
      - "3000:3000"
    volumes:
      - grafana_data:/var/lib/grafana
    networks:
      - epitech-network
```

---

## Maintenance

### Updating Services

```bash
# Pull latest images
docker compose pull

# Rebuild custom images
docker compose build

# Restart with new images
docker compose up -d
```

### Cleaning Up

```bash
# Remove stopped containers and unused images
make clean

# Deep clean (removes all unused resources)
make prune

# Remove specific service data (WARNING: deletes data!)
docker volume rm epitech-school-app_moodle_data
```

### Log Rotation

Configure Docker log rotation in `/etc/docker/daemon.json`:

```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
```

---

## Support

For issues or questions:
1. Check logs: `make logs-SERVICE`
2. Review Traefik dashboard: http://localhost:8082
3. Verify service health: `make health`
4. Consult this documentation
5. Contact DevOps team

---

**Last Updated**: 2026-01-26
**Stack Version**: 1.0.0
**Traefik Version**: 3.0
**Docker Compose Version**: 3.8
