# UX Audit -- Pedagogy Module

> **Auditor:** Zeno UX/UI Design Lead
> **Date:** 2026-03-24
> **Scope:** All pages under `src/pages/pedagogy/`, including dashboard, grades, attendance, modules, planning, promotions, students, analytics, and teachers.
> **Design System Reference:** `docs/architecture/DESIGN_GUIDELINES.md`

---

## Executive Summary

The pedagogy module is functionally rich -- it covers grading, attendance, planning, analytics, and student lifecycle management. However, **its UX is fragmented**. Pages were built at different times by different hands, and it shows: inconsistent layout patterns, guideline violations (raw HTML tables, modals, manual navigation), uneven information density, and missing micro-interactions. The bones are good. The polish is not yet there.

This audit identifies **23 specific problems** ranked by severity, proposes concrete fixes for each, and closes with a "Dream UX Vision" describing what the pedagogy module should feel like when it reaches its final form.

---

## 1. Visual & Layout Audit (Page by Page)

### 1.1 PedagogyDashboard.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Dashboard (Type 4). Correct. Uses `<Page>` + `<PageHeader>` + `<StatsGrid>`. |
| **Information density** | Slightly sparse. Only 4 stat cards + 2 list cards. A pedagogical director needs more signal at a glance: upcoming sessions, recent grade submissions, at-risk students count, weekly attendance trend. |
| **Visual hierarchy** | Clear. Stats on top, two-column list below. |
| **Design system compliance** | Good. Uses UI components correctly. Minor issue: raw `<div className="grid grid-cols-1 lg:grid-cols-2 ...">` instead of `<Grid cols={2}>`. |
| **White space** | Adequate. |
| **Typography** | Good. Uses `Text variant="heading"`, `Caption`, `Small`. |

**Verdict:** Functional but underwhelming. For the first screen a pedagogical director sees, it should feel like a command center, not a summary card.

---

### 1.2 DropoutDashboard.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Dashboard (Type 4). Mostly correct. |
| **Information density** | Just right for the domain (at-risk students). |
| **Visual hierarchy** | Muddled. The local `StatCard` component shadows the design system `StatCard` -- different API, different look. Filters float without structure. |
| **Design system compliance** | **VIOLATION**: Defines its own `StatCard` function (line 56-68) instead of using the UI library `StatCard`. Uses raw `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<td>` (lines 199-264) instead of `<DataTable>`. Uses raw `<button>` elements for action icons (lines 255-257) instead of `<IconButton>`. Uses `<div className="w-64">` and `<div className="w-48">` instead of proper layout components. |
| **White space** | Cramped in the table area. |
| **Typography** | Inconsistent -- mixes `<span>` with `<Muted>` and `<Text>`. |

**Verdict:** Significant guideline violations. The raw HTML table is the single biggest compliance issue in the entire pedagogy module.

---

### 1.3 Grades/Grades.jsx (Main Grades Page)

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Hybrid Dataset with TabList switcher. Clever pattern. |
| **Information density** | Right. Delegates to Dataset components. |
| **Visual hierarchy** | Clear. Tab toggle in header actions is a good pattern. |
| **Design system compliance** | Good. Uses `<Dataset>`, `<Page>`, `<PageHeader>`, `<TabList>`. |
| **White space** | Handled by Dataset. |

**Verdict:** One of the cleanest pages in the module. Good reference implementation.

---

### 1.4 Grades/GradeEntryPage.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Custom page with inline list + detail (selectedStudent toggle). |
| **Information density** | Dense when entering grades for 30 students. The stat row with 5 StatCards in a Flex is horizontal-only and breaks on small screens. |
| **Visual hierarchy** | Adequate. Student list with grade preview works well. |
| **Design system compliance** | Good except: raw `<svg>` chevron icon (line 374-376) instead of a Lucide icon or `<ChevronRight>`. |
| **White space** | Tight in the student rows. |
| **Typography** | Consistent. |

**Verdict:** Solid grading flow. The student detail view for breakdown grading is well-structured. The main weakness is the transition between list and detail view -- it replaces the entire page rather than using a side panel or dedicated route.

---

### 1.5 Grades/CompetencyGradeEntryPage.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Same pattern as GradeEntryPage. |
| **Information density** | Higher -- activity grades + competency scores + final grade. Well-organized with Dividers and section headers. |
| **Visual hierarchy** | Strong. The ScoreBar component is a nice touch. |
| **Design system compliance** | Good. One issue: `bg-[var(--bg-secondary)]` (line 422) is not a defined design token -- should be `bg-[var(--bg-surface)]` or `bg-[var(--bg-elevated)]`. Same raw SVG chevron issue. |
| **White space** | Good. Cards with padding create breathing room. |

**Verdict:** The best-designed grading page. The competency-to-grade flow is clear and informative.

---

### 1.6 Grades/StudentGradesPage.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Detail page (Type 2). Correct. Uses `<PageBreadcrumb>`, `<PageHeader>`. |
| **Information density** | Just right. Student header + stats + DataTable. |
| **Visual hierarchy** | Clear. Avatar + name + GPA prominently displayed. |
| **Design system compliance** | Good. Proper use of `<EntityLink>`, `<DataTable>`, `<StatsGrid>`. |
| **White space** | Adequate. |

**Verdict:** Clean and well-structured. A good model for other detail pages.

---

### 1.7 Grades/EpitechActivitiesGrading.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Three-level drill-down (modules -> activities -> students). All in-page state (`selectedModule`, `selectedActivity`, `selectedStudent`). |
| **Information density** | Good at each level. |
| **Visual hierarchy** | Clear at each level. |
| **Design system compliance** | **VIOLATION**: Uses `<EpitechGradingModal>` (line 395-405) -- a modal component for grading. The design guidelines explicitly say "NEVER use modal dialogs for primary workflows." This should be a dedicated route `/grades/epitech/:moduleId/:activityId/:studentId`. |
| **White space** | Good. |

**Verdict:** Functional and visually clean, but the modal grading workflow violates the URL-routing principle. Students cannot bookmark or share a grading session.

---

### 1.8 Grades/components/EpitechGradingModal.jsx

| Criterion | Assessment |
|---|---|
| **Design system compliance** | **VIOLATION**: This entire component is a modal overlay for a primary workflow (grading). It should be converted to a full-page route. Also uses raw `<span>` elements in `EpitechGradeBadge` instead of `<Badge>`. |

**Verdict:** Needs refactoring from modal to route-based page.

---

### 1.9 Attendance/Attendance.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Complex custom page with calendar view, daily attendance, and stats. |
| **Information density** | Dense but intentionally so -- attendance is a "spreadsheet-like" task. The student rows are very tall (py-8, size="2xl" avatars, text-2xl names, text-3xl rate). This is the "max zoom" philosophy from the design feedback. |
| **Visual hierarchy** | Strong. Color-coded status buttons (P/A/R/J) are immediately scannable. |
| **Design system compliance** | Mostly good. Uses UI components. Some raw `<span>` elements for CSS-only text. The CalendarCell and StatusButton are custom components that could eventually live in the UI library. |
| **White space** | Generous -- deliberately. |
| **Typography** | Large and bold -- suits the touch-friendly attendance workflow. |

**Verdict:** The most distinctive page in the module. The "big touch target" design is intentional and works well for daily attendance taking. The weekly calendar view is creative. Could benefit from keyboard navigation (arrow keys to move between students, P/A/R/J keys to set status).

---

### 1.10 Modules/ModuleDetail.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Detail page (Type 2). Correct. Uses `useEntityDetail`, `useURLTab`. |
| **Information density** | Just right across tabs. Overview is informative, Competencies tab is rich. |
| **Visual hierarchy** | Clear. Stats -> Description -> Objectives -> Info. |
| **Design system compliance** | Excellent. Uses `<EntityLink>`, `<ContentGrid>`, `<StatsGrid>`, `<DataTable>`, `<Tabs>`, `<TabPanel>`. One of the most compliant pages. |
| **White space** | Good. |

**Verdict:** Near-model implementation. The competencies tab is particularly well-done with linked activities and validation stats. The planning tab is an empty placeholder.

---

### 1.11 Modules/ModuleCard.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Card component used in grid view. |
| **Design system compliance** | Good. Uses `<EntityLink>`, `<InfoRow>`, `<Badge>`. |

**Verdict:** Clean card component. Could benefit from a hover preview of grade distribution.

---

### 1.12 Promotions/PromotionDetail.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Detail page (Type 2). Correct. |
| **Information density** | Good in overview tab. Students tab has search + DataTable. |
| **Visual hierarchy** | Clear. |
| **Design system compliance** | Mostly good. **VIOLATION**: Imports `Modal` (line 48) -- unclear if it is used but it is imported. The status distribution bar uses raw `<span>` elements with broken CSS classes: `bg-[var(--dash-emerald-bg)]0` -- the `0` after the closing bracket makes this a string like `rgba(16,185,129,0.1)0` which is invalid CSS. This bug appears multiple times. |
| **White space** | Good. |
| **Typography** | Consistent. |

**Verdict:** Well-structured but has a CSS bug in the status distribution visualization that likely renders invisible bars. The modules tab is a placeholder.

---

### 1.13 Students/StudentProfile.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Detail page (Type 2). Uses `useEntityDetail`, `useURLTab`. |
| **Information density** | Rich. Hero card with avatar + stats, then tabbed content with 10 tabs. |
| **Visual hierarchy** | Strong. The StatBlock cards with large typography create a clear hierarchy. Identity -> KPIs -> Tabs -> Detail. |
| **Design system compliance** | Mostly good. Uses `<ContentGrid>`, `<LabelValue>`, `<ProgressBar>`. Custom `StatBlock` function (line 274-284) uses raw `<div>` elements. The `PROFILE_TABS` array with 10 tabs is very ambitious -- on smaller screens, this will overflow without horizontal scrolling. |
| **White space** | Generous in the hero section, adequate in the overview tab. |
| **Typography** | Strong. Display font for headings, monospace for matricule. |

**Verdict:** The most feature-rich student view. The 10-tab structure is powerful but potentially overwhelming. Consider grouping: "Academique" (grades, suivi), "Vie scolaire" (sanctions, TIG, convocations), "Communication" (comments, alerts, communication). The PedagogicalRecord component handles 7 of the 10 tabs -- well-factored.

---

### 1.14 Students/StudentForm.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Form page (Type 3). Uses `<Page>` directly instead of `<FormPage>`. |
| **Information density** | Appropriate for a form. Sections are well-grouped: General Info, Academic Performance, Enrollment & Status, Scholarship, Campus Profile. |
| **Visual hierarchy** | Clear. Section cards with `<Title>` headers. |
| **Design system compliance** | Mostly good. Uses `<ContentGrid>`, `<FormField>`, `<ChipInput>`. **Issue**: Does not use `<FormPage>` as recommended by guidelines. The academic performance display uses raw `<div>` elements (lines 534-565). |
| **White space** | Good. `max-w-3xl mx-auto` centers the form nicely. |

**Verdict:** Well-designed form with smart features (status change tracking with reason, scholarship management). Should adopt `<FormPage>` wrapper for consistency.

---

### 1.15 Analytics/PedagogicalAnalytics.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Dashboard (Type 4). |
| **Information density** | Very dense. Filters + advanced panel + evolution chart + student table. This is a power-user analytics page -- density is appropriate. |
| **Visual hierarchy** | Adequate. Collapsible sections help. |
| **Design system compliance** | **ISSUE**: Uses `className="p-8"` on the outer `<Stack>` instead of `<Page>` wrapper. This page is not wrapped in `<Page>` at all, which means it does not get the standard page padding/spacing behavior. |
| **White space** | Tight -- by design for analytics. |

**Verdict:** Powerful analytics page with excellent filtering. Needs to be wrapped in `<Page>` for consistency. The collapsible advanced panel is a good progressive disclosure pattern.

---

### 1.16 Analytics/EvolutionChart.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Chart component within Analytics dashboard. |
| **Design system compliance** | The custom `BarChart` function is well-implemented with CSS. Could use the design system's `<VerticalBarChart>` component instead for consistency. |

**Verdict:** Functional chart. Consider using the library `VerticalBarChart` component.

---

### 1.17 Analytics/AnalyticsAdvancedPanel.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Collapsible panel with stat grids and distribution cards. |
| **Information density** | Very dense -- 12 stat cards in a 6-column grid, then 4 distribution cards. Power-user territory. |
| **Design system compliance** | Uses `<StatCard>`, `<Grid>`, `<Card>` correctly. The tuition section has custom SVG donut chart (lines 218-231) -- could use `<CircularProgress>` or `<DonutChart>` from the library. |

**Verdict:** Rich analytics panel. Replace custom SVG charts with library components.

---

### 1.18 Teachers/PedagogicalTeam.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Custom list page (should be Dataset). |
| **Information density** | Just right. Card-based layout with key info. |
| **Visual hierarchy** | Clear. Avatar + name + role badge. |
| **Design system compliance** | Good. Uses `<FilterBar>`, `<StatsGrid>`, `<Grid>`, `<EmptyState>`, `<ConfirmDialog>`. |

**Verdict:** Well-built page. Could be converted to `<Dataset>` for consistency with other list pages, but the card layout is appropriate for a small team.

---

### 1.19 Planning/PlanningTemplateEditor.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Master-detail split view with URL-synced state. |
| **Design system compliance** | Good. Uses `<Page>`, `<PageHeader>`, `<Tabs>`, `<Tab>`. |

**Verdict:** Clean template management interface.

---

### 1.20 Planning/PlanningTemplateForm.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Form page (Type 3). Uses `<FormPage>` correctly. |
| **Design system compliance** | Excellent. Follows guidelines precisely. |

**Verdict:** Model form implementation with `<FormPage>`.

---

### 1.21 Planning/components/GanttChart.jsx & KanbanBoard.jsx

| Criterion | Assessment |
|---|---|
| **Layout pattern** | Specialized view components. |
| **Design system compliance** | GanttChart is custom but clean. KanbanBoard uses native drag-and-drop. Both use library components for badges and typography. |

**Verdict:** Functional specialized views. The Gantt chart could use the library `<Gantt>` component.

---

## 2. Interaction Patterns

### 2.1 Navigation Flow

| Action | Clicks from Dashboard |
|---|---|
| Grade a student in a module | Dashboard -> Grades -> Select Module -> Select Student -> Enter grade = **4 clicks** |
| View at-risk students | Dashboard -> (students to watch card) -> Click student = **2 clicks** (good) |
| Take daily attendance | Dashboard -> Attendance -> Select promotion -> Set date -> Start marking = **4 clicks** |
| View student profile | Dashboard -> Students (sidebar) -> Click student = **2 clicks** (good) |
| View promotion progress | Dashboard -> Click promotion card = **1 click** (excellent) |

**Assessment:** Most key flows require 2-4 clicks, which is acceptable. The grading flow is the longest. Consider adding "Quick grade" shortcuts from the dashboard or from the module detail page.

### 2.2 Form Patterns

- **StudentForm**: Well-structured with cards per section, proper validation, status change tracking. Does not use `<FormPage>`.
- **PlanningTemplateForm**: Uses `<FormPage>` correctly. Model implementation.
- **CursusForm**: Uses `<FormPage>` correctly.
- **TaskForm**: Uses `<FormPage>` correctly.

**Assessment:** Mixed. Some forms use `<FormPage>`, some do not. Standardize on `<FormPage>` for all.

### 2.3 Feedback

- **Loading states**: Present in all pages. Uses `<LoadingState>` component. Good.
- **Success/error**: Uses `<Toast>` via `useToast()`. Consistent.
- **Empty states**: Present in most pages. Uses `<EmptyState>` with relevant icons and messages. Good.
- **Inline errors**: Present in StudentForm with `<Alert>`. Good.

**Assessment:** Good coverage. One gap: no skeleton loading (the `<Skeleton>` component exists in the library but is not used in any pedagogy page).

### 2.4 Transitions

- **Current state**: Zero transitions or animations anywhere in the pedagogy module. Tab changes are instant. Page navigation has no transition. Student detail view swaps content without animation.
- **Assessment**: The design system defines `animate-fade-in`, `animate-slide-up`, `animate-slide-in`, and `animate-scale-in` keyframes in `tailwind.config.js`, but none are used. This is a missed opportunity for perceived polish.

---

## 3. Top UX Problems (Ranked by Severity)

### P1 -- CRITICAL: Raw HTML table in DropoutDashboard

- **What**: `DropoutDashboard.jsx` uses raw `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<td>`, `<th>` (lines 199-264) and raw `<button>` elements (lines 255-257).
- **Where**: `src/pages/pedagogy/DropoutDashboard.jsx`
- **Proposed fix**: Replace with `<DataTable>` and `<IconButton>`. Replace the local `StatCard` function with the library `StatCard`.
- **Impact**: HIGH -- Violates the #1 design guideline ("NEVER use raw HTML elements").

### P2 -- CRITICAL: Modal grading workflow in EpitechActivitiesGrading

- **What**: `EpitechGradingModal` is a modal used for a primary workflow (grading a student).
- **Where**: `src/pages/pedagogy/grades/EpitechActivitiesGrading.jsx` (line 395) and `src/pages/pedagogy/grades/components/EpitechGradingModal.jsx`
- **Proposed fix**: Convert to a route-based page: `/grades/epitech/:moduleId/:activityId/:studentId`. The user can then bookmark, share, and navigate back through grading sessions.
- **Impact**: HIGH -- Violates "No Alerts, Confirms, or Modals" principle. Prevents URL sharing.

### P3 -- HIGH: Broken CSS in PromotionDetail status bars

- **What**: CSS class `bg-[var(--dash-emerald-bg)]0` produces invalid CSS. The `0` appended after the bracket creates a string like `rgba(16,185,129,0.1)0` which is not a valid color.
- **Where**: `src/pages/pedagogy/promotions/PromotionDetail.jsx` (lines 271-295). Also appears in `Attendance.jsx` STATUS_CONFIG, `EvolutionChart.jsx`, `AnalyticsAdvancedPanel.jsx`, `KanbanBoard.jsx`, and `GanttChart.jsx`.
- **Proposed fix**: Remove the trailing `0`. Use `bg-[var(--dash-emerald-bg)]` (which resolves to `rgba(16,185,129,0.1)`) or use the defined Tailwind utility if available.
- **Impact**: HIGH -- Status distribution bars in PromotionDetail are invisible. Color coding in attendance, analytics, and planning is broken.

### P4 -- HIGH: PedagogicalAnalytics not wrapped in Page

- **What**: `PedagogicalAnalytics.jsx` uses `<Stack gap={6} className="p-8">` as its root instead of `<Page>`.
- **Where**: `src/pages/pedagogy/analytics/PedagogicalAnalytics.jsx` (line 29)
- **Proposed fix**: Wrap in `<Page>` and remove manual padding.
- **Impact**: HIGH -- Breaks standard page layout, scrolling behavior, and header integration.

### P5 -- MEDIUM: No animations or transitions anywhere

- **What**: Tab changes, page transitions, stat card appearances, and view switches are all instant -- no easing, no fade, no slide.
- **Where**: All pedagogy pages.
- **Proposed fix**: Add `animate-fade-in` to tab panel content on mount. Add `animate-slide-up` to stat cards with staggered delays. Add `animate-scale-in` to cards loading in grid views.
- **Impact**: MEDIUM -- Does not block functionality but significantly impacts perceived quality and polish.

### P6 -- MEDIUM: StudentForm not using FormPage

- **What**: `StudentForm.jsx` uses `<Page>` directly instead of `<FormPage>`, which means no automatic form header, breadcrumb, or submit button standardization.
- **Where**: `src/pages/pedagogy/students/StudentForm.jsx`
- **Proposed fix**: Refactor to use `<FormPage sections={...} />` pattern as shown in guidelines.
- **Impact**: MEDIUM -- Inconsistency with other forms (CursusForm, PlanningTemplateForm).

### P7 -- MEDIUM: Dashboard is too sparse

- **What**: PedagogyDashboard shows only 4 stat cards and 2 list cards. A pedagogical director needs more at-a-glance signal.
- **Where**: `src/pages/pedagogy/PedagogyDashboard.jsx`
- **Proposed fix**: Add: (1) Weekly attendance trend sparkline, (2) Recent grade submissions activity feed, (3) Upcoming scheduled sessions, (4) Quick-action buttons for common tasks (take attendance, enter grades). Consider a "This week" section with a compact calendar strip.
- **Impact**: MEDIUM -- The dashboard is the first thing educators see. It should feel powerful.

### P8 -- MEDIUM: StudentProfile has 10 tabs

- **What**: The student profile has 10 tabs which is visually overwhelming and will overflow on smaller screens.
- **Where**: `src/pages/pedagogy/students/StudentProfile.jsx` (lines 287-298)
- **Proposed fix**: Group into 4-5 logical tabs: "Apercu" (current), "Academique" (grades), "Vie scolaire" (comments, sanctions, TIG, convocations, decisions), "Suivi" (alerts, tracking, communication). Use secondary tabs or accordion within grouped tabs for sub-categories.
- **Impact**: MEDIUM -- Current implementation works but feels cluttered and unprofessional on narrow screens.

### P9 -- MEDIUM: Grading entry uses page replacement instead of URL routing

- **What**: `GradeEntryPage` and `CompetencyGradeEntryPage` use `setSelectedStudent(student)` to switch between list and detail views. This is local state, not URL state.
- **Where**: `src/pages/pedagogy/grades/GradeEntryPage.jsx`, `CompetencyGradeEntryPage.jsx`
- **Proposed fix**: Use URL routing: `/grades/modules/:moduleId/entry` for the list, `/grades/modules/:moduleId/entry/:studentId` for the individual student detail. This enables deep linking and back navigation.
- **Impact**: MEDIUM -- Breaks URL sharing and browser back button for grading sessions.

### P10 -- MEDIUM: No skeleton loading anywhere

- **What**: All pages show a generic "Chargement..." spinner. No skeleton UI is used despite `<Skeleton>` being available in the component library.
- **Where**: All pedagogy pages.
- **Proposed fix**: Replace `<LoadingState>` with `<Skeleton>` layouts that mirror the final page structure. For dashboards: skeleton stat cards + skeleton list rows. For detail pages: skeleton header + skeleton content cards.
- **Impact**: MEDIUM -- Skeleton loading dramatically improves perceived performance and reduces layout shift.

### P11 -- LOW: Custom BarChart instead of library component

- **What**: `EvolutionChart.jsx` implements a custom CSS bar chart instead of using `<VerticalBarChart>` from the UI library.
- **Where**: `src/pages/pedagogy/analytics/EvolutionChart.jsx`
- **Proposed fix**: Use `<VerticalBarChart data={...} />` from the library.
- **Impact**: LOW -- Works fine, but adds maintenance burden.

### P12 -- LOW: Custom SVG donut in AnalyticsAdvancedPanel

- **What**: Custom inline SVG for the tuition collection rate donut (lines 218-231).
- **Where**: `src/pages/pedagogy/analytics/AnalyticsAdvancedPanel.jsx`
- **Proposed fix**: Use `<CircularProgress value={stats.tuitionCollectionRate} />` or `<DonutChart>` from the library.
- **Impact**: LOW -- Works but inconsistent with design system.

### P13 -- LOW: Inconsistent back navigation

- **What**: Some pages use `navigate(-1)`, others use `navigate('/grades')` or a specific path. Using `navigate(-1)` is fragile -- if the user arrived via a bookmark, `-1` may navigate to an unexpected page.
- **Where**: `GradeEntryPage.jsx` (line 307), `CompetencyGradeEntryPage.jsx` (line 475), `StudentProfile.jsx` (line 358).
- **Proposed fix**: Always use explicit paths (e.g., `navigate('/grades')`) rather than relative history navigation.
- **Impact**: LOW -- Edge case but causes confusion.

### P14 -- LOW: DropoutDashboard local state instead of URL state

- **What**: `promotionFilter` and `levelFilter` use local `useState` instead of URL-synced state.
- **Where**: `src/pages/pedagogy/DropoutDashboard.jsx` (lines 85-86)
- **Proposed fix**: Use `useURLFilter('promotion', '')` and `useURLFilter('level', '')`.
- **Impact**: LOW -- Loses filter state on page refresh.

### P15 -- LOW: PedagogicalTeam could be a Dataset

- **What**: The pedagogical team page is a custom grid with FilterBar -- this is essentially what Dataset does.
- **Where**: `src/pages/pedagogy/teachers/PedagogicalTeam.jsx`
- **Proposed fix**: Create a `pedagogicalTeam.config.js` dataset config with grid view.
- **Impact**: LOW -- Works fine as-is. Dataset would add pagination and view switching.

### P16 -- LOW: ModuleDetail Planning tab is empty

- **What**: The Planning tab shows only an EmptyState placeholder.
- **Where**: `src/pages/pedagogy/modules/ModuleDetail.jsx` (line 466-471)
- **Proposed fix**: Display planned sessions for this module (from planning store), or hide the tab until data is available.
- **Impact**: LOW -- Empty tabs erode trust in the application.

### P17 -- LOW: PromotionDetail Modules tab is empty

- **What**: Same as above -- empty placeholder.
- **Where**: `src/pages/pedagogy/promotions/PromotionDetail.jsx` (line 385-390)
- **Proposed fix**: Display modules linked to the promotion's cursus.
- **Impact**: LOW -- Same trust erosion issue.

### P18 -- LOW: Missing EntityLinks in PedagogyDashboard

- **What**: Promotion names in the dashboard are clickable via `onClick={() => navigate(...)}` instead of using `<EntityLink>`.
- **Where**: `src/pages/pedagogy/PedagogyDashboard.jsx` (line 122)
- **Proposed fix**: Use `<EntityLink type="promotion" id={promo._id} label={promo.name} />`.
- **Impact**: LOW -- Guideline violation but functionally equivalent.

### P19 -- LOW: Raw div for avatar in PedagogyDashboard

- **What**: Student avatars in the "students to watch" section use a raw `<Flex>` styled as a circle (line 175) instead of `<Avatar>`.
- **Where**: `src/pages/pedagogy/PedagogyDashboard.jsx` (line 175-177)
- **Proposed fix**: Use `<Avatar firstName={student.firstName} lastName={student.lastName} size="sm" />`.
- **Impact**: LOW -- Inconsistent avatar appearance.

### P20 -- LOW: EpitechGradingModal uses raw spans

- **What**: `EpitechGradeBadge` returns raw `<span>` elements instead of `<Badge>`.
- **Where**: `src/pages/pedagogy/grades/components/EpitechGradingModal.jsx` (line 21)
- **Proposed fix**: Use `<Badge variant={...}>`.
- **Impact**: LOW -- Visual inconsistency within grading.

### P21 -- LOW: Console.log statements in PlanningTemplateEditor

- **What**: Debug `console.log` statements left in production code (lines 67-68, 79).
- **Where**: `src/pages/pedagogy/planning/PlanningTemplateEditor.jsx`
- **Proposed fix**: Remove.
- **Impact**: LOW -- Not a UX issue per se, but indicates unfinished polish.

### P22 -- LOW: PromotionDetail search not URL-synced

- **What**: Student search in the PromotionDetail Students tab uses local `useState` instead of `useURLSearch`.
- **Where**: `src/pages/pedagogy/promotions/PromotionDetail.jsx` (line 68)
- **Proposed fix**: Use `useURLSearch()`.
- **Impact**: LOW -- Loses search state on refresh.

### P23 -- LOW: Attendance STATUS_CONFIG has broken CSS classes

- **What**: Same `bg-[var(--dash-emerald-bg)]0` pattern with trailing `0`.
- **Where**: `src/pages/pedagogy/attendance/Attendance.jsx` (lines 44-47)
- **Proposed fix**: Remove trailing `0` from all CSS variable references.
- **Impact**: LOW-MEDIUM -- May cause status colors in attendance to not render properly.

---

## 4. Dream UX Vision

### The Feeling

The pedagogy module should feel like a **calm, confident cockpit**. Not a spreadsheet. Not a toy. The educator opens it in the morning and immediately knows: who needs attention, what happened yesterday, what is scheduled today. The palette is warm-cool teal with mint accents -- professional but not corporate, precise but not cold. Every interaction should feel **deliberate and swift**, like a well-made mechanical tool.

### The Dashboard: "Morning Briefing"

The pedagogical director opens the dashboard and sees:

1. **A greeting with context**: "Bonjour Franck. Mardi 24 mars 2026. Semaine 13." Not a generic title.

2. **Three signal zones** arranged left-to-right:
   - **Left: Today's Schedule** -- A compact vertical timeline of today's sessions, grouped by promotion. Each session shows time, room, module, and teacher. Clickable to open session detail.
   - **Center: Pulse Metrics** -- Four large stat cards with sparkline trends: Active Students (with 4-week trend), Weekly Attendance Rate (with this-week-vs-last comparison), Average GPA (with monthly trend), At-Risk Count (with delta from last scoring).
   - **Right: Action Stream** -- A chronological feed of recent events: "Grade submitted for C-DEV-110 by M. Diallo (10 min ago)", "Student Konan flagged as at-risk (2h ago)", "Attendance taken for TEK3 (yesterday)". Each item is clickable.

3. **Below the fold**: Promotion cards in a horizontal scroll, each showing a mini donut of attendance + a grade average + student count. Click to open promotion detail.

### Grading: "The 30-Student Flow"

The teacher opens grading for a module. They see:

1. **A compact student list** with avatars, names, and current grade status (graded / not graded). Each row has a direct inline number input. For simple numeric grading, the teacher can tab through all 30 students and type grades without clicking anything.

2. **Keyboard-first design**: Tab moves to next student. Enter confirms and moves to next. Escape clears. Shift+Tab goes back. A progress indicator at the top shows "18/30 graded".

3. **Live stats banner** that updates as grades are entered: average, min, max, pass rate. The banner is sticky at the top of the viewport.

4. **For competency grading**, clicking a student opens a **slide-in panel** from the right (not a page replacement, not a modal) showing the activity breakdown and competency scores. The main list remains visible and dimmed behind it. The panel has its own URL route for deep linking.

5. **Batch operations**: Select multiple students, apply the same grade to all (for attendance-based validation), export grades to CSV.

### Student Profile: "The One-Page Overview"

The student profile should feel like an **intelligence dossier** -- everything about this student on one scroll:

1. **Hero section** (current design is close): Large avatar, name, matricule, promotion, status badges. Key metrics (GPA, attendance, credits) displayed as large, color-coded numbers.

2. **Academic snapshot card**: A compact table showing all modules with grades, organized by semester. Each row shows module name, grade, letter grade, and a tiny bar chart of the student's position relative to the cohort average. This is the "transcript at a glance."

3. **Attendance heatmap**: A year-view calendar (like GitHub contributions) where each day is colored by status. Green = present, red = absent, amber = late, blue = justified, gray = no session. This replaces tabular attendance data with a pattern that is immediately scannable.

4. **Competency radar chart**: If the cursus has competencies, show a radar/spider chart comparing the student's scores across competencies to the cohort average. This immediately reveals strengths and gaps.

5. **Timeline of events** (replacing the current 10-tab structure): A single chronological timeline combining sanctions, convocations, comments, and tracking entries. Each entry is tagged with a category badge. Filters allow showing only one type. This is more natural than separate tabs.

### Attendance: "The Fast Check"

The current attendance design is already strong. To push it further:

1. **Voice input**: For large classes, allow the teacher to speak: "Konan present, Diallo absent, Traore retard." Speech recognition maps to student names and statuses.

2. **QR code scan mode**: Students scan a QR code displayed on the projector. Their status auto-sets to "Present." The teacher only needs to manually mark exceptions.

3. **Batch mode**: "Mark all present" button, then the teacher only fixes the 3-4 exceptions. This is faster than clicking P for 27 students.

### Color and Mood

The pedagogy module should feel:

- **Teal and mint** as the primary accent -- calming, professional, associated with growth
- **Dashboard metrics** use the vivid palette (blue for counts, emerald for success, coral for alerts, amber for warnings) against white cards
- **Cards float** with subtle shadow (`shadow-ambient`) and generous border-radius (`rounded-lg`)
- **Text hierarchy** is strong: Plus Jakarta Sans for headings (large, tracked tight), Manrope for body (comfortable, readable)
- **Transitions** are spring-based and fast (200-250ms) -- never bouncy, never slow
- **Dark mode** readiness: The CSS variable system supports it. The pedagogy module should look stunning in `zeno-dark` theme.

### Micro-Interactions That Delight

1. **Grade entry feedback**: When a grade is typed, the cell briefly pulses the appropriate color (green flash for >= 10, red flash for < 10). The stat banner updates with a smooth counter animation.

2. **Attendance tap**: When a status button is tapped, a subtle ripple emanates from the center. The row background fades to the status color (very subtle, 5% opacity).

3. **Dashboard stat cards**: Numbers count up from 0 to their final value on first load (400ms, ease-out).

4. **Tab transitions**: Content fades in with a 150ms `animate-fade-in` on tab switch.

5. **Empty state illustrations**: Instead of just an icon + text, show a small, hand-drawn illustration (in the Stitch style) specific to each empty state. A sleeping book for "no grades", a peaceful classroom for "no attendance records."

6. **Progress celebrations**: When a promotion reaches 100% attendance for the week, or when all grades for a module are submitted, show a subtle confetti burst (3-5 particles, 500ms, then gone). Not cartoonish -- tasteful.

---

## 5. Component Recommendations

### Underutilized Components (Already in Library)

| Component | Where to Use |
|---|---|
| `<Skeleton>` | All loading states (replace generic spinners) |
| `<CircularProgress>` | Attendance rates, credit progress, tuition collection |
| `<SparkLine>` | Dashboard trend indicators |
| `<VerticalBarChart>` | Analytics evolution chart |
| `<DonutChart>` | Promotion status distribution, grade distribution |
| `<Accordion>` / `<Collapsible>` | StudentProfile grouped tabs, AnalyticsAdvancedPanel |
| `<TreeView>` | Cursus -> Module -> Activity hierarchy |
| `<Tooltip>` | Stat cards on hover, grade badges on hover |
| `<DateRangePicker>` | Attendance date range selection |
| `<MiniCalendar>` | Dashboard "today's schedule" |
| `<SimpleTimeline>` / `<TimelineItem>` | Student profile event history |
| `<ActionsDropdown>` | Student profile actions, module actions |
| `<ProgressBar>` with segments | Promotion credit progress by module |

### New Components Needed

| Component | Purpose |
|---|---|
| `<AttendanceHeatmap>` | Year-view calendar colored by attendance status |
| `<RadarChart>` | Competency spider chart for student profiles |
| `<GradeDistribution>` | Histogram of grades for a module (tiny, inline) |
| `<CountUpNumber>` | Animated number that counts from 0 to target value |
| `<SlidePanel>` | Right-side slide-in panel for grading detail (alternative to modal and page replacement) |
| `<KeyboardHint>` | Small hint badge showing keyboard shortcuts (Tab, Enter, Esc) |

### Spacing and Sizing Recommendations

1. **Stat cards**: Standardize on `<StatsGrid columns={4}>` for dashboards, `<StatsGrid columns={3}>` for detail pages. Never use a raw `<Flex>` of StatCards (as in GradeEntryPage).

2. **Card padding**: Standardize on `<CardContent>` which provides consistent internal padding. Several pages set padding via `className="p-3"` or `className="p-4"` directly on `<Card>` -- use `<CardContent>` instead.

3. **Page max-width**: For form pages, `max-w-3xl mx-auto` (as in StudentForm) is correct. For dashboards and list pages, use full width. For detail pages, consider `max-w-5xl` for readability.

4. **Section spacing**: Standardize on `gap={6}` between major page sections (Stats -> Content -> Actions) and `gap={4}` within card content.

5. **Button sizing**: Primary actions use default size. Secondary/filter actions use `size="sm"`. This is mostly followed but should be enforced.

---

## 6. Priority Implementation Roadmap

### Phase 1: Fix Critical Issues (1-2 days)
- P1: Replace raw HTML in DropoutDashboard
- P3: Fix broken CSS `bg-[var(--dash-*-bg)]0` everywhere (search-and-replace `bg)]0` with `bg)]`)
- P4: Wrap PedagogicalAnalytics in `<Page>`

### Phase 2: Structural Improvements (3-5 days)
- P2: Convert EpitechGradingModal to route-based page
- P5: Add `animate-fade-in` to all tab panel content
- P6: Refactor StudentForm to use `<FormPage>`
- P9: Add URL routing for grade entry student selection
- P10: Replace `<LoadingState>` with `<Skeleton>` layouts

### Phase 3: Dashboard Enhancement (2-3 days)
- P7: Enrich PedagogyDashboard with today's schedule, action stream, trend sparklines
- P8: Group StudentProfile tabs from 10 to 4-5

### Phase 4: Polish Pass (3-5 days)
- Add entry animations to all stat cards and tab panels
- Replace custom charts with library components (P11, P12)
- Fix all EntityLink violations (P18, P19)
- Fix back navigation consistency (P13)
- Sync all filter/search state to URL (P14, P22)
- Remove console.logs (P21)
- Fill empty tab placeholders (P16, P17)

### Phase 5: Dream Features (2-4 weeks)
- Attendance heatmap component
- Competency radar chart
- Keyboard-first grading flow
- Dashboard morning briefing redesign
- Slide panel for grading detail
- Count-up number animations
- Skeleton loading for all pages

---

*This audit was prepared with the conviction that educational software deserves the same design rigor as the best consumer products. The people using this tool dedicate their careers to teaching. They deserve a tool that respects their time and brings them clarity.*
