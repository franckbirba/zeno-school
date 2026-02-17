# Missing Features & Incomplete Implementations

**Last Updated**: February 16, 2026
**Source**: FEATURE_INVENTORY.csv

---

## 📊 Overview

| Status | Count | Description |
|--------|-------|-------------|
| **Not Started** | ~10 features | Completely missing - need creation |
| **To Enhance** | ~5 features | Basic UI exists - need API integration |
| **Partial** | ~4 features | Incomplete implementation or testing |
| **Deprecated** | 3 features | Removed from roadmap (Moodle, Formbricks) |
| **TOTAL** | ~19 features | Active incomplete features |

---

## 🔴 Priority 1: HIGH PRIORITY

### Parent Portal Enhancements (5 features)

**Status**: To Enhance
**File**: `src/pages/portals/ParentPortal.jsx`
**Current State**: Basic UI created (Feb 2026), needs API integration

| Feature | Status | What's Missing |
|---------|--------|----------------|
| Child Grades View | To Enhance | API integration for parent-specific grade access |
| Child Attendance View | To Enhance | API integration for parent-specific attendance view |
| Child Documents | To Enhance | Parent-specific document access permissions |
| Payment Schedule | To Enhance | Parent-specific payment schedule view |
| Meeting Request | Not Started | API endpoint + UI for teacher meeting requests |
| Full Schedule | Not Started | Planning API integration for child's schedule |

**What Exists**:
- ✅ Parent model in backend (`server/src/models/Parent.js`)
- ✅ Parent authentication ready
- ✅ Basic parent dashboard UI

**What's Needed**:
- ❌ Parent-specific API endpoints (`/api/parent-portal/*`)
- ❌ Data aggregation for child information
- ❌ Permission system for parent access to child data
- ❌ Meeting request workflow (API + UI)
- ❌ Integration with Planning API

**Recommended Action**: Create dedicated parent portal API routes with proper child data aggregation and access controls.

---

## 🟡 Priority 2: MEDIUM PRIORITY

### Goodies Management Module (9 features)

**Status**: Not Started
**File**: `src/pages/Goodies.jsx` (TO CREATE)
**Current State**: Completely missing - new module needed

#### Frontend Features Needed:

1. **Goodies Dashboard**
   - Stock overview
   - Distribution statistics
   - Low stock alerts

2. **Stock Management**
   - Inventory tracking (caps, pens, notebooks, hoodies, etc.)
   - Add/edit/delete items
   - Stock adjustments

3. **Distribution Tracking**
   - Log distributions to students
   - Student selection
   - Quantity tracking

4. **Distribution History**
   - Per-student distribution log
   - Reporting and analytics
   - Export capabilities

5. **Goodies Catalog**
   - Product catalog with images
   - Product descriptions
   - Pricing (optional)

6. **Stock Alerts**
   - Configurable thresholds
   - Low stock notifications
   - Reorder suggestions

#### Backend Features Needed:

1. **Goodies Model** (`server/src/models/Goodies.js`)
   - Item details (name, description, image)
   - Stock quantity
   - Reorder threshold
   - Category/type

2. **GoodiesDistribution Model** (`server/src/models/GoodiesDistribution.js`)
   - Student reference
   - Goodies item reference
   - Quantity distributed
   - Distribution date
   - Distributed by (staff reference)

3. **Goodies Routes** (`server/src/routes/goodies.js`)
   - CRUD operations for goodies
   - Distribution endpoints
   - Stock management
   - Reporting endpoints

**Recommended Action**: Build complete goodies management module with inventory tracking and student distribution logging.

---

## 🟢 Priority 3: LOW PRIORITY

### Planning API Backend (1 feature)

**Status**: Frontend Only
**File**: `server/src/routes/planning.js` (TO CREATE)
**Current State**: UI exists, uses local state only

**What Exists**:
- ✅ Planning UI (`src/pages/pedagogy/planning/`)
- ✅ Gantt chart visualization
- ✅ Kanban board view
- ✅ Local state management (`planningStore`)

**What's Missing**:
- ❌ Planning model (`server/src/models/Planning.js`)
- ❌ Planning API routes (`server/src/routes/planning.js`)
- ❌ Database persistence
- ❌ Multi-user synchronization

**Recommended Action**: Create backend API to persist planning data to MongoDB instead of local storage.

---

### Student Projects API Backend (1 feature)

**Status**: Frontend Only
**File**: `server/src/routes/projects.js` (TO CREATE)
**Current State**: UI exists with local state

**What Exists**:
- ✅ Projects UI (`src/pages/pedagogy/student-projects/`)
- ✅ Project forms and datasets
- ✅ Local state management

**What's Missing**:
- ❌ Project model (`server/src/models/Project.js`)
- ❌ Project API routes (`server/src/routes/projects.js`)
- ❌ Database persistence
- ❌ Project evaluation tracking

**Recommended Action**: Create backend API for student project management with proper persistence.

---

## ⚠️ Partial Implementations

### Pedagogy Module

**Epitech Activities Grading**
- **Status**: Partial
- **File**: `src/pages/pedagogy/grades/EpitechActivitiesGrading.jsx`
- **Issue**: UI exists but limited backend support
- **Action**: Complete backend integration for activity-based grading

---

### State Management

**appStore** (`src/store/appStore.js`)
- **Status**: Partial
- **Issue**: Planning events use local state only
- **Action**: Integrate with Planning API once created

**moodleStore** (`src/store/moodleStore.js`)
- **Status**: ~~Partial~~ **DEPRECATED**
- **Issue**: Moodle integration removed from roadmap
- **Action**: No action needed - feature deprecated

**planningStore** (`src/store/planningStore.js`)
- **Status**: Frontend Only
- **Issue**: Local state only - no API persistence
- **Action**: Connect to Planning API backend

---

### Services & Utilities

**Moodle Service** (`src/services/moodleService.js`)
- **Status**: ~~Partial~~ **DEPRECATED**
- **Issue**: Moodle integration removed from roadmap
- **Action**: Consider removing unused code

**Automations** (`src/services/automations.js`)
- **Status**: Partial
- **Issue**: Some automations not connected
- **Action**: Wire up all automation workflows

**Planning Generator** (`src/utils/generatePlanningFromPhases.js`)
- **Status**: Partial
- **Issue**: Generates planning but doesn't persist
- **Action**: Add persistence to Planning API

---

### Third-Party Integrations

**Coderbyte Integration**
- **Status**: Partial
- **Current**: Basic API integration
- **Missing**: Complete workflow integration
- **Action**: Finish technical assessment integration

> **Note**: Moodle and Formbricks integrations have been **REMOVED** from roadmap (Feb 2026)

---

## 📋 Summary by Category

### Not Started (10 features)
1. Goodies Dashboard
2. Goodies Stock Management
3. Goodies Distribution Tracking
4. Goodies Distribution History
5. Goodies Catalog
6. Goodies Stock Alerts
7. Goodies Model (backend)
8. GoodiesDistribution Model (backend)
9. Goodies Routes (backend)
10. Parent Portal - Meeting Request

### To Enhance (5 features)
1. Parent Portal - Child Grades View
2. Parent Portal - Child Attendance View
3. Parent Portal - Child Documents
4. Parent Portal - Payment Schedule
5. Parent Portal - Full Schedule

### Partial (4 features)
1. Epitech Activities Grading
2. appStore (planning events)
3. Automations Service
4. Coderbyte Integration

### Deprecated (3 features - Removed from roadmap Feb 2026)
1. ~~moodleStore~~ - Moodle integration cancelled
2. ~~Moodle Service~~ - Moodle integration cancelled
3. ~~Moodle Integration~~ - Moodle integration cancelled

### Frontend Only (1 feature)
1. Planning Store (needs backend API)

---

## 🎯 Recommended Implementation Order

### Phase 1: Parent Portal (HIGH - 2 weeks)
1. Create `/api/parent-portal` routes
2. Implement child data aggregation
3. Add parent-specific permission checks
4. Integrate grades, attendance, documents, payments
5. Build meeting request workflow
6. Connect to Planning API (when available)

### Phase 2: Backend APIs (MEDIUM - 2 weeks)
1. Create Planning API and model
2. Create Projects API and model
3. Migrate frontend-only stores to use APIs
4. Test multi-user synchronization

### Phase 3: Goodies Module (MEDIUM - 3 weeks)
1. Design database models
2. Build backend API
3. Create frontend dashboard
4. Implement stock management
5. Build distribution tracking
6. Add reporting features

### Phase 4: Integration Completion (LOW - 1 week)
1. Finish Coderbyte integration
2. Wire up remaining automations
3. Fix partial implementations
4. ~~Remove deprecated Moodle/Formbricks code~~ (optional cleanup)

---

## 📊 Completion Status

**Overall Platform Completion**: ~85% (110 implemented / 129 total active features)

> Note: 3 features deprecated (Moodle, Formbricks) - removed from total count

| Category | Implemented | Missing | Deprecated | Completion |
|----------|-------------|---------|------------|------------|
| Frontend Pages | ~110 | ~5 | 0 | 96% |
| Backend APIs | ~95 | ~4 | 0 | 96% |
| Integrations | 5 | 1 | 2 (Moodle, Formbricks) | 83% |
| State Management | 6 | 0 | 2 (moodleStore) | 100% |
| **TOTAL** | ~110 | ~19 | 3 | **85%** |

---

## 🚀 Next Steps

1. **Immediate**: Enhance Parent Portal with API integrations (HIGH priority)
2. **Short-term**: Build Planning and Projects backend APIs (needed for frontend-only features)
3. **Medium-term**: Create Goodies Management module (complete new feature)
4. **Long-term**: Complete partial integrations (Moodle, Coderbyte)

---

**For detailed feature status, see**: `docs/FEATURE_INVENTORY.csv`
