# Post-Audit Backlog — March 15, 2026

**STATUS: ALL ITEMS COMPLETED**

All 104 findings from the full team audit have been resolved across 7 sprints (0-3 + backlog P1-P3).

---

## Completed — Sprint 0-3 (Audit)

| Sprint | Items | Key Changes |
|--------|-------|-------------|
| 0 | 7 | CI leak, .gitignore, CORS, Formbricks purge, OAuth state, cookie secure |
| 1 | 10 | Nginx headers, ReDoS, Candidate password, tuition constant, bulkWrite, .lean(), N+1, contacts, pagination |
| 2 | 7 | Docker pins, non-root, CI tests, prod passwords, Campaign fix, /api/tigs, Moodle cleanup |
| 3 | 3 | confirm(), raw HTML, Coderbyte cleanup |

## Completed — Backlog P1-P3

| Priority | Item | Resolution |
|----------|------|------------|
| P1 | XSS in InvitationManager | DOMPurify.sanitize() added |
| P2 | Missing entity types | alumni, pedago, tig, classCouncil, disciplinaryCouncil added |
| P2 | Pagination | All 11 list endpoints now paginated |
| P2 | appStore migration | 9 files + 4 configs migrated, ~900 lines removed from appStore |
| P2 | Council detail pages | TIGDetail, ClassCouncilDetail, DisciplinaryCouncilDetail created |
| P2 | InstallmentModals | Edit route added, modals already unused |
| P2 | Document upload dedup | documentHandler.js factory created, 200 lines removed |
| P3 | Role constants | server/src/config/roles.js created |
| P3 | Error response utility | server/src/utils/errorResponse.js created |
| P3 | IntegrationsSettings decomp | 1074→190 lines, 12 sub-components extracted |
| P3 | AudienceSelector state | 16 useState → useAudienceSelector hook |
| P3 | ContractsTracker state | 13 useState → useContractsTracker hook |

## Remaining (future work, not blocking)

- Extract controllers from 6 large route files (>1000 lines) into `server/src/controllers/`
- Decompose remaining near-threshold components (Attendance 917L, PedagogicalRecord 909L, CandidatePortal 832L)
- Extract heavy state from AdmissionTab (13 useState), InvitationManager (13 useState)
- Progressively apply role constants and error response utility across all routes
