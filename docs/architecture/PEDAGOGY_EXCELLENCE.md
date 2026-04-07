# Pedagogy Excellence — Technical Architecture Document

> **Epic:** Pedagogy Excellence
> **Date:** 2026-03-24
> **Status:** Design Phase
> **Author:** Solution Architect (Zeno Team)

---

## 1. Current State Audit

### 1.1 Page Inventory

| # | Page | Path | Pattern | DESIGN_GUIDELINES Compliance | Key Issues |
|---|------|------|---------|------------------------------|------------|
| 1 | `PedagogyDashboard` | `/pedagogy-dashboard` | Dashboard | **Partial** | Uses raw `<div className="grid">` (L110) instead of `<Grid>`. Navigation via `onClick + navigate()` instead of `<EntityLink>` for promotions list (L128). |
| 2 | `DropoutDashboard` | `/dropout-dashboard` | Dashboard | **No** | Raw `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<td>`, `<th>` (L199-264). Raw `<button>` for actions (L255-257). Local `<StatCard>` redefines the UI library component (L56-68). Local `useState` for filters instead of URL state (L83-86). Direct `fetch()` calls bypass store pattern (L100, L118). |
| 3 | `StudentsDataset` | `/students` | Dataset | **Yes** | Clean single-line wrapper. |
| 4 | `StudentProfile` | `/students/:id` | Detail | **Partial** | Uses `useEntityDetail` + `useURLTab` correctly. Some raw `<div>` usage in status history (L95). Uses `window.open()` for external links (L350, L355) — acceptable for external URLs. |
| 5 | `StudentForm` | `/students/new`, `/students/:id/edit` | Form | **Partial** | Does not use `<FormPage>` — manual form layout with `<Card>/<CardContent>`. Raw `<div>` wrappers in several places. |
| 6 | `PromotionsDataset` | `/promotions` | Dataset | **Yes** | Clean single-line wrapper. |
| 7 | `PromotionDetail` | `/promotions/:id` | Detail | **Partial** | Uses `useEntityDetail` + `useURLTab` correctly. Imports `Modal` (L48) — violation of no-modal rule. `searchQuery` uses local `useState` (L68) instead of `useURLSearch`. |
| 8 | `PromotionForm` | `/promotions/new`, `/promotions/:id/edit` | Form | **Yes** | Uses `<FormPage>` correctly. |
| 9 | `ModulesDataset` | `/modules` | Dataset | **Yes** | Clean single-line wrapper. |
| 10 | `CursusDataset` | `/cursus` | Dataset | **Yes** | Clean single-line wrapper. |
| 11 | `ModuleDetail` | `/modules/:id` | Detail | **Partial** | Uses `useEntityDetail` + `useURLTab`. Some raw `<div>` in module content. Multiple `useEffect` fetches for dependencies instead of a single orchestrated load. |
| 12 | `CursusDetail` | `/cursus/:id` | Detail | **Partial** | Uses `useEntityDetail`. Some raw `<div>` elements. |
| 13 | `ModuleForm` | `/modules/new`, `/modules/:id/edit` | Form (Custom) | **Partial** | Uses custom tabbed form with `useModuleForm` hook — well-structured but does not use `<FormPage>`. Uses `<Page>/<PageHeader>/<Card>/<Tabs>` manually. |
| 14 | `CursusForm` | `/cursus/new`, `/cursus/:id/edit` | Form | **Partial** | Uses `<FormPage>` but also has raw `<div>` elements in the grid sections. |
| 15 | `Grades` | `/grades` | Dataset (Composite) | **Partial** | Wraps two `<Dataset>` components (`gradeModules`, `gradeStudents`) with `<TabList>` switch. Uses `useURLTab` for view state — good. Wraps in `<Page>/<PageHeader>` manually instead of letting Dataset handle it. |
| 16 | `GradeEntryPage` | `/grades/modules/:moduleId/entry` | Form (Custom) | **Partial** | Uses `useURLSearch`. Local `useState` for `selectedStudent` and `gradeEntries`. No `<FormPage>` — custom inline-edit grid. |
| 17 | `CompetencyGradeEntryPage` | `/grades/modules/:moduleId/competency-entry` | Form (Custom) | **Partial** | Same pattern as GradeEntryPage. Custom computation logic inline. |
| 18 | `StudentGradesPage` | `/grades/students/:studentId` | Detail (Custom) | **Partial** | Manual `useParams/useNavigate` instead of `useEntityDetail`. Multiple `useEffect` data fetches. Uses `<PageBreadcrumb>` correctly. |
| 19 | `EpitechActivitiesGrading` | `/epitech-grading` | Dashboard (Custom) | **Partial** | Uses `useURLSearch` + `useURLFilter`. Uses modals (`EpitechGradingModal`) — violation. Local `useState` for data fetching instead of store (L41-42). Direct `apiService` calls. |
| 20 | `Attendance` | `/attendance` | Dashboard (Custom) | **Partial** | Complex 550+ line file. Uses `useURLState/useURLTab/useURLFilter` extensively — good. But also has significant local `useState` (L157-161 in calendar sub-component). Raw `<button>` elements (L314-323). Raw `<span>` elements (L117, L120). Very large component — needs splitting. |
| 21 | `PedagogicalTeam` | `/pedagogical-team` (legacy) | Dashboard (Custom) | **No** | Full custom card grid with local state. Does not use Dataset. Uses `useState` for search/filters (L4). Has `useConfirmDialog` for delete — acceptable. |
| 22 | `PedagogicalTeamDataset` | `/pedagogical-team` | Dataset | **Yes** | Clean wrapper — this is the replacement for the above. |
| 23 | `TeachersDataset` | `/teachers` | Dataset | **Yes** | Clean wrapper. |
| 24 | `TeacherDetail` | `/teachers/:id` | Detail | **Partial** | Uses `useEntityDetail` + `useURLTab`. Some raw `<div>` elements. |
| 25 | `TeacherForm` | (implied) | Form | Not audited — file exists but minimal. |
| 26 | `PlanningTemplatesDataset` | `/planning-templates` | Dataset | **Yes** | Uses `onAction` callback pattern correctly. |
| 27 | `PlanningDetail` | `/planning/:id` | Detail | **Partial** | Uses `useEntityDetail`. Uses `useConfirmDialog` for delete — acceptable. |
| 28 | `PlanningForm` | `/planning/new`, `/planning/:id/edit` | Form | **Partial** | Uses `<FormPage>`. Depends on `planningStore` (separate store) instead of `apiStore`. |
| 29 | `PlanningTemplateForm` | `/planning-templates/new`, `/planning-templates/:id/edit` | Form | **Partial** | Uses `<FormPage>`. Many raw `<div>` elements for drag handles and nested task editors. |
| 30 | `PlanningTemplateEditor` | `/template-editor` | Dashboard (Custom) | **Partial** | Uses `planningStore` (separate store). Uses `useURLState` + `useURLTab`. Split-pane master/detail layout. |
| 31 | `TaskForm` | `/tasks/:taskId` | Form | **Partial** | Uses `<FormPage>`. Uses `useConfirmDialog` — acceptable. |
| 32 | `PedagogicalAnalytics` | (embedded in tabs) | Dashboard | **Partial** | Uses `useAnalyticsData` custom hook with full URL state — excellent. No `<Page>` wrapper (uses `<Stack>` with padding L29). |
| 33 | `AnalyticsAdvancedPanel` | (sub-component) | Dashboard (Sub) | **Partial** | Compact stat grid. Some raw `<div>` in scholarship details. |
| 34 | `EvolutionChart` | (sub-component) | Dashboard (Sub) | **Partial** | Custom bar chart with raw `<div>` for bars. |
| 35 | `PedagogicalRecord` | (embedded in StudentProfile) | Dashboard (Sub) | **Partial** | Complex multi-tab component. Uses `useURLTab`. Direct `apiService` calls (L24). |
| 36 | `ClassCouncilsDataset` | `/class-councils` | Dataset | **Yes** | Clean wrapper. |
| 37 | `ClassCouncilDetail` | `/class-councils/:id` | Detail | **Yes** | Uses `useEntityDetail` + `useURLTab`. |
| 38 | `ClassCouncilForm` | `/class-councils/new` | Form | Not deeply audited. |
| 39 | `DisciplinaryCouncilsDataset` | `/disciplinary-councils` | Dataset | **Yes** | Clean wrapper. |
| 40 | `DisciplinaryCouncilDetail` | `/disciplinary-councils/:id` | Detail | **Partial** | Uses `useEntityDetail` + `useURLTab`. |
| 41 | `IncidentForm` | `/disciplinary-councils/new` | Form | Not deeply audited. |
| 42 | `TIGDataset` | `/tig-management` | Dataset | **Yes** | Clean wrapper. |
| 43 | `TIGDetail` | `/tig-management/:id` | Detail | **Yes** | Uses `useEntityDetail` + `useURLTab`. |
| 44 | `TIGAssignForm` | `/tig-management/new` | Form | Not deeply audited. |
| 45 | `ProjectsDataset` | `/projects` | Dataset | **Yes** | Clean wrapper. |
| 46 | `ProjectForm` | `/projects/new` | Form | **Partial** | Uses `<FormPage>`. Uses `useAppStore` (legacy) for some data (L4). |
| 47 | Pedagogical student forms (7 files) | `/students/:id/pedagogical/*` | Form | Not deeply audited — follow FormPage pattern. |

### 1.2 Compliance Summary

| Status | Count | % |
|--------|-------|---|
| **Yes** (fully compliant) | 14 | 30% |
| **Partial** (needs fixes) | 28 | 60% |
| **No** (major violations) | 2 | 4% |
| Not audited | 3 | 6% |

### 1.3 State Management Audit

#### Store Usage

| Store | Used By | Data Keys |
|-------|---------|-----------|
| `apiStore` | Most pages | `students`, `promotions`, `modules`, `cursus`, `grades`, `attendance`, `planningEvents`, `planningTemplates`, `pedagogicalTeam`, `teachers`, `classCouncils`, `disciplinaryCouncils`, `tigs`, `academicRecords` |
| `planningStore` | `PlanningForm`, `PlanningTemplateEditor`, `KanbanBoard` | `planningEvents`, `modules`, `rooms`, `promotions`, `pedagogicalTeam`, `students` |
| `appStore` (legacy) | `ProjectForm` | `pedagogicalTeam`, misc |
| `datasetUIStore` | `Attendance` (header bridge) | Dataset controls sync |

**Issues identified:**

1. **Dual store for planning:** `planningStore` duplicates entities already in `apiStore` (`modules`, `rooms`, `promotions`, `pedagogicalTeam`, `students`). This creates cache inconsistency — updating a module in `apiStore` does not reflect in `planningStore`.

2. **Legacy `appStore` references:** `ProjectForm` still imports from `appStore` instead of `apiStore`.

3. **Direct API calls bypassing stores:**
   - `DropoutDashboard` (L100, L118): raw `fetch()` to `/api/dropout-alerts`
   - `EpitechActivitiesGrading` (L41-42): local `useState` for data + `apiService` calls
   - `PedagogicalRecord` (L24): direct `apiService` for pedagogical records
   - `useAnalyticsData` (L15): uses `apiStore` properly for `academicRecords`

4. **Local state that should be URL state:**
   - `DropoutDashboard`: `promotionFilter`, `levelFilter` (L85-86)
   - `PromotionDetail`: `searchQuery` (L68)
   - `Attendance` sub-component: `calMode`, `weekOffset`, `monthIdx`, `yearIdx`, `selectedStudentId` (L157-161)

### 1.4 Performance Red Flags

| Issue | Location | Impact |
|-------|----------|--------|
| **Attendance.jsx is 550+ lines** | `attendance/Attendance.jsx` | Entire component re-renders on any state change. Contains 3 view modes (call, calendar, stats) all in one component. |
| **No lazy loading** | All pedagogy pages imported eagerly in `App.jsx` | Full pedagogy bundle loaded even if user only visits Dashboard. |
| **Redundant fetches** | `ModuleDetail` (L60-64), `StudentGradesPage` (L70-75) | Multiple `useEffect` hooks trigger parallel fetches with no deduplication. `apiStore` already guards with `if (loading.X) return` but components call unconditionally. |
| **No memoization on heavy computation** | `Attendance` calendar view, `CompetencyGradeEntryPage` grade computation | `computeCompetencyScore` and `computeFinalGrade` called on every render for every student. |
| **Large DataTable without virtualization** | `PedagogicalAnalytics` student list (can be 500+ records) | Full DOM for all rows. `studentsPerPage = 20` mitigates but filter changes trigger full re-computation. |
| **EpitechGradingModal** | `grades/components/EpitechGradingModal.jsx` | 460+ line modal component — should be a full page per DESIGN_GUIDELINES. |

---

## 2. Target Architecture

### 2.1 Page Hierarchy & Navigation (User Journey)

```
Pedagogy Dashboard (/pedagogy-dashboard)
├── Students (/students)                          [Dataset]
│   ├── Student Profile (/students/:id)           [Detail + Tabs]
│   │   ├── Overview tab
│   │   ├── Grades tab
│   │   ├── Attendance tab
│   │   ├── Pedagogical Record tab
│   │   └── Pedagogical actions (routed forms):
│   │       ├── /students/:id/pedagogical/comments/new
│   │       ├── /students/:id/pedagogical/sanctions/new
│   │       ├── /students/:id/pedagogical/tig/new
│   │       ├── /students/:id/pedagogical/convocations/new
│   │       ├── /students/:id/pedagogical/alerts/new
│   │       └── /students/:id/pedagogical/tracking/new
│   ├── New Student (/students/new)               [Form]
│   └── Edit Student (/students/:id/edit)         [Form]
│
├── Promotions (/promotions)                      [Dataset]
│   ├── Promotion Detail (/promotions/:id)        [Detail + Tabs]
│   ├── New Promotion (/promotions/new)           [Form]
│   └── Edit Promotion (/promotions/:id/edit)     [Form]
│
├── Cursus (/cursus)                              [Dataset]
│   ├── Cursus Detail (/cursus/:id)               [Detail]
│   ├── New Cursus (/cursus/new)                  [Form]
│   └── Edit Cursus (/cursus/:id/edit)            [Form]
│
├── Modules (/modules)                            [Dataset]
│   ├── Module Detail (/modules/:id)              [Detail + Tabs]
│   ├── New Module (/modules/new)                 [Form]
│   └── Edit Module (/modules/:id/edit)           [Form]
│
├── Grades (/grades)                              [Composite Dataset]
│   ├── Grade Entry (/grades/modules/:moduleId/entry)          [Form]
│   ├── Competency Entry (/grades/modules/:moduleId/competency-entry) [Form]
│   ├── Epitech Grading (/grades/modules/:moduleId/epitech)    [Form] ← replaces modal
│   └── Student Transcript (/grades/students/:studentId)       [Detail]
│
├── Attendance (/attendance)                      [Custom Dashboard]
│   (3 lazy-loaded sub-views: call, calendar, stats)
│
├── Planning (/planning)                          [Dataset + Calendar view]
│   ├── Planning Detail (/planning/:id)           [Detail]
│   ├── New Event (/planning/new)                 [Form]
│   └── Edit Event (/planning/:id/edit)           [Form]
│
├── Planning Templates (/planning-templates)      [Dataset]
│   ├── New Template (/planning-templates/new)    [Form]
│   └── Edit Template (/planning-templates/:id/edit) [Form]
│
├── Teachers (/teachers)                          [Dataset]
│   ├── Teacher Detail (/teachers/:id)            [Detail + Tabs]
│   ├── New Intervention (/teachers/:id/interventions/new) [Form]
│   └── New Evaluation (/teachers/:id/evaluations/new)     [Form]
│
├── Pedagogical Team (/pedagogical-team)          [Dataset]
│   ├── Member Detail (/pedagogical-team/:id)     [Detail]
│   ├── New Member (/pedagogical-team/new)        [Form]
│   └── Edit Member (/pedagogical-team/:id/edit)  [Form]
│
├── Councils
│   ├── Class Councils (/class-councils)          [Dataset]
│   │   ├── Detail (/class-councils/:id)          [Detail]
│   │   └── New (/class-councils/new)             [Form]
│   ├── Disciplinary Councils (/disciplinary-councils) [Dataset]
│   │   ├── Detail (/disciplinary-councils/:id)   [Detail]
│   │   └── New (/disciplinary-councils/new)      [Form]
│   └── TIG Management (/tig-management)          [Dataset]
│       ├── Detail (/tig-management/:id)          [Detail]
│       └── Assign (/tig-management/new)          [Form]
│
├── Student Projects (/projects)                  [Dataset]
│   └── New/Edit (/projects/new, /projects/:id)   [Form]
│
├── Analytics (/pedagogy-analytics)               [Dashboard] ← promote to own route
│
└── Dropout Scoring (/dropout-scoring)            [Dashboard]
```

### 2.2 Component Reuse Map

| Shared Component | Currently Used In | Should Also Be Used In |
|------------------|-------------------|------------------------|
| `<Dataset>` | 12 pages | `PedagogicalTeam` (legacy), `Attendance` stats tab (as embedded) |
| `useEntityDetail` | 11 detail pages | `StudentGradesPage` (currently manual) |
| `useURLTab` | 14 pages | All pages with tabs (100% adopted already except legacy PedagogicalTeam) |
| `useURLSearch` | 6 pages | `PromotionDetail` (currently `useState`) |
| `useURLFilter` | 4 pages | `DropoutDashboard` (currently `useState`) |
| `<FormPage>` | 8 form pages | `StudentForm`, `ModuleForm` (both use custom layouts) |
| `<EntityLink>` | 10+ pages | `PedagogyDashboard` promotion list (currently `onClick + navigate`), `DropoutDashboard` action buttons |
| `<DataTable>` / `<Table>` | 8+ pages | `DropoutDashboard` (currently raw `<table>`) |
| `GradeBadge` | `GradeEntryPage`, `StudentGradesPage` | Extract to `src/components/ui/GradeBadge.jsx` — duplicated in 2 files |
| `StatusButton` | `Attendance` | Could be extracted if used elsewhere |

### 2.3 State Management Plan

**Target: Single source of truth via `apiStore`.**

| Action | Detail |
|--------|--------|
| **Consolidate `planningStore` into `apiStore`** | Move `fetchPlanningEvents`, `addPlanningEvent`, `updatePlanningEvent` into `apiStore`. Keep planning-specific logic (conflict detection, recurrence) as utility functions. |
| **Remove `appStore` references** | `ProjectForm` should use `apiStore.pedagogicalTeam`. |
| **Add missing store actions** | `dropoutAlerts` (fetch, compute), `epitechGrades` (fetch by module). Currently fetched directly via `fetch()`/`apiService`. |
| **URL state adoption** | See checklist below. |

### 2.4 URL State Adoption Checklist

| Page | State to Migrate | From | To |
|------|-----------------|------|-----|
| `DropoutDashboard` | `promotionFilter` | `useState` | `useURLFilter('promo')` |
| `DropoutDashboard` | `levelFilter` | `useState` | `useURLFilter('level')` |
| `PromotionDetail` | `searchQuery` | `useState` | `useURLSearch()` |
| `Attendance` (calendar) | `calMode` | `useState` | `useURLState('calMode', 'week')` |
| `Attendance` (calendar) | `weekOffset` | `useState` | `useURLState('weekOffset', 0, { parse: Number })` |
| `Attendance` (calendar) | `selectedStudentId` | `useState` | `useURLFilter('student')` |
| `GradeEntryPage` | `selectedStudent` | `useState` | `useURLFilter('student')` |
| `EpitechActivitiesGrading` | `selectedModule` | `useState` | `useURLFilter('module')` |
| `EpitechActivitiesGrading` | `selectedActivity` | `useState` | `useURLFilter('activity')` |
| `PedagogicalTeam` (legacy) | all filters | `useState` | Migrate to `PedagogicalTeamDataset` |

---

## 3. Per-Area Technical Plan

### 3.1 Students

**Current state:** Clean Dataset + Detail + Form triplet. `StudentProfile` is well-structured with `useEntityDetail` + `useURLTab`. `StudentForm` bypasses `<FormPage>`.

- **Keep:** `StudentsDataset`, `StudentProfile` structure, all pedagogical sub-forms
- **Refactor:** `StudentForm` — migrate to `<FormPage>` with sections. Remove raw `<div>` wrappers.
- **Build new:** Nothing needed — this area is the most compliant.

### 3.2 Promotions

**Current state:** Clean Dataset + Detail + Form. `PromotionDetail` imports `Modal` and uses local `useState` for search.

- **Keep:** `PromotionsDataset`, `PromotionForm`
- **Refactor:** `PromotionDetail` — (1) remove `Modal` import, replace any modal usage with routed form or `ConfirmInline`; (2) replace `useState` search with `useURLSearch`; (3) replace raw `<div>` layout divs with `<Grid>/<Stack>/<Flex>`.
- **Build new:** Nothing needed.

### 3.3 Modules & Cursus

**Current state:** Clean Datasets. `ModuleForm` uses a custom tabbed form with `useModuleForm` — well-engineered but not standard `<FormPage>`. `DuplicateModuleModal` violates no-modal rule.

- **Keep:** `ModulesDataset`, `CursusDataset`, `ModuleDetail`, `CursusDetail`, `useModuleForm` hook
- **Refactor:** (1) `DuplicateModuleModal` — replace with a routed page `/modules/:id/duplicate`; (2) `CursusForm` — remove raw `<div>` elements; (3) `ModuleForm` — consider adding `<FormPage>` wrapper or document as acceptable pattern exception (tabbed forms are a legitimate variant).
- **Build new:** Nothing needed.

### 3.4 Grades

**Current state:** Composite page with two Dataset tabs. Grade entry pages are custom inline-edit forms. `EpitechGradingModal` is a 460-line modal — most serious violation. `GradeBadge` is duplicated across 2 files.

- **Keep:** `Grades` composite structure, `GradeEntryPage` inline-edit pattern, `CompetencyGradeEntryPage`
- **Refactor:** (1) Extract `GradeBadge` to `src/components/ui/GradeBadge.jsx` and export from barrel; (2) Convert `EpitechGradingModal` to a full routed page at `/grades/modules/:moduleId/epitech-entry`; (3) `StudentGradesPage` — use `useEntityDetail` instead of manual `useParams/useMemo` pattern; (4) URL-state for `selectedStudent` in grade entry pages.
- **Build new:** Epitech grading as a routed page (replacing modal).

### 3.5 Attendance

**Current state:** Monolithic 550+ line component with 3 view modes (call, calendar, stats). Extensive URL state usage but also significant local state. Raw HTML elements (`<button>`, `<span>`) throughout.

- **Keep:** URL state pattern (already best-in-class for this area), the calendar UX concept
- **Refactor — HIGH PRIORITY:** (1) Split into 3 lazy-loaded sub-components: `AttendanceCallView`, `AttendanceCalendarView`, `AttendanceStatsView`; (2) Replace raw `<button>` with `<Button>` or `<IconButton>`; (3) Replace raw `<span>` with `<Text>`/`<Strong>`; (4) Migrate calendar sub-component local state (`calMode`, `weekOffset`, `selectedStudentId`) to URL state; (5) Extract `StatusButton` and `CalendarCell` to shared components if needed.
- **Build new:** Consider `AttendanceCalendarView` as a standalone reusable component for the CalendarView pattern.

### 3.6 Planning

**Current state:** Mixed store usage (`planningStore` vs `apiStore`). `PlanningTemplatesDataset` is clean. `PlanningForm` and `PlanningTemplateEditor` use `planningStore`. `KanbanBoard` uses raw `<div>` extensively for drag-drop.

- **Keep:** `PlanningTemplatesDataset`, `PlanningDetail`, `TaskForm`, GanttChart/KanbanBoard visual components
- **Refactor:** (1) Consolidate `planningStore` into `apiStore` — move all planning fetch/mutation actions; (2) `PlanningForm` — switch to `apiStore`; (3) `PlanningTemplateEditor` — switch to `apiStore`; (4) `BulkShiftModal` — convert to routed page; (5) `KanbanBoard` — acceptable raw divs for drag-drop implementation, but wrap text in `<Text>` components.
- **Build new:** Planning calendar view integration with the `<Calendar>` UI component.

### 3.7 Teachers & Pedagogical Team

**Current state:** `TeachersDataset` and `PedagogicalTeamDataset` are clean. Legacy `PedagogicalTeam` (card grid) still exists. `TeacherDetail` uses proper patterns.

- **Keep:** `TeachersDataset`, `PedagogicalTeamDataset`, `TeacherDetail`
- **Refactor:** (1) Delete legacy `PedagogicalTeam.jsx` — replaced by `PedagogicalTeamDataset`; (2) Ensure all routes point to Dataset version.
- **Build new:** Nothing needed.

### 3.8 Councils (Class, Disciplinary, TIG)

**Current state:** All three areas follow the Dataset + Detail + Form triplet cleanly. Most compliant area of the pedagogy module.

- **Keep:** All 9 pages (3 datasets, 3 details, 3 forms)
- **Refactor:** Minor — ensure all forms use `<FormPage>` consistently.
- **Build new:** Nothing needed.

### 3.9 Student Projects

**Current state:** Clean Dataset wrapper. `ProjectForm` still references `appStore`.

- **Keep:** `ProjectsDataset`
- **Refactor:** `ProjectForm` — switch `useAppStore` to `useApiStore` for `pedagogicalTeam` data.
- **Build new:** Nothing needed.

### 3.10 Analytics & Dropout

**Current state:** `PedagogicalAnalytics` has excellent URL state management via `useAnalyticsData` hook. `DropoutDashboard` has multiple violations (raw HTML, local state, direct fetch).

- **Keep:** `useAnalyticsData` hook pattern (exemplary), `EvolutionChart`, `AnalyticsAdvancedPanel`
- **Refactor — HIGH PRIORITY:** (1) `DropoutDashboard` — replace raw `<table>` with `<DataTable>`; remove local `<StatCard>` redefine and use library `<StatCard>`; migrate filters to URL state; move API calls to `apiStore` (add `dropoutAlerts` data key and `fetchDropoutAlerts` / `computeDropoutBatch` actions); replace raw `<button>` with `<IconButton>`; (2) `PedagogicalAnalytics` — wrap in `<Page>` component (currently uses `<Stack gap={6} className="p-8">`); (3) Promote analytics to its own route `/pedagogy-analytics` if not already.
- **Build new:** `apiStore` actions for dropout alerts.

### 3.11 Pedagogy Dashboard

**Current state:** Functional but uses raw `<div className="grid">` and `onClick + navigate()` instead of `<EntityLink>`.

- **Keep:** Overall structure, stat cards
- **Refactor:** (1) Replace `<div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">` with `<Grid cols={2} gap={6}>`; (2) Replace promotion list `onClick` navigation with `<EntityLink>` components; (3) Replace student-to-watch `onClick` with `<EntityLink>`.
- **Build new:** Nothing needed.

---

## 4. Performance Strategy

### 4.1 Lazy Loading

**Current state:** All pedagogy pages are eagerly imported.

**Target:** Route-level code splitting using `React.lazy()` + `Suspense`.

```
Priority 1 (immediate):
- Split Attendance into 3 sub-views (call/calendar/stats)
- Lazy-load EpitechActivitiesGrading (large, specialized)
- Lazy-load PedagogicalAnalytics (heavy data processing)
- Lazy-load DropoutDashboard (specialized, not frequently accessed)

Priority 2 (with router refactor):
- All pedagogy routes should use React.lazy() in App.jsx
- Group by area: grades/*, planning/*, councils/*
```

### 4.2 Memoization

| Target | File | Technique |
|--------|------|-----------|
| Competency score computation | `CompetencyGradeEntryPage` L36-71 | `useMemo` on `computeCompetencyScore` per student — already partially done, verify deps |
| Attendance calendar cells | `Attendance.jsx` L341-349 | `useMemo` on day cell array per month/student |
| Student list filtering | `useAnalyticsData.js` | Already uses `useMemo` — verify selector granularity in `useApiStore` calls |
| Grade entry initialization | `GradeEntryPage.jsx` L77-80 | `useMemo` for initial grade entries map |

### 4.3 Virtual Scrolling

| Candidate | Record Count | Action |
|-----------|-------------|--------|
| `PedagogicalAnalytics` student table | 500+ | Already paginated (20/page) — sufficient |
| `Attendance` call view | 30-50 per promo | Already paginated (DataList pageSize=5) — sufficient |
| `GradeEntryPage` student list | 30-50 per module | No pagination — add `DataList` with pageSize or virtual scroll if > 50 |

**Verdict:** Virtual scrolling is NOT needed currently. Pagination via `DataList` / `DataTable` already handles all cases. Revisit if any single view needs to render 100+ rows simultaneously.

### 4.4 Store Selector Optimization

```js
// CURRENT (re-renders on ANY store change):
const { students, promotions, modules, fetchStudents, fetchPromotions, fetchModules } = useApiStore();

// TARGET (re-renders only when selected slices change):
const students = useApiStore(s => s.students);
const promotions = useApiStore(s => s.promotions);
const fetchStudents = useApiStore(s => s.fetchStudents);
```

**Files needing selector optimization:**
- `PedagogyDashboard.jsx` — already uses selectors (L30-39), good
- `DropoutDashboard.jsx` — destructuring pattern (L81), needs selectors
- `ModuleDetail.jsx` — destructuring pattern (L56), needs selectors
- `PromotionDetail.jsx` — destructuring pattern (L65), needs selectors
- `StudentGradesPage.jsx` — destructuring pattern (L61-68), needs selectors

---

## 5. Key Principles

### Essential Only
Every pixel earns its place. The pedagogy module currently has several areas with redundant UI chrome:
- `PedagogyDashboard` shows both a promotions list AND a students-to-watch list — consider whether both are needed on first load, or if one should be behind a tab.
- `Attendance` packs 3 views + stats + filters in one page — split into focused sub-views.
- `EpitechGradingModal` at 460 lines packs an entire grading workflow into a modal — promote to a dedicated page.

### 1-Click Access
Common actions must be immediately reachable:
- Grade entry from the grades list: **already done** (click module card -> entry page)
- Mark attendance: **already done** (select promo -> click status button)
- View student profile from anywhere: **needs work** — `PedagogyDashboard` uses `onClick` instead of `<EntityLink>`, making it feel like a custom action rather than a natural link (no right-click to open in new tab).

### Smart Defaults
The system should anticipate needs:
- Attendance should auto-select the current date and most recent promotion (partially done via URL state defaults).
- Grade entry should auto-select the first student without a grade.
- Planning form should pre-fill date range from the selected week in calendar view.
- Analytics filters should persist via URL — **already done** via `useAnalyticsData`.

### Zero Wait
Optimistic updates and smooth transitions:
- Attendance status changes should update the UI immediately and persist in background (currently synchronous).
- Grade entry should debounce saves (500ms) rather than requiring explicit "Save" button clicks.
- Navigation between tabs should preserve scroll position.
- Store fetches should use the existing `if (loading.X) return` guard to prevent duplicate requests — already implemented in `apiStore`.

---

## 6. Implementation Priority

### Phase 1: Compliance Fixes (Low Risk, High Consistency)

1. **DropoutDashboard overhaul** — Replace raw HTML with library components, add store actions, migrate to URL state
2. **Delete legacy PedagogicalTeam.jsx** — Ensure all routes use `PedagogicalTeamDataset`
3. **PedagogyDashboard** — Replace `<div>` grid with `<Grid>`, add `<EntityLink>` for clickable items
4. **PromotionDetail** — Remove `Modal` import, migrate `searchQuery` to URL state
5. **ProjectForm** — Switch from `appStore` to `apiStore`

### Phase 2: Architecture Improvements (Medium Risk, High Impact)

6. **Split Attendance.jsx** into 3 focused sub-components with lazy loading
7. **Consolidate `planningStore` into `apiStore`** — Eliminate dual-store inconsistency
8. **Convert `EpitechGradingModal` to routed page** — Replace 460-line modal with proper page
9. **Convert `DuplicateModuleModal` to routed page**
10. **Convert `BulkShiftModal` to routed page**

### Phase 3: Polish & Performance (Low Risk, Medium Impact)

11. **Store selector optimization** across all destructuring patterns
12. **Route-level lazy loading** for all pedagogy sub-routes
13. **StudentForm** — migrate to `<FormPage>`
14. **Extract shared `GradeBadge`** to UI library
15. **Raw HTML cleanup** across 20 files (157 raw `<div>`/`<span>`/`<button>` instances)

---

## 7. Files Reference

### Core Infrastructure
- `src/hooks/useEntityDetail.js` — shared detail page hook
- `src/hooks/useURLState.js` — URL state hooks (`useURLTab`, `useURLSearch`, `useURLFilter`, `useURLPage`)
- `src/store/apiStore.js` — main data store
- `src/config/routes.js` — route definitions (pedagogy section L44-381)
- `src/config/datasets/` — 12 pedagogy-related configs: `students`, `promotions`, `modules`, `cursus`, `gradeModules`, `gradeStudents`, `attendance`, `planningEvents`, `planningTemplates`, `teachers`, `pedagogicalTeam`, `classCouncils`, `disciplinaryCouncils`, `tig`, `projects`

### High-Priority Refactor Targets
- `src/pages/pedagogy/DropoutDashboard.jsx` — 274 lines, 5 violations
- `src/pages/pedagogy/attendance/Attendance.jsx` — 550+ lines, needs splitting
- `src/pages/pedagogy/grades/components/EpitechGradingModal.jsx` — 464 lines, modal violation
- `src/pages/pedagogy/teachers/PedagogicalTeam.jsx` — legacy, to delete
- `src/pages/pedagogy/planning/components/BulkShiftModal.jsx` — modal violation
- `src/pages/pedagogy/modules/components/DuplicateModuleModal.jsx` — modal violation

### Exemplary Files (Reference Implementations)
- `src/pages/pedagogy/students/StudentsDataset.jsx` — perfect Dataset wrapper
- `src/pages/pedagogy/councils/ClassCouncilDetail.jsx` — proper Detail pattern
- `src/pages/pedagogy/analytics/useAnalyticsData.js` — excellent URL state hook
- `src/pages/pedagogy/promotions/PromotionForm.jsx` — proper FormPage usage
- `src/pages/pedagogy/planning/PlanningTemplatesDataset.jsx` — Dataset with action handler
