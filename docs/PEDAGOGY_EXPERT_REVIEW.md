# Pedagogy Module Expert Review

**Date**: 2026-03-24
**Reviewer**: Pedagogical Systems Consultant
**Scope**: Full analysis of `src/pages/pedagogy/` and related modules

---

## Part 1: What a World-Class Pedagogy App Needs

### The Essential Screens (in priority order)

1. **Daily Operations View** -- "What do I need to do right now?" A single screen that aggregates today's sessions, pending attendance, grades to enter, students with alerts, and upcoming deadlines. This is the #1 screen a pedagogical coordinator opens every morning.

2. **Class Roster with Live Health Indicators** -- Not a generic student list, but a per-promotion view where each student row shows attendance trend (last 7 days), current GPA trajectory (up/down/stable), payment status, and any active alerts. This is the "cockpit" view.

3. **Batch Grade Entry** -- A spreadsheet-like screen where a teacher can enter grades for 30 students in under 3 minutes. Tab between cells, auto-save, immediate average recalculation. No navigating to individual student pages.

4. **Instant Attendance** -- One-tap attendance for all students in a session. The screen should show students, the teacher taps P/A/R, done in 30 seconds. No calendars, no filters needed for the daily use case.

5. **Student 360 Profile** -- Everything about one student on one page: academic record, attendance history, financial status, behavioral notes, competency progression. The teacher should never need to navigate elsewhere.

6. **Curriculum Map** -- A visual tree showing cursus > modules > phases > competencies. At a glance, a program director should see how the curriculum fits together, where there are gaps, and which modules are running.

7. **Analytics Dashboard** -- Actionable metrics only. Not "how many students exist" but "which students dropped below 70% attendance this week," "which modules have failure rates above 30%," "which promotions are behind schedule."

### What Teachers and Admins Need at a Glance

**Teachers need:**
- Which students are absent today (not historically -- TODAY)
- Which grades are pending (modules where grading is incomplete)
- Student alerts (attendance dropping, grade declining)
- Their schedule for the day/week

**Admins/coordinators need:**
- Promotion health overview (attendance rates, average GPA, at-risk count)
- Incomplete data (missing grades, unrecorded attendance days)
- Financial red flags (unpaid students still active)
- Council decisions pending

### What Is Noise and Should Be Hidden

- **Total student count** on the main dashboard -- this number changes rarely and is not actionable
- **Module count** -- static information, not useful daily
- **Detailed financial breakdowns** on the pedagogy dashboard (this belongs in Finance)
- **Full grading scale display** during grade entry -- show only when editing the module config
- **Export buttons** prominent in the header -- exports are a secondary action, not a primary one

---

## Part 2: Current App Review

### Grades: Rating 5/10

**What works:**
- The dual view (by module / by student) on `Grades.jsx` is structurally sound
- Competency-based grading (`CompetencyGradeEntryPage.jsx`) is well-modeled with activity-to-competency mapping
- The `EpitechGradingModal.jsx` handles the Epitech-specific criteria/moulinette model correctly
- Student grade transcript page (`StudentGradesPage.jsx`) is clean

**Critical problems:**

1. **Grading is student-by-student, not batch.** In `GradeEntryPage.jsx`, when a module has a grading scale, the teacher must click each student individually, enter grades on a detail screen, save, go back, click the next student. For 30 students with 4 criteria each, this is 30 click-enter-save-back cycles. A teacher will abandon this after 5 students. The non-grading-scale path (simple number input inline) is acceptable, but the grading-scale path -- which is the more common case for Epitech -- is painfully slow.

2. **No auto-save or draft state.** If the teacher enters 25 grades and the browser crashes, all 25 are lost. There is no periodic save, no local persistence, no "draft" status.

3. **No grade validation workflow.** Grades go straight to "validated" status. In any serious school, grades should be: Draft > Submitted > Reviewed > Published. Teachers enter, coordinators validate, then students see them. Currently there is no review step.

4. **Missing: bulk import.** Many Epitech activities are auto-graded (moulinette). There is no way to import a CSV of grades from an external tool.

5. **The `EpitechActivitiesGrading.jsx` is three levels of drill-down** (modules list > activities list > students list > modal). Four screens to reach one student's grade. This is too deep. Module + activity selection could be combined into one screen.

**Can a teacher grade 30 students in under 5 min?** No. Simple numeric grades: maybe 8-10 min (the inline input works). Competency/criteria grades: 30+ min (one student at a time). The Epitech-specific path is even slower (4 navigation levels + modal).

### Attendance: Rating 7/10

**What works:**
- The `Attendance.jsx` is well-designed with P/A/R/J status buttons per student
- Weekly calendar view is excellent -- 5 days visible, click to cycle status
- Monthly single-student view is useful for individual follow-up
- Visual feedback (green/red/amber) is immediate and clear
- Large touch targets (w-12/h-12 buttons) -- good for tablet use in a classroom

**Problems:**

1. **Promotion selection is required first** but is not pre-selected. If a teacher teaches one promotion, they should never have to select it. The app should default to the most relevant promotion based on the user's role/assignment.

2. **No "mark all present" button.** The most common action in any attendance system is "everyone is present except 2 people." Yet the UI requires clicking P for every single student individually. A "Mark all P" button with an undo/edit for exceptions would cut attendance time from 2 minutes to 10 seconds.

3. **No session-level attendance.** Attendance is date-based, not session-based. Epitech students may have multiple sessions per day. The system records one status per student per day, which loses granularity. A student could be present in the morning and absent in the afternoon -- the current model cannot capture this.

4. **Perdiem calculation is not visible in the main attendance screen.** The perdiem system (daily allowance tied to presence) is mentioned in the docs but there is no visible perdiem counter or summary on the attendance page. Teachers and students should see the financial impact of absences in real-time.

**Can attendance be taken in 30 seconds?** Close, but not quite. With promotion pre-selection fixed and a "mark all present" button added, it could be. Currently: ~90 seconds for a class of 25 (select promotion, scroll, click each student).

### Modules: Rating 6/10

**What works:**
- `ModulesDataset.jsx` uses the Dataset framework (config-driven, searchable)
- `ModuleDetail.jsx` shows good metadata (credits, hours, grades, enrolled students)
- Module form (`ModuleFormTabs.jsx`) has comprehensive tabs for phases, grading schema, competency targets
- Cursus management exists and links modules to programs
- `CursusDetail.jsx` provides a good view of modules within a cursus

**Problems:**

1. **No curriculum overview.** There is no single screen showing the full academic program as a structured tree: Year 1 > Semester 1 > Module A, Module B. The cursus detail page shows a flat list. A program director cannot see at a glance how the 3-year Bachelor program is structured across semesters.

2. **Module setup is complex but not guided.** Creating a module with phases, grading schemas, competency weights, and recurrence settings requires filling in 5+ tabs. There is no wizard, no templates for common module types (e.g., "Standard Epitech Project" = 3 phases + moulinette + defense + 4 competencies). A teacher setting up a new module needs 15-20 minutes.

3. **Module status lifecycle is unclear.** Modules can be "upcoming," "active," or "completed," but there is no visual indicator of whether a module is ready to start (has all prerequisites configured: schedule, room, teacher assigned, grading schema defined). A module could be "active" but have no grading criteria -- the system does not warn about this.

4. **No module duplication from previous year.** The `DuplicateModuleModal` exists but is not prominent. The primary workflow for a new academic year should be: "Copy last year's cursus structure, adjust dates, keep grading schemas." This should be a first-class action at the cursus level.

### Planning: Rating 5/10

**What works:**
- Template editor for retro-planning is well-structured
- Gantt chart visualization exists
- Kanban board with drag-and-drop status changes
- Planning events have proper status lifecycle (draft > tentative > confirmed > completed)
- Bulk shift modal for moving dates

**Problems:**

1. **The planning system is disconnected from the academic calendar.** There is no view showing "Week 12: Module A has Phase 3 deadline, Module B has defense, Module C starts." The Gantt and Kanban views show one project at a time. A coordinator managing 8 modules simultaneously has no unified timeline.

2. **No teacher schedule view.** There is no "Teacher X is teaching sessions A, B, C this week" view. This is essential for workload management and conflict detection.

3. **Room conflicts are not detected.** The planning system does not check if a room is double-booked when creating events. This is a basic scheduling requirement.

4. **Template-to-instance workflow is unclear.** Templates exist, but the path from "I have a template" to "This template is applied to Promotion TEK3 starting Sept 1" requires manual intervention. Templates should auto-generate planning events when applied to a promotion with a start date.

5. **The Gantt chart is read-only.** Tasks cannot be resized or dragged on the Gantt. It is a visualization tool, not a planning tool. Modern project management UX allows direct manipulation on the Gantt.

### Student Profiles: Rating 8/10

**What works:**
- `StudentProfile.jsx` is comprehensive: identity, academic progress, competencies, financial status, status history
- Tab system covers: Overview, Grades, Comments, Sanctions, TIG, Decisions, Convocations, Alerts, Tracking, Communication -- this is exceptionally thorough
- `PedagogicalRecord.jsx` provides deep analytical view
- Status change history with reasons and who changed it
- Competency aggregation across modules (score per competency, validation count)
- Integration with Epitech Intranet and Sauron (external links)
- Quick stats: GPA, attendance rate, credits, promotion -- all visible at the top

**Problems:**

1. **Too many tabs.** 10 tabs is overwhelming. "Comments," "Sanctions," "TIG," "Decisions," "Convocations" could be merged into a single "Disciplinary & Follow-up" tab with sections. "Alerts" and "Tracking" could be merged into "Monitoring."

2. **No timeline view.** The most powerful thing for a teacher looking at a student is a chronological timeline: "Jan 15: absent, Jan 18: grade 8/20 in Module X, Jan 20: meeting with counselor, Jan 25: warning issued." Currently, each data type is in a separate tab. A unified timeline would reveal patterns instantly.

3. **Missing: peer comparison.** The profile shows a student's GPA but not where they stand relative to their promotion. "GPA 12.5" means nothing without context. "GPA 12.5 -- rank 15/30 -- above average" is actionable.

4. **Attendance data is not on the profile.** There is attendance rate as a number, but no attendance calendar or recent attendance pattern visible on the Overview tab. A teacher should see at a glance "this student missed 3 of the last 5 days."

### Dashboard: Rating 4/10

**What works:**
- Shows 4 stat cards (students, attendance, promotions, modules)
- Lists top promotions with attendance rates
- Shows students to watch (low attendance or low GPA)

**Critical problems:**

1. **It does not answer "what needs my attention today."** There are no deadlines, no pending actions, no "grades due this week," no "students absent today," no "council meeting tomorrow." It is a summary dashboard, not an operations dashboard.

2. **"Students to watch" is passive.** It shows a list, but suggests no action. It should say: "3 students have been absent for 3+ consecutive days -- send alert?" or "5 students dropped below 10 GPA this month -- schedule review meeting?" Each item should have a one-click action.

3. **No time-based context.** The dashboard shows the same thing on Monday morning and Friday afternoon. It should adapt: Monday shows the week ahead, Friday shows the week in review.

4. **Dropout Dashboard (`DropoutDashboard.jsx`) is separate.** This is the most critical pedagogical tool -- dropout risk scoring -- and it is buried as a separate page instead of being front-and-center on the main dashboard. The highest-risk students should be visible immediately.

5. **No "recently graded" or "recently updated" feed.** The dashboard does not tell you what changed. A coordinator wants to know: "Teacher X published grades for Module Y yesterday," "Student Z's status changed to suspended."

### Analytics: Rating 6/10

**What works:**
- `PedagogicalAnalytics.jsx` has comprehensive filters (year, section, program, status, gender, city, etc.)
- Evolution charts showing trends over time
- Student list with export capability
- Advanced filter panel for drill-down

**Problems:**

1. **Too many filters, not enough insights.** The analytics page is a data exploration tool, not a decision-support tool. A coordinator should not have to configure 8 filters to find out "which promotions are struggling." The page should open with pre-built insights: "Top 3 at-risk promotions," "Modules with highest failure rates," "Attendance trend (declining)."

2. **No benchmarking.** There is no comparison: this year vs last year, this promotion vs others, this campus vs target. Numbers without context are not insights.

3. **No export of actionable reports.** Exporting raw student lists is not what a pedagogical committee needs. They need: "Semester report for TEK3: 25 students, average GPA 12.3, 3 at-risk, 2 excluded, attendance 78%." Formatted, printable, ready for a council meeting.

4. **Predictive analytics are absent.** The dropout scoring exists but is not integrated into the main analytics. The system should predict: "Based on current trends, 4 students in TEK3 are likely to fail this semester" with recommended interventions.

---

## Part 3: Top 10 Recommendations

### 1. Build a Batch Grade Entry Spreadsheet

**What to do:** Replace the one-student-at-a-time grading flow with a spreadsheet-like grid. Rows = students, columns = grading criteria. Tab between cells. Auto-calculate final grade as criteria are filled. Save-all with one click. Support keyboard-only entry.

**Why it matters:** Grade entry is the single most time-consuming repetitive task for teachers. The current flow requires 4+ clicks per student. With 30 students and 4 criteria, that is 120+ clicks plus navigation time. A spreadsheet reduces this to 120 Tab keypresses with zero navigation.

**Expected impact:** Grade entry time drops from 30+ minutes to under 5 minutes. Teacher satisfaction with the tool increases dramatically. This alone determines whether teachers adopt or reject the platform.

### 2. Add "Mark All Present" + Exceptions for Attendance

**What to do:** Add a single button at the top of the attendance list: "Tous presents." This marks all students as P. Then the teacher only needs to tap the 1-3 students who are absent or late. Also: auto-select the most relevant promotion based on the logged-in teacher's assignments and today's schedule.

**Why it matters:** In a typical class, 90%+ of students are present. The current UI treats presence and absence as equally likely, requiring the same effort to record each. The real workflow is: "everyone's here except Ahmed and Fatou."

**Expected impact:** Attendance recording drops from ~90 seconds to under 15 seconds. This means teachers will actually record attendance consistently rather than skipping it when they are busy.

### 3. Replace the Dashboard with an Operations Center

**What to do:** Redesign the pedagogy dashboard as a "Today" view:
- **Top section:** "Today's sessions" (from planning), with quick-access to attendance for each session
- **Left column:** "Needs your attention" -- students with 3+ consecutive absences, grades overdue, pending council decisions, unread alerts
- **Right column:** "This week" -- upcoming deadlines, sessions, evaluations
- **Bottom:** Quick links to most-used actions (record attendance, enter grades, view at-risk students)

Merge the dropout scoring top-level alerts (critical/red students) directly into this view.

**Why it matters:** The dashboard is the landing page. If it does not answer "what do I do now?", users bypass it and navigate directly to sub-pages, losing the overview benefit entirely.

**Expected impact:** Coordinators stop maintaining parallel to-do lists in spreadsheets. The platform becomes the single source of truth for daily operations.

### 4. Add a Unified Student Timeline

**What to do:** On the student profile, add a "Timeline" tab (or replace the Overview tab) that shows all events in chronological order: attendance records, grades received, comments posted, sanctions issued, meetings held, status changes, alerts triggered. Each entry is one line with a date, type icon, and summary. Filter by type.

**Why it matters:** Pedagogical follow-up is about patterns over time. A student who was absent Monday, got a 6/20 on Tuesday, and was sanctioned on Wednesday tells a story that is invisible when these facts are in three separate tabs. A timeline makes patterns obvious instantly.

**Expected impact:** Teachers identify struggling students 2-3 weeks earlier. Council meetings are more productive because the student's full story is visible in one scroll.

### 5. Add a Curriculum Map View

**What to do:** Create a visual tree/matrix view at the cursus level showing:
- Rows: semesters (or years)
- Columns: module categories (cours, projet, stage, etc.)
- Cells: individual modules with credit count, status badge, and completion indicator
- Click any module to drill down to its detail

Add a "Copy cursus structure to new academic year" first-class action.

**Why it matters:** Program directors need to see the entire 3-year or 5-year program structure at once. Currently, they must click into each cursus, then each module. There is no bird's-eye view of whether the curriculum has gaps (e.g., no project modules in semester 3) or overloads (e.g., 40 credits in one semester).

**Expected impact:** Curriculum planning time drops from days to hours. Structural problems (missing modules, unbalanced semesters) are caught before the year starts.

### 6. Add Session-Level Attendance (Not Just Daily)

**What to do:** Link attendance records to planning events (sessions), not just dates. When a teacher opens attendance, the system shows the specific session (e.g., "Module C++ -- Session 5 -- 14h-17h"). Multiple sessions per day each get their own attendance record.

**Why it matters:** Epitech's pedagogy is project-based with multiple sessions daily. A student present for their morning project session but absent for afternoon mentoring is currently recorded as either fully present or fully absent. This misrepresents reality and breaks perdiem calculations.

**Expected impact:** Attendance data accuracy improves significantly. Perdiem calculations become correct. Students cannot dispute inaccurate attendance records.

### 7. Consolidate Student Profile Tabs (10 to 5)

**What to do:** Merge the 10 current tabs into 5:
1. **Overview** -- keep as-is but add recent attendance calendar and peer comparison rank
2. **Academics** -- grades + competency progression (merged, already related)
3. **Follow-up** -- comments + alerts + tracking + communication (all are "interactions about this student")
4. **Discipline** -- sanctions + TIG + convocations + decisions (all are "formal actions")
5. **Timeline** -- new unified chronological view (see recommendation #4)

**Why it matters:** 10 tabs create decision paralysis. A teacher looking for information about a student's behavior must guess: is it in "Comments," "Sanctions," "Alerts," or "Tracking"? Fewer, wider tabs reduce cognitive load and search time.

**Expected impact:** Time to find specific student information drops by 50%. New staff learn the system faster.

### 8. Add Grade Validation Workflow

**What to do:** Implement a grade lifecycle: Draft > Submitted > Validated > Published.
- Teachers enter grades (Draft)
- Teacher clicks "Submit for review" (Submitted)
- Coordinator reviews and validates (Validated)
- Grades become visible to students (Published)

Add a "Pending validations" section to the coordinator's dashboard.

**Why it matters:** In any accredited school, grades must be reviewed before being communicated to students. The current system goes straight to "validated" which means there is no quality control. A teacher could enter a grade of 200/20 and it would immediately be saved. Grade disputes become difficult to resolve without an audit trail.

**Expected impact:** Grade errors decrease. Accreditation requirements are met. Coordinators have a clear workflow for end-of-semester grade review.

### 9. Add Pre-Built Analytics Insights

**What to do:** Replace the current filter-heavy analytics page with a set of pre-built insight cards:
- "Promotions at risk" (attendance below threshold, failure rate above threshold)
- "Modules with highest failure rates" (top 5, with trend vs last period)
- "Students requiring intervention" (new alerts this week, unaddressed alerts)
- "Semester progress" (% of modules completed, % of grades entered)
- "Year-over-year comparison" for any metric

Each insight card links to a filtered drill-down view. Keep the advanced filter panel for power users, but make it secondary.

**Why it matters:** 90% of analytics use is answering the same 5 questions. Making users configure filters each time to answer recurring questions is poor UX. Pre-built insights serve as a "news feed" of what matters.

**Expected impact:** Analytics page usage increases 3-5x. Data-driven decisions become routine rather than requiring a "let me pull the numbers" exercise.

### 10. Build a Teacher Workload & Schedule View

**What to do:** Create a per-teacher view showing:
- Weekly schedule (sessions they teach)
- Modules assigned with grading status (grades entered / grades pending)
- Student groups they supervise
- Workload summary (hours taught this month, upcoming evaluations to grade)

Also add conflict detection: if two sessions overlap for the same teacher or same room, flag it.

**Why it matters:** The current system has no teacher-centric view. Everything is organized by module or by promotion. But teachers think in terms of "my week": what do I teach, what do I need to grade, which students do I supervise? Without this view, teachers rely on external tools (Google Calendar, spreadsheets) for their own planning.

**Expected impact:** Teacher self-organization improves. Scheduling conflicts are caught before they happen. Workload imbalances across teachers become visible to coordinators.

---

## Part 4: Information Architecture

### What Should Be on the Dashboard vs. Buried in Sub-Pages

**Dashboard (immediate visibility):**
- Today's sessions with attendance quick-access
- Critical student alerts (dropout risk = red)
- Pending actions (grades to validate, attendance to record, council decisions)
- This week's deadlines
- Quick stats: attendance rate trend (up/down arrow), number of at-risk students

**One click away (sub-pages easily accessible from dashboard):**
- Full attendance recording (per session)
- Grade entry (per module)
- Student profile (from any student link)
- Promotion overview

**Buried (accessible but not prominent):**
- Module configuration / cursus setup (done once per year)
- Planning template editing (done once per project)
- Advanced analytics with custom filters
- Settings and integrations
- Historical data and archives

### The 5 Most Common Daily Workflows

| Workflow | Current Steps | Current Time | Ideal Steps | Ideal Time |
|---|---|---|---|---|
| 1. Record attendance for a class | Select Attendance > Select promotion > Scroll to find students > Click P/A/R for each (x25) | ~90 seconds | Dashboard > Click today's session > "All present" > Tap 2 exceptions | ~15 seconds |
| 2. Enter grades for a module (30 students, simple) | Grades > Find module > Click > Enter grade for each student inline > Publish | ~10 min | Grades > Find module > Spreadsheet grid > Tab through cells > Save all | ~3 min |
| 3. Check on a struggling student | Students > Find student > Click > Read Overview tab > Click Grades tab > Click Attendance tab > Click Alerts tab | ~3 min (4 tab switches) | Dashboard alert > Click student > See Timeline + Overview on one screen | ~30 seconds |
| 4. Prepare for a council meeting | Analytics > Set filters > Export list > Open each student profile > Take notes | ~45 min | Promotion > Council prep view > Auto-generated summary per student > Export formatted report | ~10 min |
| 5. Check promotion health | Dashboard > See stats > Click promotion > See students > Mental arithmetic | ~5 min | Dashboard > Promotion cards with health indicators > Click for details | ~30 seconds |

### Ideal Information Hierarchy

```
PEDAGOGY HOME (Operations Center)
|
+-- Today's Sessions (with attendance shortcuts)
+-- Alerts & Actions Required
+-- At-Risk Students (from dropout scoring)
+-- This Week Overview
|
+-- PROMOTIONS
|   +-- [Promotion Detail]
|       +-- Student Roster (with health indicators)
|       +-- Attendance Summary
|       +-- Grade Overview
|       +-- Council History
|
+-- STUDENTS
|   +-- [Student Profile]
|       +-- Overview (identity + stats + competencies)
|       +-- Academics (grades + progression)
|       +-- Timeline (all events chronologically)
|       +-- Follow-up (comments, tracking, communication)
|       +-- Discipline (sanctions, TIG, decisions)
|
+-- GRADES
|   +-- Batch Entry (spreadsheet view per module)
|   +-- Validation Queue (coordinator only)
|   +-- Student Transcripts
|
+-- ATTENDANCE
|   +-- Session Attendance (today's sessions pre-loaded)
|   +-- Calendar View (weekly/monthly)
|   +-- Perdiem Dashboard
|
+-- CURRICULUM
|   +-- Cursus Map (visual tree)
|   +-- Modules (Dataset view)
|   +-- [Module Detail + Config]
|
+-- PLANNING
|   +-- Unified Calendar (all modules, all promotions)
|   +-- Teacher Schedules
|   +-- Templates
|
+-- ANALYTICS
|   +-- Pre-built Insights
|   +-- Dropout Risk Dashboard
|   +-- Custom Explorer (advanced filters)
|   +-- Reports Generator
|
+-- COUNCILS
|   +-- Class Councils
|   +-- Disciplinary Councils
|   +-- TIG Management
```

---

## Summary

The pedagogy module has a solid foundation. The data models are well-designed (competency-based grading, multi-status attendance, rich student profiles, cursus/module hierarchy). The code quality is consistent, using the design system properly.

**The core weakness is workflow speed.** The system is built around *viewing* data, not *entering* data efficiently. But in a school, 80% of the pedagogical staff's time is spent entering data (grades, attendance, comments, alerts) and only 20% viewing it. The UX prioritizes the 20% at the expense of the 80%.

The three highest-impact changes are:
1. Batch grade entry (spreadsheet)
2. One-tap attendance with "all present" default
3. Operations-focused dashboard replacing the current stats-summary dashboard

These three changes alone would cut daily administrative time by roughly 60% and determine whether pedagogical staff adopts the platform or reverts to spreadsheets.
