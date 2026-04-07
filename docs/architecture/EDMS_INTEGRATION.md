# EDMS × Zeno Integration Architecture

> **Status**: Design Draft — ARCH
> **Date**: 2026-03-25
> **Author**: Solution Architect (Zeno Team)

---

## 1. Executive Summary

EDMS (Enterprise Dataset Management System) is a **schema-driven CRUD platform** that auto-generates REST APIs, admin UIs, and tooling from JSON schema definitions. Zeno (Epitech School App) is a **domain-rich school management platform** with specialized UX, multi-portal architecture, and 58 Mongoose models.

**Integration strategy**: EDMS becomes the **data engine** underneath Zeno. Rather than maintaining 58 hand-written models + 65 route modules, entities are progressively defined as EDMS `DatasetSchema` objects. Zeno retains its specialized frontend, portals, and business logic — but delegates CRUD, validation, search, and audit to EDMS.

```
┌─────────────────────────────────────────────────────────────┐
│                     epitech.africa                          │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
│  │ Landing  │  │  Zeno    │  │  EDMS    │  │  Portals  │  │
│  │ (Astro)  │  │  SPA     │  │  Admin   │  │  (React)  │  │
│  │    /     │  │  /app/   │  │  /admin/ │  │ *.epitech │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └─────┬─────┘  │
│       │              │             │               │        │
│  ─────┼──────────────┼─────────────┼───────────────┼─────── │
│       │         T R A E F I K  (reverse proxy)     │        │
│  ─────┼──────────────┼─────────────┼───────────────┼─────── │
│       │              │             │               │        │
│       │         ┌────┴─────┐  ┌───┴────┐          │        │
│       │         │ Zeno API │  │  EDMS  │          │        │
│       │         │ /api/*   │  │/edms/* │          │        │
│       │         │ :3002    │  │ :3000  │          │        │
│       │         └────┬─────┘  └───┬────┘          │        │
│       │              │            │                │        │
│  ─────┼──────────────┼────────────┼────────────────┼─────── │
│       │              │    S H A R E D              │        │
│       │         ┌────┴────────────┴────┐           │        │
│       │         │     MongoDB 7.0      │           │        │
│       │         │  epitech_school (db)  │           │        │
│       │         └──────────────────────┘           │        │
│       │         ┌──────────────────────┐           │        │
│       │         │      Redis 7.4       │           │        │
│       │         │  cache + BullMQ      │           │        │
│       │         └──────────────────────┘           │        │
│       │         ┌────────┐ ┌────────┐ ┌────────┐  │        │
│       │         │ MinIO  │ │Permify │ │DocuSeal│  │        │
│       │         └────────┘ └────────┘ └────────┘  │        │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Routing Architecture

### 2.1 URL Space Allocation

| Path Prefix | Service | Port | Purpose |
|-------------|---------|------|---------|
| `/` | Nginx (Astro) | 80 | Landing page (main domain only) |
| `/app/*` | Nginx (React SPA) | 80 | Zeno frontend (all subdomains) |
| `/admin/*` | EDMS Admin | 3000 | EDMS admin UI (staff subdomain only) |
| `/api/*` | Zeno Express | 3002 | Zeno custom API (auth, portals, business logic) |
| `/edms/*` | EDMS Express | 3000 | EDMS auto-generated CRUD API |
| `/health` | Both | - | Health checks (per service) |

### 2.2 Traefik Rules

```yaml
# docker-compose.yml — EDMS service labels
edms:
  labels:
    - "traefik.enable=true"
    # EDMS API routes
    - "traefik.http.routers.edms-api.rule=PathPrefix(`/edms`)"
    - "traefik.http.routers.edms-api.entrypoints=websecure"
    - "traefik.http.routers.edms-api.tls=true"
    - "traefik.http.routers.edms-api.service=edms-api"
    - "traefik.http.services.edms-api.loadbalancer.server.port=3000"
    # EDMS Admin UI (staff-only via forwardAuth)
    - "traefik.http.routers.edms-admin.rule=PathPrefix(`/admin`)"
    - "traefik.http.routers.edms-admin.entrypoints=websecure"
    - "traefik.http.routers.edms-admin.tls=true"
    - "traefik.http.routers.edms-admin.middlewares=services-auth@docker"
    - "traefik.http.routers.edms-admin.service=edms-admin"
    - "traefik.http.services.edms-admin.loadbalancer.server.port=3000"
```

### 2.3 EDMS API Prefix Change

EDMS supports configurable `API_PREFIX`. Set it to `/edms` to avoid collision with Zeno's `/api`:

```typescript
// EDMS server configuration
const app = createApp({
  apiPrefix: '/edms',      // All EDMS routes under /edms/*
  publicPrefix: '/public',  // Public API if needed
  // ...
});
```

**Result**:
```
GET  /edms/students          → EDMS auto-CRUD
GET  /edms/students/:id      → EDMS auto-CRUD
GET  /edms/_schemas           → EDMS schema introspection
GET  /edms/_stats             → EDMS dashboard stats
GET  /api/student-portal/*    → Zeno custom portal logic
POST /api/auth/login          → Zeno authentication
```

### 2.4 Nginx Updates

Add to the existing `nginx.conf`:

```nginx
# EDMS Admin UI — staff/admin only
location /admin/ {
    proxy_pass http://edms:3000/admin/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

# EDMS API
location /edms/ {
    proxy_pass http://edms:3000/edms/;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header Authorization $http_authorization;
}
```

---

## 3. Authentication Unification

### 3.1 Strategy: Shared JWT Secret

Both systems share the **same `JWT_SECRET`**. Zeno remains the **identity provider** (login, OAuth, registration). EDMS **validates** tokens issued by Zeno.

```
┌──────────┐    POST /api/auth/login    ┌──────────┐
│  Browser  │ ─────────────────────────→ │ Zeno API │
│           │ ←───────────────────────── │  :3002   │
│           │    { token: "eyJ..." }     └──────────┘
│           │                               │
│           │    GET /edms/students          │  Same JWT_SECRET
│           │    Authorization: Bearer eyJ.. │
│           │ ─────────────────────────→ ┌──────────┐
│           │ ←───────────────────────── │ EDMS API │
│           │    { data: [...] }         │  :3000   │
└──────────┘                             └──────────┘
```

### 3.2 Token Format Alignment

**Current Zeno JWT payload**:
```json
{
  "id": "507f1f77bcf86cd799439011",
  "email": "admin@epitech.africa",
  "role": "admin",
  "type": "user",
  "teams": ["pedagogy", "admissions"]
}
```

**EDMS expects**:
```json
{
  "sub": "507f1f77bcf86cd799439011",
  "email": "admin@epitech.africa",
  "roles": ["admin"],
  "permissions": ["students:*", "grades:*"]
}
```

**Alignment**: Modify Zeno's `generateToken()` to include EDMS-compatible claims:

```javascript
// server/src/middleware/auth.js — Updated token generation
const generateToken = (user) => {
  return jwt.sign(
    {
      // Zeno claims (keep existing)
      id: user._id,
      email: user.email,
      role: user.role,
      type: user.type || 'user',
      teams: user.teams || [],
      // EDMS-compatible claims (add new)
      sub: user._id.toString(),          // EDMS reads 'sub'
      roles: [user.role],                // EDMS reads 'roles' array
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};
```

### 3.3 EDMS Auth Configuration

```typescript
// EDMS server setup
import { JwtStrategy } from '@edms/auth';

const jwt = new JwtStrategy({
  secret: process.env.JWT_SECRET,  // Same secret as Zeno
  // Don't set expiresIn — EDMS only validates, doesn't issue tokens
});

const app = createApp({
  authMiddleware: createAuthMiddleware({
    strategies: [jwt],
    required: true,  // All EDMS routes require auth
  }),
  // Map Zeno roles to EDMS permissions
  requirePermission: (permission) => (req, res, next) => {
    const user = req.user;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });

    // Admin/director bypass
    if (['admin', 'director'].includes(user.role)) return next();

    // Map Zeno teams to EDMS permissions
    const teamPermissions = mapTeamsToPermissions(user.teams, user.role);
    if (teamPermissions.includes(permission) || teamPermissions.includes('*:*')) {
      return next();
    }

    return res.status(403).json({ error: 'Forbidden' });
  },
});
```

### 3.4 RBAC Mapping

```typescript
// Zeno role → EDMS permissions mapping
const ROLE_PERMISSIONS = {
  admin:     ['*:*'],
  director:  ['*:*'],
  pedagogy:  ['students:*', 'promotions:*', 'modules:*', 'grades:*', 'attendance:*'],
  daf:       ['students:read', 'payments:*', 'finance:*'],
  admissions:['candidates:*', 'enrollments:*', 'students:read'],
  career:    ['students:read', 'internships:*', 'companies:*', 'alumni:*'],
  campus:    ['events:*', 'rooms:*', 'inventory:*'],
  marketing: ['candidates:read', 'campaigns:*', 'analytics:read'],
  student:   ['students:read:own', 'grades:read:own', 'attendance:read:own'],
  parent:    ['students:read:child', 'grades:read:child', 'attendance:read:child'],
  partner:   ['meetings:read:own', 'partners:read:own'],
  alumni:    ['alumni:read:own', 'mentoring:*'],
};

function mapTeamsToPermissions(teams, role) {
  const perms = new Set(ROLE_PERMISSIONS[role] || []);
  for (const team of teams) {
    const teamPerms = ROLE_PERMISSIONS[team];
    if (teamPerms) teamPerms.forEach(p => perms.add(p));
  }
  return [...perms];
}
```

---

## 4. Data Architecture

### 4.1 Single MongoDB, Shared Database

Both systems connect to the **same MongoDB instance and database** (`epitech_school`). EDMS reads/writes the same collections that Zeno's Mongoose models define.

```
MongoDB: epitech_school
├── users           ← Zeno writes (auth), EDMS reads
├── students        ← Both read/write (EDMS schema + Zeno custom logic)
├── promotions      ← Both read/write
├── modules         ← Both read/write
├── grades          ← Both read/write
├── attendances     ← Both read/write
├── candidates      ← Both read/write
├── payments        ← Both read/write
├── events          ← Both read/write
├── companies       ← Both read/write
├── ...
├── _edms_schemas   ← EDMS-only (dynamic schema registry)
├── _edms_audit     ← EDMS-only (audit log)
└── _edms_files     ← EDMS-only (file metadata)
```

### 4.2 Storage Adapter Configuration

EDMS `MongoAdapter` connects to the same URI:

```typescript
import { MongoAdapter } from '@edms/storage';

const storage = new MongoAdapter(process.env.MONGODB_URI);
// MONGODB_URI=mongodb://admin:xxx@mongo:27017/epitech_school
```

### 4.3 Collection Name Alignment

EDMS uses `schema.id` as the collection name (lowercase plural by convention). Zeno's Mongoose models use the same convention. **They must match exactly**:

| Zeno Mongoose Model | Collection Name | EDMS Schema ID |
|---------------------|-----------------|-----------------|
| `Student` | `students` | `students` |
| `Promotion` | `promotions` | `promotions` |
| `Module` | `modules` | `modules` |
| `Grade` | `grades` | `grades` |
| `Attendance` | `attendances` | `attendances` |
| `Candidate` | `candidates` | `candidates` |
| `Payment` | `payments` | `payments` |
| `Event` | `events` | `events` |
| `Company` | `companies` | `companies` |
| `User` | `users` | `users` |

### 4.4 Index Compatibility

EDMS auto-creates indexes from schema definitions. Ensure no conflicts with existing Mongoose indexes:

```typescript
// EDMS schema example
const studentsSchema: DatasetSchema = {
  id: 'students',
  // EDMS will NOT auto-create indexes if manageIndexes: false
  storage: { manageIndexes: false },  // Let Mongoose own indexes
  // ...
};
```

**Rule**: During migration, set `manageIndexes: false` on all EDMS schemas to avoid index conflicts with Mongoose.

---

## 5. API Integration

### 5.1 Frontend API Client Update

Add EDMS API support to the existing `ApiService`:

```javascript
// src/services/apiService.js — Add EDMS methods

class ApiService {
  // ... existing Zeno API methods ...

  // EDMS base URL (same origin, different prefix)
  get edmsBaseUrl() {
    // In production: /edms (same domain)
    // In dev: http://localhost:3000/edms (EDMS dev server)
    if (import.meta.env.VITE_EDMS_URL) {
      return import.meta.env.VITE_EDMS_URL;
    }
    if (import.meta.env.PROD) {
      return '/edms';
    }
    return 'http://localhost:3000/edms';
  }

  // Generic EDMS dataset methods
  async edmsQuery(datasetId, params = {}) {
    return this.request(`${this.edmsBaseUrl}/${datasetId}`, { params });
  }

  async edmsGet(datasetId, id) {
    return this.request(`${this.edmsBaseUrl}/${datasetId}/${id}`);
  }

  async edmsCreate(datasetId, data) {
    return this.request(`${this.edmsBaseUrl}/${datasetId}`, {
      method: 'POST',
      data,
    });
  }

  async edmsUpdate(datasetId, id, data) {
    return this.request(`${this.edmsBaseUrl}/${datasetId}/${id}`, {
      method: 'PUT',
      data,
    });
  }

  async edmsDelete(datasetId, id) {
    return this.request(`${this.edmsBaseUrl}/${datasetId}/${id}`, {
      method: 'DELETE',
    });
  }

  async edmsBulk(datasetId, operation, data) {
    const path = operation === 'delete' ? 'bulk/delete' : 'bulk';
    const method = operation === 'create' ? 'POST' : 'PUT';
    return this.request(`${this.edmsBaseUrl}/${datasetId}/${path}`, {
      method: operation === 'delete' ? 'POST' : method,
      data,
    });
  }

  async edmsStats(datasetId) {
    return this.request(`${this.edmsBaseUrl}/${datasetId}/stats`);
  }
}
```

### 5.2 Zustand Store Integration

Create a bridge store that wraps EDMS API calls:

```javascript
// src/store/edmsStore.js
import { create } from 'zustand';
import api from '../services/apiService';

export const useEdmsStore = create((set, get) => ({
  // Cache per dataset
  cache: {},
  loading: {},

  // Generic fetch for any EDMS dataset
  fetchDataset: async (datasetId, params = {}) => {
    set(state => ({ loading: { ...state.loading, [datasetId]: true } }));
    try {
      const response = await api.edmsQuery(datasetId, params);
      set(state => ({
        cache: { ...state.cache, [datasetId]: response.data },
        loading: { ...state.loading, [datasetId]: false },
      }));
      return response;
    } catch (error) {
      set(state => ({ loading: { ...state.loading, [datasetId]: false } }));
      throw error;
    }
  },

  // Fetch single entity
  fetchEntity: async (datasetId, id) => {
    return api.edmsGet(datasetId, id);
  },

  // CRUD operations
  createEntity: async (datasetId, data) => api.edmsCreate(datasetId, data),
  updateEntity: async (datasetId, id, data) => api.edmsUpdate(datasetId, id, data),
  deleteEntity: async (datasetId, id) => api.edmsDelete(datasetId, id),
}));
```

### 5.3 Gradual Migration Pattern

During migration, Zeno pages can switch from `apiStore` to `edmsStore` one dataset at a time:

```javascript
// Before (Zeno-only):
const { students, fetchStudents } = useApiStore();

// After (EDMS-backed):
const { cache, fetchDataset } = useEdmsStore();
useEffect(() => { fetchDataset('students', { page: 1, per_page: 25 }); }, []);
const students = cache.students?.data || [];
```

---

## 6. Schema Strategy

### 6.1 Converting Mongoose Models to EDMS Schemas

Each Zeno Mongoose model becomes an EDMS `DatasetSchema`. Example conversion:

**Before** (Mongoose — `server/src/models/Student.js`):
```javascript
const studentSchema = new Schema({
  firstName:    { type: String, required: true },
  lastName:     { type: String, required: true },
  email:        { type: String, required: true, unique: true },
  promotion:    { type: Schema.Types.ObjectId, ref: 'Promotion' },
  status:       { type: String, enum: ['active', 'suspended', 'graduated', 'expelled'], default: 'active' },
  gpa:          { type: Number, min: 0, max: 4 },
  enrolledAt:   { type: Date, default: Date.now },
}, { timestamps: true });
```

**After** (EDMS Schema — `edms/schemas/students.ts`):
```typescript
export const studentsSchema: DatasetSchema = {
  id: 'students',
  label: 'Étudiants',
  icon: 'GraduationCap',
  entityType: 'student',

  fields: [
    { key: 'firstName', type: 'string', label: 'Prénom', required: true },
    { key: 'lastName', type: 'string', label: 'Nom', required: true },
    { key: 'email', type: 'email', label: 'Email', required: true, unique: true },
    { key: 'promotion', type: 'reference', label: 'Promotion', ref: 'promotions' },
    { key: 'status', type: 'select', label: 'Statut',
      options: [
        { value: 'active', label: 'Actif', color: 'green' },
        { value: 'suspended', label: 'Suspendu', color: 'amber' },
        { value: 'graduated', label: 'Diplômé', color: 'blue' },
        { value: 'expelled', label: 'Exclu', color: 'red' },
      ],
      default: 'active',
    },
    { key: 'gpa', type: 'number', label: 'GPA', min: 0, max: 4 },
    { key: 'enrolledAt', type: 'date', label: 'Date d\'inscription', default: 'now' },
  ],

  columns: [
    { key: 'lastName', label: 'Nom' },
    { key: 'firstName', label: 'Prénom' },
    { key: 'email', label: 'Email', render: 'link' },
    { key: 'promotion', label: 'Promotion', render: 'reference' },
    { key: 'status', label: 'Statut', render: 'statusBadge' },
    { key: 'gpa', label: 'GPA', render: 'number' },
  ],

  filters: [
    { key: 'status', type: 'select', label: 'Statut' },
    { key: 'promotion', type: 'select', label: 'Promotion', ref: 'promotions' },
  ],

  search: { fields: ['firstName', 'lastName', 'email'] },

  permissions: {
    create: 'students:create',
    read: 'students:read',
    update: 'students:update',
    delete: 'students:delete',
  },

  storage: { manageIndexes: false },  // Phase 1: Mongoose owns indexes
};
```

### 6.2 Schema File Organization

```
edms/
├── schemas/
│   ├── index.ts              # Exports all schemas
│   ├── students.ts           # Student schema
│   ├── promotions.ts         # Promotion schema
│   ├── modules.ts            # Module schema
│   ├── grades.ts             # Grade schema
│   ├── attendances.ts        # Attendance schema
│   ├── candidates.ts         # Candidate/admission schema
│   ├── payments.ts           # Payment schema
│   ├── events.ts             # Event schema
│   ├── companies.ts          # Company schema
│   ├── users.ts              # User schema (read-only for EDMS)
│   └── ...                   # 48 more schemas
├── hooks/
│   ├── students.ts           # Student lifecycle hooks
│   ├── grades.ts             # Grade calculation hooks
│   └── ...
├── actions/
│   ├── students.ts           # Custom actions (graduate, suspend, etc.)
│   └── ...
├── workflows/
│   ├── admissions.ts         # Admission pipeline workflow
│   └── ...
├── server.ts                 # EDMS app entry point
├── Dockerfile
└── package.json
```

### 6.3 Business Logic Migration

Zeno's custom Express routes contain business logic beyond CRUD. These map to EDMS concepts:

| Zeno Pattern | EDMS Equivalent |
|-------------|-----------------|
| Route middleware | `schema.middleware` |
| Pre-save hooks | `hooks.beforeCreate` / `hooks.beforeUpdate` |
| Post-save side effects | `hooks.afterCreate` / `hooks.afterUpdate` |
| Complex queries | `hooks.beforeFind` (add filters) |
| Custom endpoints | `schema.actions.custom[]` + `actionHandlers` |
| Multi-step workflows | `schema.workflows[]` + `workflowSteps` |
| Event emissions | `eventHandlers` registry |
| Background jobs | `jobBackend` (BullMQ) |
| Calculated fields | `schema.fields[].computed` or afterFind hooks |

---

## 7. Docker Compose Merge

### 7.1 Unified docker-compose.yml

Add EDMS as a new service in the existing Zeno compose file:

```yaml
# Add to existing docker-compose.yml

services:
  # ... existing services (mongo, redis, minio, docuseal, permify, dozzle, epitech-api, epitech-app) ...

  edms:
    build:
      context: ../EDMS          # Relative path to EDMS repo
      dockerfile: Dockerfile
    container_name: edms
    restart: unless-stopped
    environment:
      NODE_ENV: ${NODE_ENV:-development}
      PORT: 3000
      MONGO_URI: mongodb://${MONGO_ROOT_USER:-admin}:${MONGO_ROOT_PASSWORD}@mongo:27017/epitech_school?authSource=admin
      REDIS_URL: redis://redis:6379
      JWT_SECRET: ${JWT_SECRET}          # SAME secret as Zeno
      API_PREFIX: /edms
      CORS_ORIGIN: ${CORS_ALLOWED_ORIGINS}
      UPLOAD_DIR: /app/uploads
      ENABLE_AUDIT: "true"
      ENABLE_JOBS: "true"
    volumes:
      - edms-uploads:/app/uploads
    depends_on:
      mongo:
        condition: service_healthy
      redis:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "wget", "--no-verbose", "--tries=1", "--spider", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
    networks:
      - epitech-network
    labels:
      - "traefik.enable=true"
      # EDMS API
      - "traefik.http.routers.edms-api.rule=PathPrefix(`/edms`)"
      - "traefik.http.routers.edms-api.entrypoints=websecure"
      - "traefik.http.routers.edms-api.tls=true"
      - "traefik.http.routers.edms-api.service=edms-api"
      - "traefik.http.services.edms-api.loadbalancer.server.port=3000"
      # EDMS Admin (staff-only)
      - "traefik.http.routers.edms-admin.rule=PathPrefix(`/admin`)"
      - "traefik.http.routers.edms-admin.entrypoints=websecure"
      - "traefik.http.routers.edms-admin.tls=true"
      - "traefik.http.routers.edms-admin.middlewares=services-auth@docker"
      - "traefik.http.routers.edms-admin.service=edms-admin"
      - "traefik.http.services.edms-admin.loadbalancer.server.port=3000"

volumes:
  edms-uploads:
```

### 7.2 Dev Docker Compose Override

```yaml
# docker-compose.dev.yml — add EDMS dev overrides
services:
  edms:
    build:
      context: ../EDMS
      target: builder      # Use dev stage
    ports:
      - "3000:3000"        # Direct access in dev
    volumes:
      - ../EDMS/packages:/app/packages    # Hot reload
      - ../EDMS/examples:/app/examples
    environment:
      NODE_ENV: development
```

---

## 8. Vite Dev Proxy

### 8.1 Add EDMS Proxy to Vite Config

```javascript
// vite.config.js — Add EDMS proxy alongside existing proxies
export default defineConfig({
  server: {
    proxy: {
      // Existing Zeno proxies
      '/api/docuseal': { target: 'http://localhost:3000', changeOrigin: true },
      '/api/docs': { target: 'http://localhost:3002', changeOrigin: true },
      '/api': { target: 'http://localhost:3002', changeOrigin: true },

      // NEW: EDMS proxy
      '/edms': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/admin': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
});
```

---

## 9. Migration Plan

### Phase 1: Sidecar (Week 1-2) — EDMS runs alongside, no data migration

**Goal**: EDMS is deployed and accessible, sharing auth and database. No Zeno code changes.

```
[ ] Deploy EDMS container in Docker Compose
[ ] Configure shared JWT_SECRET
[ ] Configure EDMS with API_PREFIX=/edms
[ ] Add Traefik routing rules for /edms/* and /admin/*
[ ] Add Vite dev proxy for /edms
[ ] Verify EDMS admin UI accessible at /admin/
[ ] Verify EDMS health check at /edms/_config
[ ] Test: login via Zeno → use same token to call /edms/* → success
```

**Validation**: Admin user can log in via Zeno, then access EDMS admin at `/admin/` and see the schema builder. EDMS API responds to authenticated requests.

---

### Phase 2: Schema Definitions (Week 3-4) — Define Zeno entities as EDMS schemas

**Goal**: All 58 Mongoose models have corresponding EDMS DatasetSchema definitions. EDMS serves read-only CRUD alongside Zeno.

```
[ ] Create edms/schemas/ directory in EDMS project
[ ] Convert core entities first (students, promotions, modules, grades)
[ ] Convert supporting entities (attendance, payments, candidates)
[ ] Convert remaining entities (events, companies, inventory, etc.)
[ ] Set manageIndexes: false on all schemas
[ ] Register all schemas in EDMS server.ts
[ ] Deploy and verify: GET /edms/students returns same data as GET /api/students
[ ] Verify: EDMS admin shows all datasets with correct columns and filters
```

**Validation**: Every `GET /api/{entity}` endpoint has a parallel `GET /edms/{entity}` returning the same data. No writes through EDMS yet.

---

### Phase 3: Frontend Bridge (Week 5-6) — Zeno frontend can talk to EDMS

**Goal**: Zeno's React app has an `edmsStore` and can fetch data from EDMS. New features default to EDMS API.

```
[ ] Add EDMS API methods to ApiService
[ ] Create edmsStore.js (generic dataset store)
[ ] Create useEdmsDataset() hook for easy consumption
[ ] Migrate 1 simple dataset page (e.g., Companies) to use EDMS API
[ ] Verify: page works identically with EDMS backend
[ ] Document the migration pattern for other pages
```

**Validation**: Companies page uses `useEdmsStore` to fetch/create/update/delete companies via `/edms/companies`. All CRUD operations work. Other pages unchanged.

---

### Phase 4: Progressive Migration (Week 7-12) — Migrate entities one by one

**Goal**: Progressively move CRUD operations from Zeno Express routes to EDMS. Keep custom business logic in Zeno until EDMS hooks are ready.

**Migration order** (by dependency):
```
Batch 1 (standalone): companies, rooms, inventory, events
Batch 2 (low deps):   promotions, cursus, teachers
Batch 3 (core):       students, candidates, enrollments
Batch 4 (complex):    modules, grades, attendance
Batch 5 (workflows):  admissions pipeline, career center
Batch 6 (finance):    payments, installments, invoices
```

Per entity migration:
```
[ ] Enable EDMS writes for this schema
[ ] Add lifecycle hooks (beforeCreate, afterCreate, etc.)
[ ] Add custom actions (graduate, suspend, etc.)
[ ] Update Zeno frontend to use EDMS API for this entity
[ ] Remove Zeno Express routes for this entity
[ ] Remove Mongoose model (optional — keep as backup)
[ ] Run regression tests
```

---

### Phase 5: Convergence (Week 13+) — EDMS is the sole data layer

**Goal**: All CRUD goes through EDMS. Zeno Express server only handles auth, OAuth callbacks, portal-specific logic, and integrations (DocuSeal, Permify, WhatsApp, etc.).

```
[ ] All 58 entities served by EDMS
[ ] Zeno Express reduced to auth + integrations + webhooks
[ ] EDMS hooks handle all business logic
[ ] EDMS admin used for schema management and data operations
[ ] Mongoose removed from Zeno (or kept only for auth models)
[ ] Update documentation
```

**End state**:
```
Zeno Express (:3002)     → Auth, OAuth, DocuSeal, WhatsApp, Permify, WebSockets
EDMS Express (:3000)     → All entity CRUD, validation, search, audit, jobs
Zeno React   (/app/)     → Specialized school management UI
EDMS Admin   (/admin/)   → Schema builder, data admin, audit viewer
```

---

## 10. Security Considerations

### 10.1 Token Security
- **Shared JWT secret**: Must be 256-bit minimum. Rotate via environment variable.
- **Token validation**: EDMS validates expiry, signature, and required claims.
- **Blacklist sync**: Zeno's token blacklist (Redis) must be accessible to EDMS. Use shared Redis instance.

### 10.2 Network Isolation
- EDMS and Zeno communicate via Docker internal network only.
- MongoDB, Redis, MinIO are not exposed to the internet.
- Traefik handles TLS termination for all external traffic.

### 10.3 CORS
- EDMS CORS is set to same origins as Zeno (all portal subdomains).
- In production, CORS is restricted to `*.epitech.africa`.

### 10.4 Rate Limiting
- EDMS has built-in rate limiting (`@edms/server` rate-limit middleware).
- Keep Zeno's rate limiting on auth routes (login: 10/15min, register: 5/hour).
- EDMS CRUD routes: 100 requests/minute per user (configurable).

### 10.5 Data Access Control
- **Scope enforcement**: Use EDMS `schema.scope` to auto-filter data by campus, promotion, etc.
- **Row-level security**: Portal users (student, parent, partner) see only their own data via `beforeFind` hooks.
- **Field-level security**: Sensitive fields (password hashes, tokens) excluded from EDMS schemas.
- **Audit trail**: EDMS audit log tracks all mutations with user context.

---

## 11. Environment Variables Summary

```bash
# Shared between Zeno and EDMS
JWT_SECRET=your-256-bit-secret-here           # MUST be identical
MONGODB_URI=mongodb://admin:xxx@mongo:27017/epitech_school?authSource=admin
REDIS_URL=redis://redis:6379

# EDMS-specific
EDMS_PORT=3000
EDMS_API_PREFIX=/edms
EDMS_ENABLE_AUDIT=true
EDMS_ENABLE_JOBS=true

# Zeno frontend
VITE_EDMS_URL=http://localhost:3000/edms      # Dev only; prod uses /edms

# Zeno backend (unchanged)
PORT=3002
CORS_ORIGIN=http://localhost:5173,http://etudiant.localhost:5173,...
```

---

## 12. Decision Log

| # | Decision | Rationale | Alternative Considered |
|---|----------|-----------|----------------------|
| 1 | EDMS at `/edms/*`, Zeno keeps `/api/*` | Zero breaking changes for existing frontend | Merge into single `/api` — too disruptive |
| 2 | Shared JWT, Zeno is IdP | Zeno already handles OAuth + multi-model login | EDMS as IdP — would require re-implementing OAuth |
| 3 | Single MongoDB database | Referential integrity, no cross-db joins needed | Separate DBs — sync complexity not worth it |
| 4 | `manageIndexes: false` in Phase 1-3 | Avoid index conflicts during migration | Let EDMS manage — risk of duplicate/conflicting indexes |
| 5 | Progressive entity migration | De-risks, allows rollback per entity | Big bang — too risky with 58 models |
| 6 | Keep Zeno Express for auth/integrations | OAuth, DocuSeal, WhatsApp not in EDMS scope | Move everything to EDMS — custom strategies needed |
| 7 | EDMS admin at `/admin/` | Natural path, no conflict with Zeno's `/app/` | Subdomain (admin.epitech.africa) — extra DNS config |

---

## Appendix A: EDMS ↔ Zeno Feature Mapping

| Zeno Feature | EDMS Equivalent | Notes |
|-------------|-----------------|-------|
| Mongoose Schema | `DatasetSchema.fields` | 1:1 mapping, more metadata |
| Express CRUD routes | Auto-generated from schema | 10 routes per dataset |
| Zustand stores | `createDatasetStore()` factory | Or use Zeno's existing stores |
| Dataset configs | `DatasetSchema.columns` + `filters` + `views` | Richer than current configs |
| `useEntityDetail` hook | EDMS `useDatasetData` hook | Similar pattern |
| Manual validation | `DatasetSchema.validators` | Declarative + custom async |
| Background jobs | `@edms/jobs` (BullMQ) | Replace Zeno's Bull queue |
| Audit logging | Built-in `_audit` endpoint | Replace manual logging |
| File uploads | Built-in `_files` endpoint | Replace MinIO direct calls |
| OpenAPI docs | Auto-generated `_docs` | Replace swagger-autogen |

## Appendix B: Quick Start Commands

```bash
# 1. Start existing Zeno stack
cd epitech-school-app && docker compose up -d

# 2. Start EDMS in dev mode alongside
cd ../EDMS && npm run dev  # Runs on port 3000

# 3. Verify shared auth
TOKEN=$(curl -s -X POST http://localhost:3002/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@epitech.africa","password":"xxx"}' | jq -r '.token')

# 4. Call EDMS with Zeno token
curl -s http://localhost:3000/edms/_config \
  -H "Authorization: Bearer $TOKEN" | jq .

# 5. If schemas are registered, query data
curl -s http://localhost:3000/edms/students?page=1&per_page=5 \
  -H "Authorization: Bearer $TOKEN" | jq .
```
