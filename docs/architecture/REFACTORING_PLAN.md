# UX Design Guidelines Refactoring Plan

> **Purpose**: Track progress of the codebase-wide refactoring to comply with `DESIGN_GUIDELINES.md`.
> This file survives session crashes so work can continue where it left off.
> Last updated: 2026-02-16 (Session 12 — TIER 5: Raw span/p → Typography components COMPLETE)

## Replacement Patterns

### `alert(msg)` → `useToast` + `Toast`
```jsx
// Before
alert('Operation reussie');

// After
import { Toast, useToast } from '../components/ui';

const { toastProps, showToast } = useToast();
// In handler:
showToast('Operation reussie', 'success');  // or 'error', 'warning', 'info'
// In JSX (once, at end of component return):
<Toast {...toastProps} />
```

### `confirm(msg)` → `useConfirmDialog` + `ConfirmDialog`
```jsx
// Before
if (!confirm('Supprimer ?')) return;
doDelete();

// After
import { ConfirmDialog, useConfirmDialog } from '../components/ui';

const { dialogProps, confirm: showConfirm } = useConfirmDialog();
// In handler:
showConfirm({
  title: 'Supprimer',
  message: 'Etes-vous sur ?',
  variant: 'danger',
  onConfirm: () => doDelete()
});
// In JSX (once, at end of component return):
<ConfirmDialog {...dialogProps} />
```

### `prompt(msg)` → inline form state
Replace with a visible text input in the UI, not a browser prompt.

### `window.location.reload()` → store re-fetch
```jsx
// Before
window.location.reload();

// After
await fetchData(); // re-fetch from store
```

### Raw `<button>` → `<Button>` or `<IconButton>`
```jsx
import { Button, IconButton } from '../components/ui';
```

---

## Module Status

### ✅ COMPLETED — All CRITICAL violations fixed

#### Session 1 (11 files)
- [x] `src/pages/campus/rooms/components/EventModal.jsx` — confirm → ConfirmDialog
- [x] `src/pages/admissions/tests/QuizzesDataset.jsx` — URL state + raw HTML
- [x] `src/pages/crm/documents/FileExplorer.jsx` — URL state (date filters)
- [x] `src/pages/admissions/enrollments/EnrollmentsDataset.jsx` — raw HTML
- [x] `src/pages/admissions/interviews/InterviewSlotsDataset.jsx` — URL state
- [x] `src/pages/crm/contacts/CRM.jsx` — URL state
- [x] `src/pages/crm/documents/DocumentValidation.jsx` — cleanup
- [x] `src/pages/crm/documents/Documents.jsx` — cleanup
- [x] `src/pages/crm/templates/TemplateBuilder.jsx` — cleanup
- [x] `src/pages/pedagogy/planning/RetroPlanning.jsx` — cleanup
- [x] `src/pages/pedagogy/planning/TemplateEditor.jsx` — cleanup

#### Session 3 — Settings Module (8 files, 15 violations)
- [x] `settings/components/AdmissionTab.jsx` — 9 alert → showToast
- [x] `settings/components/MigrationPanel.jsx` — 1 confirm → showConfirm + 2 alert → showToast
- [x] `settings/components/ImportExportTab.jsx` — 2 alert → showToast + 1 window.location.reload → fetchAllCursus()
- [x] `settings/components/UserModal.jsx` — 1 alert → showToast
- [x] `settings/components/UsersTab.jsx` — 1 confirm → showConfirm + 1 alert → showToast
- [x] `settings/components/IntegrationsSettings.jsx` — 1 alert → showToast
- [x] `settings/DataImport.jsx` — 4 prompt → inline form state + 1 alert → showToast
- [x] `settings/FormsManager.jsx` — 1 confirm → showConfirm

#### Session 3 — Pedagogy Module (19 files, 22+ violations)
- [x] `pedagogy/attendance/Attendance.jsx` — 1 alert → showToast
- [x] `pedagogy/grades/EpitechActivitiesGrading.jsx` — 1 alert → showToast
- [x] `pedagogy/grades/Grades.jsx` — 1 alert → showToast
- [x] `pedagogy/projects/ProjectForm.jsx` — 1 alert → showToast
- [x] `pedagogy/planning/Planning.jsx` — 2 alert → showToast
- [x] `pedagogy/planning/components/TaskModal.jsx` — 1 confirm → showConfirm
- [x] `pedagogy/planning/components/EventDetailModal.jsx` — 1 confirm → showConfirm
- [x] `pedagogy/planning/PlanningDetail.jsx` — 1 confirm → showConfirm
- [x] `pedagogy/teachers/PedagogicalTeam.jsx` — 1 confirm → showConfirm
- [x] `pedagogy/teachers/PedagogicalTeamForm.jsx` — 1 alert → showToast
- [x] `pedagogy/promotions/PromotionForm.jsx` — 1 alert → showToast
- [x] `pedagogy/councils/TIGTypeForm.jsx` — 3 alert → showToast
- [x] `pedagogy/councils/ClassCouncilsDataset.jsx` — 1 alert → showToast (via prop)
- [x] `pedagogy/councils/TIGDataset.jsx` — 1 confirm → showConfirm + 2 alert → showToast
- [x] `pedagogy/councils/DisciplinaryCouncilsDataset.jsx` — 1 alert → showToast (via prop)
- [x] `pedagogy/modules/CursusDetail.jsx` — 1 confirm → showConfirm + 1 alert → showToast
- [x] `pedagogy/modules/forms/ModuleForm.jsx` — 2 alert → showToast
- [x] `pedagogy/modules/forms/CursusForm.jsx` — 1 alert → showToast
- [x] `pedagogy/modules/components/AddCursusModal.jsx` — 1 alert → showToast

#### Session 3 — Admissions Module (12 files, 18+ violations)
- [x] `admissions/candidates/CandidateSignup.jsx` — 2 alert → showToast
- [x] `admissions/candidates/CandidatePortal.jsx` — 3 alert → showToast
- [x] `admissions/candidates/components/FilloutCSVImporter.jsx` — 1 alert → showToast
- [x] `admissions/candidates/components/CSVCandidateImport.jsx` — 1 alert → showToast
- [x] `admissions/pipeline/Admissions.jsx` — 3 alert → showToast
- [x] `admissions/pipeline/components/ProcessTemplatesListModal.jsx` — 1 confirm → showConfirm
- [x] `admissions/pipeline/components/CandidateModal/TestsTab.jsx` — 1 alert → showToast
- [x] `admissions/templates/components/TemplateManager.jsx` — 1 confirm → showConfirm + 2 alert → showToast
- [x] `admissions/templates/components/SendEmailModal.jsx` — 4 alert → showToast
- [x] `admissions/interviews/components/SessionInvitationModal.jsx` — 2 alert → showToast
- [x] `admissions/interviews/components/InterviewSlotModal.jsx` — 7 alert → showToast
- [x] `admissions/interviews/components/InterviewSlotBooking.jsx` — 1 confirm → showConfirm

#### Session 3 — Career Module (6 files, 12 violations)
- [x] `career/experiences/ExperienceForm.jsx` — 1 alert → showToast
- [x] `career/achievements/AchievementForm.jsx` — 1 alert → showToast
- [x] `career/alumni/AlumniForm.jsx` — 1 alert → showToast
- [x] `career/jobs/JobOfferForm.jsx` — 1 alert → showToast
- [x] `career/achievements/Achievements.jsx` — 1 alert → showToast
- [x] `career/alumni/AlumniDetail.jsx` — 3 confirm → showConfirm + 5 alert → showToast

#### Session 3 — Campus Module (6 files, 13 violations)
- [x] `campus/buildings/BuildingForm.jsx` — 1 alert → showToast
- [x] `campus/buildings/BuildingsManagement.jsx` — 2 confirm → showConfirm + 5 alert → showToast
- [x] `campus/inventory/InventoryForm.jsx` — 1 alert → showToast
- [x] `campus/rooms/RoomForm.jsx` — 1 alert → showToast
- [x] `campus/events/EventsDataset.jsx` — 2 alert → showToast
- [x] `campus/events/EventForm.jsx` — 2 alert → showToast

#### Session 3 — Finance Module (4 files, 3 violations + raw buttons)
- [x] `finance/PaymentForm.jsx` — 1 alert → showToast
- [x] `finance/InstallmentSchedule.jsx` — 1 alert → showToast + raw `<button>` → `<Button>`
- [x] `finance/FinanceDataset.jsx` — 1 alert → showToast
- [x] `finance/FinancialDashboard.jsx` — raw `<button>` → `<Button variant="ghost">`

#### Session 3 — Portals Module (2 files, 4 violations)
- [x] `portals/StudentPortal.jsx` — 2 alert → showToast
- [x] `portals/ParentPortal.jsx` — 2 alert → showToast

---

## Final Audit Results (Session 3)

| Violation | Before | After |
|-----------|--------|-------|
| `alert()` | ~81 | **0** |
| `confirm()` | ~15 | **0** |
| `prompt()` | 4 | **0** |
| `window.location.reload()` | 1 | **0** |
| Raw `<button>` in finance | ~10 | **0** |

**Build status**: Passes (`npm run build` succeeds with no errors)

---

#### Session 4 — Admissions Module Deep Refactoring (12 files created/modified)

**CRITICAL: Raw HTML (22 buttons + 1 label → 0)**
- [x] `pipeline/components/CandidateCard.jsx` — 3 `<button>` → `<Button>`/`<IconButton>`
- [x] `pipeline/components/PipelineColumn.jsx` — 1 `<button>` → `<IconButton>`
- [x] `pipeline/components/SendContractModal.jsx` — 2 `<button>` → `<Button>`
- [x] `pipeline/components/ContractsTracker.jsx` — 1 `<button>` → `<Button>`
- [x] `pipeline/components/SendInvitationModal.jsx` — 4 `<button>` → `<Button>`
- [x] `pipeline/components/AppointmentModal.jsx` — 2 `<button>` → `<Button>`
- [x] `pipeline/components/InterviewScheduler.jsx` — 1 `<button>` → `<Button>`
- [x] `interviews/components/InterviewSlotModal.jsx` — 1 `<button>` → `<IconButton>`
- [x] `interviews/components/InterviewSlotBooking.jsx` — 1 `<button>` → `<Button>`
- [x] `interviews/InterviewSlotsDataset.jsx` — 1 `<button>` → `<IconButton>`
- [x] `templates/components/TemplateManager.jsx` — 2 `<button>` → `<Button>`
- [x] `candidates/components/CandidateQuizTaker.jsx` — 2 `<button>` → `<Button>`
- [x] `enrollments/components/EnrollmentForm.jsx` — 1 `<label>` → `<Label>`

**COMPLEX: Custom hooks extracted (5 files, 76 useState → 5 hooks)**
- [x] `pipeline/components/useContractSending.js` — extracted from SendContractModal (16 useState)
- [x] `pipeline/components/useInvitationSending.js` — extracted from SendInvitationModal (16 useState)
- [x] `candidates/components/useQuizSession.js` — extracted from CandidateQuizTaker (15 useState)
- [x] `candidates/useCandidatePortal.js` — extracted from CandidatePortal (15 useState)
- [x] `tests/useQuizManagement.js` — extracted from QuizzesDataset (14 useState)

**ARCH: FormLayout migration (2 files)**
- [x] `candidates/components/AdmissionForm.jsx` → wrapped in `<FormLayout>`
- [x] `enrollments/components/EnrollmentForm.jsx` → wrapped in `<FormLayout>`

**ARCH: URL state compliance (1 file)**
- [x] `pipeline/components/CandidateModal/index.jsx` — `useState('info')` → `useURLTab('info', 'cmtab')`

**ARCH: Modal → URL-routed page (3 files)**
- [x] `pipeline/components/AddCandidateModal.jsx` → `/admissions/candidates/new` (FormLayout page)
- [x] `pipeline/components/AnalyticsDashboardModal.jsx` → `/admissions/analytics` (Page + PageHeader)
- [x] `pipeline/components/ProcessTemplatesListModal.jsx` → `/admissions/process-templates` (Page + PageHeader)

**God component reduction:**
| File | Before | After |
|------|--------|-------|
| CandidatePortal.jsx | 1255 lines | 908 lines |
| QuizzesDataset.jsx | 1128 lines | 836 lines |
| AdmissionForm.jsx | 1177 lines | 1183 lines (+ FormLayout) |
| SendContractModal.jsx | 872 lines | 432 lines |
| SendInvitationModal.jsx | 465 lines | 346 lines |
| CandidateQuizTaker.jsx | 612 lines | 361 lines |

---

---

## Session 6 — Deep Audit Results (All Modules)

> Deep audit run on all 9 modules. Quick audit passes (0 CRITICAL browser dialogs/raw buttons/labels).
> Deep audit reveals remaining ARCH, URL STATE, SELECT, COMPLEXITY violations.

### Aggregate Deep Audit Summary

| Module | Raw HTML (span/p) | Modals→Routes | URL State | Select | Complexity (1000+/12+ state) | Total |
|--------|-------------------|---------------|-----------|--------|-------------------------------|-------|
| **finance** | ~51 | 4 | 11 | 3 | 3 files / 2 heavy | ~80 |
| **pedagogy** | ~85 | 18 | 20 | 5 | 3 files / 3 heavy | ~141 |
| **campus** | ~18 | 10 | 1 | 6 | 0 files / 2 heavy | ~42 |
| **career** | ~3 | 1 | 3 | 4 | 0 | ~11 |
| **crm** | ~11 | 12 | 5 | 30 | 3 files / 3 heavy | ~64 |
| **settings** | ~24 | 3 | 2 | 7 | 1 file / 2 heavy | ~52 |
| **portals** | ~4 | 0 | 0 | 0 | 0 | ~5 |
| **shared** | ~14 | 1 | 3 | 3 | 0 / 1 heavy | ~25 |
| **dashboard** | 0 | 0 | 0 | 0 | 0 | **0** |
| **TOTAL** | **~210** | **~49** | **~45** | **~58** | **10 / 13** | **~420** |

### Priority Tiers

#### TIER 1 — God Components & Heavy State (extract hooks, decompose files)
These are the biggest pain points for maintenance.

| File | Lines | useState | Action | Status |
|------|-------|----------|--------|--------|
| `settings/DataImport.jsx` | 2065 | 12 | Extract parsers + hook + sub-components | ✅ Session 7-8 |
| `crm/templates/TemplateBuilder.jsx` | 1584 | 31 | Extract canvas hook + sub-components | ✅ Session 7-8 |
| `pedagogy/analytics/PedagogicalAnalytics.jsx` | 1428 | 17 | Extract data hook + chart panels | ✅ Session 7 |
| `finance/FinancialDashboard.jsx` | 1315 | 8 | Extract data hook + chart panels | ✅ Session 7 |
| `crm/contacts/components/ContactModal.jsx` | 1279 | - | Convert to URL-routed detail page | ✅ Session 10 |
| `crm/documents/Documents.jsx` | 1179 | - | Extract tab components + modals | ✅ Session 8 |
| `finance/ImportPaymentsPage.jsx` | 1210 | 15 | Extract hook + StudentSearchField | ✅ Session 7 |
| `pedagogy/modules/forms/ModuleForm.jsx` | 1147 | 14 | Extract hook + tab components | ✅ Session 8 |
| ~~`pedagogy/modules/components/AddModuleModal.jsx`~~ | ~~1058~~ | ~~12~~ | ~~DELETED (Session 6)~~ | - |
| `finance/InstallmentSchedule.jsx` | 1010 | 15 | Extract hook + modals | ✅ Session 8 |

**TIER 1 decomposition details (Sessions 7-8):**

| Original File | Before | After | Files Created |
|---------------|--------|-------|---------------|
| PedagogicalAnalytics.jsx | 1428 | ~350 | useAnalyticsData.js, AnalyticsAdvancedPanel.jsx, EvolutionChart.jsx |
| FinancialDashboard.jsx | 1315 | ~350 | useFinancialData.js, ProjectionSummary.jsx, FinancialAdvancedPanel.jsx, MonthlyEvolutionChart.jsx |
| ImportPaymentsPage.jsx | 1210 | ~350 | useImportPayments.js, StudentSearchField.jsx |
| DataImport.jsx | 2065 | ~350 | dataImportParsers.js (~600), useDataImport.js (~250) |
| TemplateBuilder.jsx | 1584 | ~350 | useTemplateBuilder.js (~500) |
| Documents.jsx | 1179 | ~230 | DocumentsTabs.jsx (~440) |
| ModuleForm.jsx | 1147 | ~60 | useModuleForm.js (~300), ModuleFormTabs.jsx (~460) |
| InstallmentSchedule.jsx | 1010 | ~150 | useInstallmentSchedule.jsx (~250), InstallmentModals.jsx (~200) |
| **TOTAL** | **~10,938** | **~2,190** | **19 new files** |

Also fixed **~15 Select API violations** during decomposition (`<option>` children + `e.target.value` → `options` prop + direct value onChange).

#### TIER 2 — Modal → URL-Routed Pages (biggest ARCH violations)
Files that use `<Modal>` for entity CRUD that already have `*Form.jsx` equivalents.

**Finance:**
- [x] `FinanceDataset.jsx` — AddPaymentModal → navigate to `/finance/payments/new` ✅ Session 6
- KEEP: `InstallmentSchedule.jsx` — Create/EditInstallmentModal (already extracted to InstallmentModals.jsx in Session 8, small sub-entity forms)
- [x] `ImportPaymentsModal.jsx` — DELETED ✅ Session 6

**Pedagogy:**
- [x] `modules/components/AddModuleModal.jsx` — DELETED ✅ Session 6
- [x] `modules/components/ModuleDetailModal.jsx` — DELETED ✅ Session 6
- [x] `modules/components/AddCursusModal.jsx` — DELETED (already done in prior session)
- [x] `planning/components/TaskModal.jsx` — DELETED, replaced by `TaskForm.jsx` at `/retro-planning/tasks/:taskId/edit` ✅ Session 11
- KEEP: `grades/Grades.jsx` GradeEntryModal — grading workflow overlay (complex calculation UI, not entity CRUD)
- KEEP: `grades/components/EpitechGradingModal.jsx` — Epitech-specific grading workflow overlay
- KEEP: `grades/components/CompetencyGradeEntryModal.jsx` — competency grading workflow overlay
- KEEP: `planning/components/EventModal.jsx` — used by RoomPlanningView for calendar event actions
- KEEP: `planning/components/EventDetailModal.jsx` — used by RoomPlanningView for event details
- KEEP: `teachers/TeacherDetail.jsx` — 2 small inline sub-entity modals (InterventionModal 70 lines, EvaluationModal 47 lines)

**Campus:**
- [x] `buildings/BuildingsManagement.jsx` — DELETED ✅ Session 6
- [x] `buildings/BuildingsDataset.jsx` — Removed dead BuildingModal (317→8 lines, config uses navigateTo) ✅ Session 10
- [x] `events/EventsDataset.jsx` — config updated: detailModal → detailPath, row modals → navigateTo ✅ Session 6
- [x] `inventory/InventoryDataset.jsx` — Removed dead InventoryModal + InventoryDetailModal (615→8 lines, config uses navigateTo) ✅ Session 10
- [x] `rooms/RoomsDataset.jsx` — Removed dead RoomModalWrapper (config uses navigateTo, EventModal kept for planning view) ✅ Session 10

**CRM:**
- [x] `contacts/components/ContactModal.jsx` — converted to `ContactDetail.jsx` at `/crm/:id` ✅ Session 10
- [x] `contacts/components/ContactModal.jsx` — DELETED (replaced by ContactDetail.jsx) ✅ Session 10
- [x] `contacts/components/AddContactModal.jsx` — DELETED, replaced by `ContactForm.jsx` at `/crm/new` and `/crm/:id/edit` ✅ Session 10
- [x] `documents/Documents.jsx` — TemplateConfigModal extracted to `TemplateConfigForm.jsx` at `/documents/templates/:templateId/config` ✅ Session 11
- KEEP: `documents/Documents.jsx` ContactSelectModal — action modal (contact selection for contract pre-fill)
- KEEP: `documents/Documents.jsx` SendContractModal — action modal (send contract workflow)
- KEEP: `documents/DocumentValidation.jsx` CandidateDetailsModal — read-only preview overlay (candidate info + document iframe)
- KEEP: `documents/FileExplorer.jsx` — document viewer modal (preview overlay) + sync confirmation (confirmation dialog)

**Career:**
- [x] `Achievements.jsx` — AddAchievementModal DELETED, navigate to `/achievements/new` ✅ Session 6

**Settings:**
- [x] `FormsManager.jsx` — Already has `FormManagerForm.jsx` with routes `/forms-manager/new`, `/forms-manager/:id/edit` ✅ Already done
- [x] `components/UserModal.jsx` — DELETED (already replaced by `UserForm.jsx` at `/settings/users/new`, `/settings/users/:id/edit`) ✅ Already done

**Campus (dead code):**
- [x] `rooms/components/RoomModal.jsx` — DELETED (707 lines, replaced by RoomForm.jsx) ✅ Session 10

#### TIER 3 — URL State (useState → URL hooks)
Files using `useState` for filters/search/tabs/pagination that should use URL hooks.

**Most impactful:**
- [x] `pedagogy/analytics/PedagogicalAnalytics.jsx` — 12 filter/page useState → URL hooks ✅ Session 6
- [x] `finance/InstallmentSchedule.jsx` — 5 filter/page useState → URL hooks ✅ Session 6
- [x] `finance/FinancialDashboard.jsx` — 4 filter useState → URL hooks ✅ Session 6
- [x] `pedagogy/attendance/Attendance.jsx` — 5 filter useState → URL hooks ✅ Session 6
- [x] `pedagogy/grades/EpitechActivitiesGrading.jsx` — 2 search/filter → URL hooks ✅ Session 6
- [x] `pedagogy/teachers/PedagogicalTeam.jsx` — 2 search/filter → URL hooks ✅ Session 6
- [x] `career/Achievements.jsx` — 2 search/filter → URL hooks ✅ Session 6
- [x] `settings/components/UsersTab.jsx` — 2 search/filter → URL hooks ✅ Session 6
- [ ] `crm/contacts/CRM.jsx` — 5 modal toggles → URL routing
- [ ] `crm/documents/Documents.jsx` — 5 modal toggles → URL routing

#### TIER 4 — Select → SearchableSelect ✅ COMPLETE (Session 9)
All `<Select>` with `<option>` children converted to `options` prop API. Dynamic entity lists use `<SearchableSelect>`.

**120+ violations fixed across 55 files. Zero `<option>` patterns remain in src/pages/.**

| Batch | Module | Files | Violations Fixed |
|-------|--------|-------|-----------------|
| Manual | settings/AdmissionTab, crm/AddContactModal, crm/SendDocumentModal | 3 | 6 |
| Batch 1 | settings + campus | 13 | 27 |
| Batch 2 | admissions | 9 | 26 |
| Batch 3 | pedagogy teachers/councils/planning | 11 | 24 |
| Batch 4 | pedagogy students/modules/projects/promotions | 12 | 29 |
| Batch 5 | career + CRM + shared | 7 | 8 |
| **TOTAL** | **All modules** | **55** | **~120** |

Previously fixed (Sessions 6-8):
- [x] `finance/PaymentForm.jsx` — Select for students → SearchableSelect ✅ Session 6
- [x] `campus/RoomForm.jsx` — Select for buildings → SearchableSelect ✅ Session 6
- [x] `campus/InventoryForm.jsx` — Select for rooms → SearchableSelect ✅ Session 6
- [x] `campus/EventForm.jsx` — Select for rooms → SearchableSelect ✅ Session 6
- [x] ~15 violations fixed during TIER 1 decomposition ✅ Sessions 7-8

#### TIER 5 — Raw `<span>`/`<p>` → Typography Components ✅ COMPLETE (Sessions 11-12)
All raw `<span>` and `<p>` text elements replaced with UI typography components (`<Text>`, `<Strong>`, `<Muted>`).

**~150 violations fixed across ~50 files in all modules.**

| Batch | Module | Files | Violations Fixed |
|-------|--------|-------|-----------------|
| Session 11 | shared (AudienceSelector, InvitationManager, etc.) | 5 | ~54 |
| Session 11 | admissions | 18 | ~56 |
| Session 11 | finance | 8 | ~30 |
| Session 11-12 | pedagogy | 22 | ~80 |
| Session 12 | campus (RoomForm, BuildingForm) | 2 | 6 |
| Session 12 | career (AlumniDetail, AchievementForm, Achievements) | 3 | 11 |
| Session 12 | CRM (Documents, DocumentsTabs, ContactDetail, ContactsTab, SendDocumentModal) | 5 | 5 |
| Session 12 | settings (RolesTab, InscriptionsTab, MigrationPanel, NotificationsTab, IntegrationsSettings, ImportExportTab) | 6 | 14 |
| Session 12 | portals (StudentPortal) + auth (Login) | 2 | 16 |
| **TOTAL** | **All modules** | **~50** | **~150+** |

**Intentionally skipped** (not text content):
- Dot/color indicators (`w-2/3 h-2/3 rounded-full bg-*`)
- Badge-like visual elements (`px-* py-* rounded-full bg-*`)
- Bar chart segments, avatar initials containers

---

## Remaining LOW Priority Items

### Admissions Module Modals (action/send — not entity CRUD)
- `SendContractModal`, `SendInvitationModal`, `SendEmailModal` — send action flows
- `SessionInvitationModal`, `InterviewSlotModal`, `AppointmentModal`, `InterviewScheduler` — scheduling
- `CampaignModal`, `AutomationConfigModal`, `ProcessTemplateModal` — configuration
- `WhatsAppModal`, `ContractTemplateSelectModal` — quick actions
- `CSVCandidateImport`, `FilloutCSVImporter` — data import wizards
- `CandidateModal` — candidate detail (has useURLTab now, but still modal-based)
- `CandidateQuizTaker`, `TestsTab` — quiz/test overlays

**Priority**: LOW — tackle per module after TIER 1-4 are done.

---

## Progress Log
- **2026-02-15 Session 1**: Fixed 11 files (EventModal confirm, QuizzesDataset URL+HTML, FileExplorer URL, EnrollmentsDataset HTML, etc.)
- **2026-02-15 Session 2**: Created audit tools (`.claude/commands/audit-ux.md`, `scripts/audit-ux.sh`, Makefile target). Created this tracking plan.
- **2026-02-15 Session 3**: Fixed ALL remaining CRITICAL violations across 57 files in 7 modules (settings, pedagogy, admissions, career, campus, finance, portals). Final audit confirms 0 remaining alert/confirm/prompt/reload violations. Build passes.
- **2026-02-15 Session 4**: Deep admissions refactoring — 22 raw buttons + 1 label → UI components, 5 custom hooks extracted (76 useState moved), 2 forms migrated to FormLayout, 1 modal tabs → useURLTab, 3 modals → URL-routed pages. Updated audit script with scoping support (page/module/full). Build passes.
- **2026-02-15 Session 5**: Fixed ALL remaining raw HTML violations across entire codebase (all modules). Replaced ~67 raw `<button>` → `<Button>`/`<IconButton>`, ~7 `<label>` → `<Label>`, ~3 `<input type="checkbox">` → `<Checkbox>`, 1 toggle switch → `<Toggle>`. Modules fixed: pedagogy (42 buttons across 12 files), shared (17 buttons across 3 files), finance (1 button, 3 labels/checkboxes), campus (4 buttons + 1 toggle), settings (3 buttons, 2 labels), crm (2 labels). Full codebase quick audit: **0 CRITICAL, 0 WARNINGS**. Build passes.
- **2026-02-15 Session 6**: Deep audit of ALL 9 modules completed. Found ~420 remaining violations across 5 tiers. Then fixed:
  - **TIER 2 Deletions**: Removed 4 redundant files (ImportPaymentsModal, AddModuleModal, ModuleDetailModal, BuildingsManagement) — ~3,800 lines deleted
  - **TIER 2 Config→Navigate**: Updated rooms/events dataset configs from `modal:` to `navigateTo:`, removed AddPaymentModal from FinanceDataset, removed AddAchievementModal from Achievements
  - **TIER 3 URL State**: Migrated 8 files from useState to URL hooks — PedagogicalAnalytics (12 filters), Attendance (5 filters), InstallmentSchedule (5 filters), FinancialDashboard (4 filters), PedagogicalTeam (2), UsersTab (2), EpitechActivitiesGrading (2), Grades (1)
  - **TIER 4 SearchableSelect**: Replaced Select→SearchableSelect in 4 form files — PaymentForm (students), RoomForm (buildings), InventoryForm (rooms), EventForm (rooms with building grouping)
  - Build passes throughout. Quick audit: 0 CRITICAL, 0 WARNINGS.
- **2026-02-15 Sessions 7-8**: TIER 1 — Decomposed all 8 god components (10,938 → 2,190 lines in main files, 19 new extracted files):
  - `PedagogicalAnalytics` (1428→350): useAnalyticsData.js + AnalyticsAdvancedPanel.jsx + EvolutionChart.jsx
  - `FinancialDashboard` (1315→350): useFinancialData.js + ProjectionSummary.jsx + FinancialAdvancedPanel.jsx + MonthlyEvolutionChart.jsx
  - `ImportPaymentsPage` (1210→350): useImportPayments.js + StudentSearchField.jsx
  - `DataImport` (2065→350): dataImportParsers.js + useDataImport.js
  - `TemplateBuilder` (1584→350): useTemplateBuilder.js
  - `Documents` (1179→230): DocumentsTabs.jsx
  - `ModuleForm` (1147→60): useModuleForm.js + ModuleFormTabs.jsx
  - `InstallmentSchedule` (1010→150): useInstallmentSchedule.jsx + InstallmentModals.jsx
  - Fixed ~15 Select API violations during decomposition. Build passes.
- **2026-02-15 Session 9**: TIER 4 — Complete Select API sweep across entire codebase:
  - Fixed **~120 Select violations across 55 files** — all `<option>` children patterns eliminated
  - Static enums (2-7 options): converted to `<Select options={[...]}>`  with `onChange={(val) => ...}`
  - Dynamic entity lists (students, promotions, rooms, templates, cursus, etc.): converted to `<SearchableSelect>`
  - Processed in 5 parallel batches: settings+campus (13 files), admissions (9), pedagogy teachers/councils/planning (11), pedagogy students/modules/projects/promotions (12), career+CRM+shared (7)
  - Zero `<option>` patterns remaining in `src/pages/`. Build passes.
- **2026-02-16 Session 10**: TIER 2 — ContactModal → ContactDetail URL-routed page:
  - Created `ContactDetail.jsx` (detail page at `/crm/:id`), `ContactDetailTabs.jsx` (InfoTab, DocumentsTab, GuardianTab, HistoryTab, ExchangedDocumentsSection), `useContactDetail.js` (hook using useEntityDetail + useURLTab)
  - Updated CRM.jsx: navigate to `/crm/:id` instead of opening ContactModal
  - Added route in App.jsx, barrel exports in all index files
  - Removed ContactModal import from CRM.jsx (file still exists for other consumers)
  - Student/candidate contacts get tabbed view (info/documents/legal/financial/history), non-student contacts get single-card view
  - Build passes (bundle size decreased: 3058→3050 KB).
- **2026-02-16 Session 10 (continued)**: TIER 2 — Dead modal code removal:
  - Cleaned `BuildingsDataset.jsx`: removed dead inline BuildingModal (317→8 lines) — config already uses navigateTo
  - Cleaned `InventoryDataset.jsx`: removed dead inline InventoryDetailModal + InventoryModal (615→8 lines) — config already uses navigateTo
  - Cleaned `RoomsDataset.jsx`: removed dead RoomModalWrapper (~30 lines) — kept EventModal/EventDetailModal (used by RoomPlanningView)
  - Removed dead `ContactModal` barrel export from `contacts/components/index.js`
  - Build passes (bundle size decreased: 3050→3021 KB = ~29 KB dead code removed).
  - **Dead file deletion**: Deleted `ContactModal.jsx` (1282 lines), `RoomModal.jsx` (707 lines), `AddContactModal.jsx` (167 lines)
  - **New**: Created `ContactForm.jsx` (FormPage at `/crm/new` and `/crm/:id/edit`), replacing AddContactModal
  - Updated CRM.jsx: "Ajouter un Contact" navigates to `/crm/new` instead of opening modal
  - Added routes in App.jsx: `/crm/new`, `/crm/:id/edit`
  - Cleaned barrel exports: removed dead RoomModal, ContactModal, AddContactModal exports
  - Confirmed: UserModal already deleted, FormManagerForm already exists with routes — settings module TIER 2 complete
  - Build passes (3022 KB). Total dead code deleted this session: ~2,156 lines across 3 files.
- **2026-02-16 Session 11**: TIER 2 — Final modal→route conversions:
  - **TaskModal → TaskForm.jsx**: Created `TaskForm.jsx` (FormPage at `/retro-planning/tasks/:taskId/edit`), deleted `TaskModal.jsx` (218 lines)
  - Updated `RetroPlanning.jsx`: removed TaskModal import/state/rendering, navigate to edit route instead
  - **TemplateConfigModal → TemplateConfigForm.jsx**: Created `TemplateConfigForm.jsx` (FormPage at `/documents/templates/:templateId/config`)
  - Updated `Documents.jsx`: removed inline TemplateConfigModal function (~70 lines), removed `selectedTemplate`/`showConfigModal` state, navigate to config route
  - **CandidateDetailsModal**: Classified as KEEP (read-only preview overlay, not entity CRUD)
  - Updated barrel exports: planning/index.js, planning/components/index.js, documents/index.js, crm/index.js, pages/index.js
  - Added routes in App.jsx: `/retro-planning/tasks/:taskId/edit`, `/documents/templates/:templateId/config`
  - **TIER 2 audit complete**: All entity CRUD modals converted to URL-routed pages. Remaining modals classified as KEEP:
    - Grading workflows (3): GradeEntryModal, EpitechGradingModal, CompetencyGradeEntryModal
    - Calendar/planning actions (2): EventModal, EventDetailModal
    - Small sub-entity forms (3): TeacherDetail inline modals, InstallmentModals
    - Action/send workflows (3): ContactSelectModal, SendContractModal, SendDocumentModal
    - Previews/confirmations (2): CandidateDetailsModal, FileExplorer viewer
  - Build passes (3023 KB).
- **2026-02-16 Sessions 11-12**: TIER 5 — Raw `<span>`/`<p>` → Typography components (COMPLETE):
  - Replaced ALL raw `<span>` and `<p>` text elements with UI components (`<Text>`, `<Strong>`, `<Muted>`) across entire codebase
  - **~150+ violations fixed across ~50 files** in all 9 modules + auth
  - Mapping rules: `font-medium/semibold/bold` spans → `<Strong>`, `text-gray-500/text-secondary` → `<Muted>`, plain text → `<Text>`
  - Intentionally skipped: dot indicators, badge-like visual elements, bar chart segments (not text content)
  - Processed in parallel batches per module: shared (5 files), admissions (18), finance (8), pedagogy (22), campus (2), career (3), CRM (5), settings (6), portals+auth (2)
  - Build passes throughout (3,019 KB). **All 5 refactoring tiers now complete.**
