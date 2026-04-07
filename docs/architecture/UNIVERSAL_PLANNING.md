# Universal Planning System — Architecture Plan

> **Status**: Draft — Awaiting approval
> **Date**: 2026-03-25
> **Scope**: Cross-team planning engine for all Zeno apps

---

## 1. Vision

Zeno is the team's **playbook**. Every team (Admissions, Pédago, Campus, Finances, Career) follows structured processes. The Universal Planning System makes these processes executable:

- **Retro-plannings** = the process templates (what to do, when, who)
- **Planning events** = the execution calendar (what's happening, where)
- **Dashboard widgets** = the daily driver (my tasks today, what's late, what's next)

> "Follow the tool, it knows what to do."

---

## 2. What Exists Today

| Component | Location | Scope |
|-----------|----------|-------|
| Planning Events | Pedagogy app only | Course scheduling, defenses, exams |
| Retro-Planning | Project Management app | Template-based project tracking |
| Planning Templates | Project Management app | Reusable process templates |
| Planning Store | `planningStore.js` + `apiStore.js` | Dual store (needs consolidation) |
| Views | Week, Day, Month, Gantt, Kanban | Full set already built |

**What works well (keep):**
- Multi-view calendar (week/day/month/gantt)
- Kanban board with drag-drop
- Template-based project creation with categories + tasks
- Task model: status, priority, progress, assignees, dependencies
- 5 pre-built templates (Rentrée, Soutenance, Jobfair, etc.)

**What needs to change:**
- Planning is trapped in Pedagogy — must be generic across all apps
- Events are pedagogy-specific — need generic planning types
- No dashboard integration — no "My Tasks" widget
- No team ownership — plannings aren't scoped to teams
- No resource planning — rooms/inventory not schedulable
- Two separate stores — confusing dual-store pattern

---

## 3. Architecture

### 3.1 Planning Types

```
┌─────────────────────────────────────────────────┐
│              Universal Planning Engine           │
├─────────────┬───────────────┬───────────────────┤
│ Team        │ Event         │ Resource          │
│ Planning    │ Planning      │ Planning          │
├─────────────┼───────────────┼───────────────────┤
│ Retro-plans │ Calendar      │ Room booking      │
│ Process     │ events (JPO,  │ Equipment         │
│ templates   │ courses,      │ reservation       │
│ Task boards │ meetings)     │ Availability      │
│ Todo lists  │               │ calendar          │
└─────────────┴───────────────┴───────────────────┘
```

### 3.2 Data Model Evolution

#### Planning (enhanced)
```javascript
{
  _id,
  // === Identity ===
  title: String,
  description: String,
  type: 'team' | 'event' | 'resource',    // NEW: planning type

  // === Ownership ===
  teamId: String,        // NEW: which team owns this (admissions, pedago, campus, finances, career)
  appId: String,         // NEW: which Zeno app context (pedagogy, admissions, campus, etc.)
  visibility: 'team' | 'org' | 'public',  // NEW: who can see it

  // === Event-specific (type=event) ===
  eventType: String,     // course, defense, exam, jpo, meeting, etc. (existing EVENT_TYPES)
  date: Date,
  startTime: String,
  endTime: String,
  deliveryMode: String,
  roomId: String,
  moduleId: String,
  promotionId: String,
  pedagogoIds: [String],
  defenseSlots: [...],

  // === Resource-specific (type=resource) ===
  resourceType: 'room' | 'equipment' | 'vehicle',  // NEW
  resourceId: String,    // NEW
  bookedBy: String,      // NEW

  // === Common ===
  status: String,
  isRecurring: Boolean,
  recurrencePattern: Object,
  source: String,
  createdBy: String,
  createdAt: Date,
}
```

#### RetroProject (enhanced)
```javascript
{
  _id,
  name: String,
  description: String,

  // === Ownership ===
  teamId: String,        // NEW: team scope
  appId: String,         // NEW: app context

  // === Timeline ===
  startDate: Date,
  endDate: Date,
  periodType: 'month' | 'semester' | 'trimester' | 'year' | 'custom',  // NEW

  // === Status ===
  status: 'active' | 'completed' | 'suspended',
  manager: String,
  templateId: String,

  // === Metrics (computed) ===
  progress: Number,      // 0-100, avg of task progress
  taskCount: Number,
  completedCount: Number,
  overdueCount: Number,
}
```

#### RetroTask (enhanced — no changes needed, model is already solid)
```javascript
{
  _id,
  projectId,
  title, description,
  categoryName, categoryColor,
  lead,
  assignees: [String],   // array of user IDs — key for "My Tasks" filtering
  status, priority,
  startDate, endDate,
  progress: Number,      // 0-100
  dependencies: [String],
}
```

### 3.3 Team Registry

Each Zeno "app" maps to a team with its own planning scope:

```javascript
const TEAMS = {
  admissions:  { label: 'Admissions',  icon: 'UserPlus',    appPath: '/admissions' },
  pedagogy:    { label: 'Pédagogie',   icon: 'GraduationCap', appPath: '/pedagogy' },
  campus:      { label: 'Campus Life', icon: 'Building',    appPath: '/campus' },
  finances:    { label: 'Finances',    icon: 'Wallet',      appPath: '/finances' },
  career:      { label: 'Career',      icon: 'Briefcase',   appPath: '/career' },
  direction:   { label: 'Direction',   icon: 'Crown',       appPath: '/direction' },
};
```

### 3.4 Dashboard Widget: "My Tasks"

Every app dashboard gets a `<MyTasksWidget />` component:

```jsx
<MyTasksWidget
  teamId="pedagogy"           // scope to team's retro-projects
  userId={currentUser.id}     // filter tasks assigned to me
  period="week"               // today | week | month
/>
```

**What it shows:**
1. **Today's tasks** — tasks where `startDate <= today <= endDate` and `assignees.includes(userId)`
2. **Late tasks** — tasks where `endDate < today` and `status !== 'completed'`
3. **Upcoming** — tasks starting in the next 7 days
4. **Progress bar** — overall retro-project completion

**Widget layout:**
```
┌─────────────────────────────────────────┐
│ 📋 Mes tâches           Semaine ▾      │
├─────────────────────────────────────────┤
│ 🔴 2 en retard                          │
│ ├─ Valider les dossiers admission  -3j  │
│ └─ Contacter intervenants S1       -1j  │
│                                         │
│ 🟢 3 à faire aujourd'hui               │
│ ├─ Préparer soutenance B1         ██░  │
│ ├─ Réunion pédago                  --   │
│ └─ MAJ notes module CPE           ██░  │
│                                         │
│ 📅 5 à venir cette semaine             │
│ ├─ Planifier modules S2           Lun   │
│ └─ ... +3 autres                        │
│                                         │
│ Progression globale: ████████░░ 72%     │
└─────────────────────────────────────────┘
```

---

## 4. Integration Pattern

The planning system is **embedded** in every app, like the chat feature. Two integration modes:

### 4.1 Sidebar Widget (compact)
Each app sidebar gets a "Planning" section showing:
- Next 3 upcoming tasks (assigned to me)
- Count of late tasks (badge)
- Link to full planning view

### 4.2 Dashboard Widget (detailed)
Each app dashboard renders `<MyTasksWidget teamId="..." />`:
- Daily/weekly todo list
- Late tasks alert
- Retro-project progress

### 4.3 Full Planning Page (per app)
Each app has its own `/app-name/planning` route that shows:
- The team's retro-plannings (kanban, gantt, list)
- The team's event calendar
- The team's resource bookings

---

## 5. Implementation Phases

### Phase 1: Generify the Engine (foundation)
**Goal:** Make planning team-scoped without breaking existing pedagogy features.

| # | Issue | Role | Priority |
|---|-------|------|----------|
| 1.1 | Add `teamId` and `appId` fields to planning models (backend) | backend | p0 |
| 1.2 | Add `teamId` filter to all planning API endpoints | backend | p0 |
| 1.3 | Add `periodType` to RetroProject model | backend | p1 |
| 1.4 | Consolidate `planningStore` + `apiStore` planning actions into single store | fullstack | p0 |
| 1.5 | Create `TEAMS` registry in `src/config/teams.js` | fullstack | p0 |
| 1.6 | Update planning dataset configs to accept `teamId` context | fullstack | p1 |

### Phase 2: Dashboard Integration (value delivery)
**Goal:** Every dashboard shows "My Tasks" — the daily playbook.

| # | Issue | Role | Priority |
|---|-------|------|----------|
| 2.1 | Create `<MyTasksWidget>` component | fullstack + designer | p0 |
| 2.2 | Create API endpoint: `GET /api/tasks/mine?teamId=&userId=&period=` | backend | p0 |
| 2.3 | Add `<MyTasksWidget>` to PedagogyDashboard | fullstack | p0 |
| 2.4 | Add `<MyTasksWidget>` to AdmissionsDashboard | fullstack | p1 |
| 2.5 | Add `<MyTasksWidget>` to all remaining dashboards | fullstack | p1 |
| 2.6 | Design widget UX: task cards, late alerts, progress bar | designer | p0 |

### Phase 3: Cross-Team Planning Views
**Goal:** Each team can manage their own plannings and retro-plannings.

| # | Issue | Role | Priority |
|---|-------|------|----------|
| 3.1 | Create per-team planning route: `/:app/planning` | fullstack | p1 |
| 3.2 | Add planning entry to each app's sidebar | fullstack | p1 |
| 3.3 | Create team-specific retro-planning templates (Admissions pipeline, Finance cycle, etc.) | pedagogue | p1 |
| 3.4 | Team planning dataset with `hideInlineControls` + Header integration | fullstack | p1 |

### Phase 4: Resource Planning
**Goal:** Rooms, equipment, and other resources bookable through the planning system.

| # | Issue | Role | Priority |
|---|-------|------|----------|
| 4.1 | Add resource planning type to event model | backend | p2 |
| 4.2 | Create room availability calendar view | fullstack + designer | p2 |
| 4.3 | Create equipment/inventory booking system | fullstack | p2 |
| 4.4 | Conflict detection for double-bookings | backend | p2 |

---

## 6. Migration Strategy

1. **No breaking changes** — existing `/planning` and `/retro-planning` routes keep working
2. **Default teamId** — existing data gets `teamId: 'pedagogy'` by migration
3. **Gradual adoption** — each team enables planning when their retro-templates are ready
4. **Feature flag** — `MyTasksWidget` renders only when team has active retro-projects

---

## 7. Key Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Store consolidation | Single `planningStore.js` | Two stores is confusing; one source of truth |
| Team scoping | `teamId` field on all planning entities | Simple, filterable, no complex multi-tenancy |
| Widget embedding | React component, not iframe | Consistent styling, shared state |
| Period types | month, semester, trimester, year, custom | Covers all Epitech scheduling patterns |
| Task assignment | `assignees: [userId]` array | Already exists in RetroTask model |

---

## 8. Files to Create/Modify

### New Files
- `src/config/teams.js` — Team registry
- `src/components/planning/MyTasksWidget.jsx` — Dashboard widget
- `src/components/planning/index.js` — Planning components barrel

### Modified Files
- `src/store/planningStore.js` — Consolidate + add team filtering
- `src/store/apiStore.js` — Remove planning actions (moved to planningStore)
- `src/config/datasets/retroProjects.config.js` — Add teamId filter
- `src/config/datasets/retroTasks.config.js` — Add teamId filter
- `src/config/datasets/planningEvents.config.js` — Add teamId filter
- `src/pages/pedagogy/PedagogyDashboard.jsx` — Add MyTasksWidget
- `src/components/Layout/Sidebar.jsx` — Add planning entries per app
