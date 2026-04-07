# Missing Features & Roadmap

**Last Updated**: March 15, 2026
**Source**: FEATURE_INVENTORY.csv + TODO.md consolidation
**Platform Completion**: ~92% (210 implemented / 245 total active features)

---

## Overview

| Status | Count | Description |
|--------|-------|-------------|
| **Not Started** | ~35 features | Modules to build |
| **Partial** | ~2 features | Incomplete implementation |
| **Deprecated** | 4 features | Removed (Moodle, Formbricks, Coderbyte, Airtable) |

---

## HIGH PRIORITY

### Notification Center (5 features)
**Status**: Not Started
**Why**: Every module generates events (grades published, payments due, attendance alerts) but users have no way to see them.

- Notification Model (type/recipient/read/link, TTL cleanup)
- Notification Routes (CRUD + mark-read + bulk, SSE or Socket.io for real-time)
- Notification Service (central dispatch — trigger from events, route to email + in-app + push)
- Notification Center UI (bell icon in header, feed with read/unread + filtering)
- Notification Preferences (per-user channel settings: email/in-app/push)

### Shared Planning / Timetable (4 features)
**Status**: Not Started (planning module exists but no shared views)
**Why**: Students/parents/staff need a unified calendar combining all sources.

- Shared planning views visible by role/promotion/team
- Planning visibility controls (show/hide per source)
- Merged calendar view (events + retro-planning + modules in one view)
- Planning sharing API (permissions on events per promotion/team/role)

### Scholarships / Financial Aid (5 features)
**Status**: Not Started
**Why**: Many students receive financial aid but there's no tracking system.

- Scholarship Model (name/amount/type/criteria/students/duration)
- Scholarship Routes (CRUD + assign to students)
- Scholarships Dataset page
- Scholarship Form (create/edit with criteria and duration)
- Student financial aid summary in profile (finance tab integration)

### Email Automation System (Marketing Module)
**Status**: Mockup only — EmailAutomation.jsx shows reference data but no real integration
**Why**: Sarbacane, Resend, and Mailchimp are already integrated for sending. What's missing is the sequence/workflow engine to orchestrate automated campaigns.

- Sequence builder (visual editor: trigger → delay → send → condition → branch)
- Trigger engine (form submitted, score threshold, status change, deadline passed)
- Connect to existing `emailService.js` (Sarbacane/Resend smart routing already works)
- Connect to existing `whatsappService.js` for multi-channel sequences
- Lead scoring engine (accumulate points from tracking events, apply recency)
- Sequence analytics (open/click rates per step, drop-off points)
- Wire up webhook data (Sarbacane + Resend already send open/click/bounce events)

### Admissions — Deadlines & Auto-Relance
**Status**: Not Started (pipeline automations exist but no deadline enforcement)
**Why**: Critical for enrollment conversion — candidates drop off without follow-up.

- Configurable deadlines per pipeline step (48h form, 10 days payment, etc.)
- Payment tracking for first installment (status, amount, deadline)
- Automatic reminders (email/SMS at J-2, J-1)
- Escalation if deadline passed without action
- **Note**: Should use the Email Automation sequence engine once built

---

## MEDIUM PRIORITY

### Staff HR (6 features)
**Status**: Not Started (Teacher model exists, no contracts/leave)

- Staff Dashboard (overview with contracts and leave balances)
- Leave Management (requests + approval workflow + calendar)
- Contract Management (start/end/type/salary, renewal alerts)
- Timesheet tracking (planned vs realized hours, auto-calculation)
- LeaveRequest Model + Contract Model + HR Routes

### Surveys / Feedback (7 features)
**Status**: Not Started (replaces deprecated Formbricks)
**Note**: Consider H5P integration as the quiz/survey engine — open-source, rich question types (MCQ, drag-drop, fill-in-blank), SCORM compatible.

- Survey Builder (visual editor: questions, ratings, text, MCQ)
- Survey Management Dataset
- Survey Results (analytics with charts and export)
- Survey Portal View (student/parent response interface)
- Survey + SurveyResponse Models + Routes
- **H5P integration evaluation** for quiz/assessment capabilities

### Assessment System (replaces Coderbyte)
**Status**: Quizzes module exists (basic), needs enhancement
**Note**: H5P would solve both surveys AND assessments with one engine.

- Evaluate H5P as assessment platform (self-hosted, open-source)
- Integration with admissions pipeline (send test → auto-score → qualify)
- Coding challenges support
- Timed assessments with anti-cheat
- Automatic scoring and result import

### Goodies Management (9 features)
**Status**: Not Started

- Goodies Dashboard, Stock Management, Distribution Tracking
- Distribution History (per-student log), Goodies Catalog, Stock Alerts
- Goodies + GoodiesDistribution Models + Routes

### Maintenance Requests (4 features)
**Status**: Not Started

- Maintenance ticket list (linked to rooms/buildings)
- Maintenance form (room/description/priority/photo)
- MaintenanceTicket Model + Routes

### Student Wellbeing / Counseling (5 features)
**Status**: Not Started

- Counseling session tracking (Dataset)
- Counseling form (student/counselor/notes/follow-up)
- Wellbeing tab in student profile
- CounselingSession Model + Routes

---

## LOW PRIORITY / FUTURE

### KPI Modulaire & Improvement Tracking
- Modular KPI types (rates, checklists, scores, custom statuses)
- Cross-promotion comparison and benchmarking
- External module tracking (intervenant KPIs)
- Student satisfaction surveys (end-of-module auto-send)
- Quality trend analysis and alerts

### Challenges & Gamification Enhancement
**Exists**: Achievements, Badges (basic)
**Missing**: Leaderboard, XP system, Hall of Fame, streaks, auto-announce victories

### Student Projects Enhancement
**Exists**: ProjectsDataset, ProjectForm
**Missing**: Soutenances/defenses, code review, portfolio, jury management

### Enterprise Partnerships
**Exists**: Career module (JobOffers, Alumni)
**Missing**: Partner database, conventions, taxe apprentissage, job dating, matching

### Student Life
**Missing**: Associations (BDE, BDS), clubs, extra-curricular activities, campus services

### Accessibility & Inclusion
**Missing**: Disability accommodations (exam aménagements, accessible rooms), international student support (visa tracking, FLE)

### Integrations
- Google Contacts Sync (People API, bidirectional, smart groups)
- Odoo (CRM/accounting sync — planned)

---

## Deprecated (removed from roadmap)

| Feature | Removed | Replacement |
|---------|---------|-------------|
| Moodle LMS | Feb 2026 | Internal planning + quiz system |
| Formbricks | Feb 2026 | Native survey system (to build) |
| Coderbyte | Feb 2026 | Internal quiz system + H5P (to evaluate) |
| Airtable | Mar 2026 | Native CRM/pipeline |

---

**For detailed feature status**: `docs/FEATURE_INVENTORY.csv`
**For audit backlog**: `docs/architecture/BACKLOG_POST_AUDIT.md`
