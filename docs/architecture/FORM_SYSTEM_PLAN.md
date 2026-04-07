# Form Builder System — Project Plan

**Milestone**: Form Builder System
**Target**: 2026-05-01
**Status**: Planning
**Epic Owner**: PM

---

## Overview

Replace hard-coded forms and planned Formbricks dependency with a **native, world-class form builder system**. The system powers inscription forms, quizzes, surveys across all portals.

### Goals
1. Visual form builder (admin) — drag & drop, field types, sections, conditional logic
2. Beautiful form renderer (Typeform-style multi-step UX) for portals
3. Rebuild candidate inscription form using the new system
4. Refactor quiz/QCM to share form infrastructure (timer, scoring extensions)
5. Survey system deployable on all portals (students, parents, partners, candidates)
6. Full backend (form schema storage, response collection, analytics)
7. Wire automation "Formulaire soumis" trigger to real form submissions

### Current State
| Component | Location | Status |
|-----------|----------|--------|
| Admission Form | `src/pages/shared/admission-form/AdmissionForm.jsx` | Hard-coded fields |
| Form Constants | `src/pages/shared/admission-form/admissionFormConstants.js` | Static field definitions |
| Quiz Component | `src/pages/shared/admission-form/CandidateQuizTaker.jsx` | Separate system |
| Quiz Hook | `src/pages/shared/admission-form/useQuizSession.js` | Quiz-specific logic |
| Forms Store | `src/store/formsStore.js` | Basic metadata only |
| Server Form Model | `server/src/models/Form.js` | Minimal (surveyId, title, context) |
| Server Quiz Model | `server/src/models/Quiz.js` | Separate from forms |
| FormResponse Model | `server/src/models/FormResponse.js` | Reusable |
| Automation Trigger | `src/services/automations.js` | FORM_SUBMITTED exists, no real wiring |
| Portals | `src/pages/portals/` | Candidate, Student, Parent (no Partner) |

---

## Issues (10 total)

### Phase 1 — Foundation (P0)

#### 1. [ARCHITECT] Design form system data model and architecture
- **Role**: `role/architect` | **Priority**: P0 | **Type**: feature | **Module**: forms
- **Description**: Design the complete architecture — form schema, field types, conditional logic, quiz/survey extensions, API contract, migration strategy.
- **Acceptance Criteria**:
  - [ ] Document Form schema (MongoDB) supporting all field types
  - [ ] Define field types catalog: text, email, phone, date, select, multiselect, checkbox, radio, file upload, rating, scale, textarea, number, address, signature
  - [ ] Design conditional logic (show/hide based on answers)
  - [ ] Design multi-step/page support with progress tracking
  - [ ] Design quiz extensions (timer, scoring, randomization, pass/fail)
  - [ ] Design survey extensions (trigger rules, portal targeting, frequency caps)
  - [ ] Define API contract (CRUD forms, submit responses, analytics)
  - [ ] Plan migration from AdmissionForm → dynamic form
  - [ ] Plan migration from Quiz model → unified form
  - [ ] Document in `docs/architecture/FORM_SYSTEM.md`
- **Blocks**: All other issues
- **Files**: `docs/architecture/FORM_SYSTEM.md`, `server/src/models/Form.js`, `server/src/models/Quiz.js`

#### 2. [DESIGNER] Design form builder and form renderer UX
- **Role**: `role/designer` | **Priority**: P0 | **Type**: feature | **Module**: forms
- **Description**: Design world-class UX for builder (admin) and renderer (portals).
- **Acceptance Criteria**:
  - [ ] Form Builder wireframes (drag & drop, field palette, config panel, canvas)
  - [ ] Form Renderer wireframes — Typeform-style + classic mode
  - [ ] Quiz renderer variant (timer, progress, score reveal)
  - [ ] Survey popup/slide-in variant
  - [ ] Field type visual catalog (builder + renderer)
  - [ ] Mobile responsive layouts
  - [ ] Follows Zeno design system (Tailwind, dark sidebar, white content)
  - [ ] Uses existing UI library components
- **Blocked by**: #1 (for field type catalog)
- **Blocks**: #4, #5
- **Inspiration**: Typeform, Tally.so, Formbricks, Google Forms

---

### Phase 2 — Core Implementation (P1)

#### 3. [BACKEND] Implement form system API and data models
- **Role**: `role/backend` | **Priority**: P1 | **Type**: feature | **Module**: forms
- **Description**: Backend: MongoDB models, REST API, validation logic.
- **Acceptance Criteria**:
  - [ ] Form model redesigned with full schema storage (fields, validations, conditional logic, pages)
  - [ ] Quiz extensions in Form model (duration, passingScore, randomization, correctAnswers)
  - [ ] Survey extensions (triggerRules, targetPortals, frequencyCap)
  - [ ] FormResponse model extended (structured answers, quiz scoring, partial completion)
  - [ ] API: `GET/POST/PUT/DELETE /forms`, `POST /forms/:id/publish`, `POST /forms/:id/duplicate`
  - [ ] API: `POST /forms/:id/responses`, `GET /forms/:id/responses`, `GET /forms/:id/analytics`
  - [ ] API: `GET /forms/:id/quiz/start` (shuffle, timer)
  - [ ] Server-side field validation matching schema
  - [ ] File upload fields via MinIO
  - [ ] Quiz scoring logic on server
- **Blocked by**: #1
- **Blocks**: #4, #5, #6, #7, #8, #9
- **Files**: `server/src/models/Form.js`, `server/src/models/Quiz.js`, `server/src/models/FormResponse.js`, `server/src/routes/forms.js`, `server/src/routes/quizzes.js`

#### 4. [FULLSTACK] Build visual form builder (admin)
- **Role**: `role/fullstack` | **Priority**: P1 | **Type**: feature | **Module**: forms
- **Description**: Admin-facing visual form builder interface.
- **Acceptance Criteria**:
  - [ ] Field Palette sidebar (draggable field types by category)
  - [ ] Canvas with drag & drop reordering and live preview
  - [ ] Field Config Panel (label, placeholder, validations, conditional logic, options)
  - [ ] Form Settings (title, description, context, target roles)
  - [ ] Mode toggles: Standard / Quiz / Survey with mode-specific settings
  - [ ] Multi-page management
  - [ ] Actions: save draft, publish, preview, duplicate, archive
  - [ ] Dataset list page (`/app/forms`) with status, responses count, type badges
  - [ ] Routes: `/app/forms`, `/app/forms/new`, `/app/forms/:id/edit`
- **Blocked by**: #1, #2, #3
- **Blocks**: #6
- **Files**: `src/pages/forms/`, `src/config/datasets/forms.config.js`, `src/config/routes.js`, `src/config/entities.js`, `src/components/Layout/Sidebar.jsx`

#### 5. [FULLSTACK] Build form renderer engine for portals
- **Role**: `role/fullstack` | **Priority**: P1 | **Type**: feature | **Module**: forms, core
- **Description**: Universal form renderer component for all portals.
- **Acceptance Criteria**:
  - [ ] `<FormRenderer formId="..." mode="typeform|classic" onComplete={fn} />`
  - [ ] All field type components (Text, Email, Phone, Number, Date, Select, MultiSelect, Radio, Checkbox, FileUpload, Rating, Scale, Signature, Address, Textarea)
  - [ ] Typeform mode: one-question-at-a-time with smooth transitions
  - [ ] Classic mode: all fields visible
  - [ ] Progress bar / step indicator
  - [ ] Keyboard navigation (Enter to advance)
  - [ ] Client-side validation matching schema
  - [ ] Conditional show/hide
  - [ ] Multi-page navigation
  - [ ] Auto-save partial responses
  - [ ] Quiz mode: timer, question navigation, auto-submit, score reveal
  - [ ] Survey mode: popup/slide-in, dismiss, remind later
  - [ ] Mobile-first responsive
  - [ ] Accessible (WCAG 2.1 AA, keyboard nav, ARIA)
- **Blocked by**: #1, #2, #3
- **Blocks**: #6, #7, #8
- **Files**: `src/components/forms/FormRenderer.jsx`, `src/components/forms/fields/`, `src/hooks/useFormSession.js`

#### 6. [FULLSTACK] Migrate candidate inscription form to form system
- **Role**: `role/fullstack` | **Priority**: P1 | **Type**: refactor | **Module**: forms, admissions
- **Description**: Replace hard-coded AdmissionForm with dynamic form from builder.
- **Acceptance Criteria**:
  - [ ] Create default "Formulaire de préinscription" via builder or seed script
  - [ ] All current fields migrated (Identité, Scolarité, Projet, Referents)
  - [ ] CandidatePortal uses `<FormRenderer>` for inscription step
  - [ ] `useCandidatePortal.js` fetches form by context ("admission")
  - [ ] Submission maps form fields → candidate document fields
  - [ ] Pre-fill form with existing candidate data (edit mode)
  - [ ] Remove/deprecate `AdmissionForm.jsx` and `admissionFormConstants.js`
- **Blocked by**: #3, #4, #5
- **Files**: `src/pages/portals/CandidatePortal.jsx`, `src/pages/shared/admission-form/`, `src/hooks/useCandidatePortal.js`

#### 7. [FULLSTACK] Refactor quiz/QCM system to use form engine
- **Role**: `role/fullstack` | **Priority**: P1 | **Type**: refactor | **Module**: forms, admissions
- **Description**: Quizzes become forms with quiz mode enabled.
- **Acceptance Criteria**:
  - [ ] Quizzes created via form builder with quiz mode toggle
  - [ ] Quiz fields: single-choice, multiple-choice with correct answer marking
  - [ ] Quiz settings: duration, passingScore, randomize, showAnswers, maxAttempts
  - [ ] `CandidateQuizTaker.jsx` replaced by `<FormRenderer mode="quiz" />`
  - [ ] Timer, auto-submit, scoring in FormRenderer quiz mode
  - [ ] Results screen (score, pass/fail, correct answers)
  - [ ] Migration script: Quiz documents → Form documents
  - [ ] CandidatePortal quiz steps updated
  - [ ] Quizzes appear in form list with "Quiz" badge
- **Blocked by**: #3, #5
- **Files**: `src/pages/shared/admission-form/CandidateQuizTaker.jsx`, `src/pages/shared/admission-form/useQuizSession.js`, `src/pages/portals/CandidatePortal.jsx`, `server/src/models/Quiz.js`

---

### Phase 3 — Extensions (P2)

#### 8. [FULLSTACK] Implement survey system for portals
- **Role**: `role/fullstack` | **Priority**: P2 | **Type**: feature | **Module**: forms, core
- **Description**: Surveys that pop up on portal pages (feedback, satisfaction, NPS).
- **Acceptance Criteria**:
  - [ ] Survey creation via form builder with survey mode
  - [ ] Target portals: candidate, student, parent, partner, all
  - [ ] Trigger rules: on login, after N days, after action, manual
  - [ ] Frequency cap: once, daily, weekly, monthly, per-session
  - [ ] Schedule: start/end date, active hours
  - [ ] `<SurveyTrigger>` component wrapping portal layouts
  - [ ] Slide-in popup (non-intrusive) + full-screen option
  - [ ] "Remind me later" / "Don't show again"
  - [ ] Anonymous submission option
  - [ ] Survey management dashboard (active/inactive, response rates)
- **Blocked by**: #3, #4, #5
- **Files**: `src/components/forms/SurveyTrigger.jsx`, `src/components/forms/SurveyPopup.jsx`, all portal pages

#### 9. [BACKEND] Wire form submissions to automation triggers
- **Role**: `role/backend` | **Priority**: P2 | **Type**: feature | **Module**: forms, core
- **Description**: Connect form submissions to automation "Formulaire soumis" trigger.
- **Acceptance Criteria**:
  - [ ] `form_submitted` event emitted on `POST /forms/:id/responses`
  - [ ] Automation engine matches triggers by formId
  - [ ] Context variables: {formTitle}, {formId}, {firstName}, {lastName}, {email}, response fields
  - [ ] Trigger config uses select dropdown (lists published forms) instead of text input
- **Blocked by**: #3
- **Files**: `server/src/routes/forms.js`, `server/src/services/automationEngine.js`, `src/pages/marketing/automations/TriggerConfig.jsx`

---

### Phase 4 — Quality (P1)

#### 10. [QA] Test form system end-to-end
- **Role**: `role/qa` | **Priority**: P1 | **Type**: test | **Module**: forms
- **Description**: Comprehensive testing of all form system components.
- **Acceptance Criteria**:
  - [ ] Form builder: all field types, drag & drop, validations, conditional logic, modes
  - [ ] Form renderer: all fields, Typeform + classic modes, validation, conditional, multi-page
  - [ ] Quiz mode: timer, auto-submit, scoring, randomization, results
  - [ ] Survey: triggers, frequency caps, dismiss, anonymous
  - [ ] Migration: admission form fields, quiz data, candidate data integrity
  - [ ] Automation: form submission triggers, context variables, email flow
  - [ ] Mobile responsive
  - [ ] Accessibility (keyboard, screen reader)
  - [ ] Performance (form load < 500ms)
- **Blocked by**: #3–#9

---

## Dependency Graph

```
#1 Architecture (P0)
├── #2 UX Design (P0)
│   ├── #4 Form Builder UI (P1)
│   └── #5 Form Renderer (P1)
├── #3 Backend API (P1)
│   ├── #4 Form Builder UI (P1)
│   ├── #5 Form Renderer (P1)
│   │   ├── #6 Migrate Inscription (P1)
│   │   ├── #7 Refactor Quiz (P1)
│   │   └── #8 Survey System (P2)
│   └── #9 Automation Wiring (P2)
└── #10 QA Testing (P1) — after all implementation
```

## Sprint Suggestion

**Sprint 1 (2 weeks)**: #1 Architecture + #2 UX Design
**Sprint 2 (2 weeks)**: #3 Backend API + #4 Form Builder (start)
**Sprint 3 (2 weeks)**: #4 Form Builder (finish) + #5 Form Renderer
**Sprint 4 (2 weeks)**: #6 Migrate Inscription + #7 Refactor Quiz
**Sprint 5 (1 week)**: #8 Survey + #9 Automation Wiring
**Sprint 6 (1 week)**: #10 QA + bug fixes

**Total estimated duration**: ~10 weeks

---

## GitHub Issues Status

⚠️ **Issues are disabled on `EpitechAfrik/Zeno`**. A repo admin needs to enable them in **Settings > General > Features > Issues**. Once enabled, run the PM agent again to create all issues from this plan.
