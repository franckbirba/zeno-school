# Universal Meeting Module + Partner Portal

Technical design for generalizing the interview slot system into a universal meeting/booking platform supporting all contact types (candidates, students, parents, partners, alumni).

---

## 1. Data Model

### MeetingSlot (replaces InterviewSlot)

```js
// server/src/models/MeetingSlot.js
const meetingSlotSchema = new mongoose.Schema({
  // === Identity ===
  sessionId: { type: ObjectId, ref: 'MeetingSession' },
  title: { type: String, required: true },

  // === Schedule ===
  date: { type: Date, required: true },
  startTime: { type: String, required: true },   // "09:00"
  endTime: { type: String, required: true },     // "09:30"
  location: { type: String, required: true },
  meetingLink: String,

  // === Classification ===
  meetingType: {
    type: String,
    enum: [
      'interview',          // Entretien candidat (motivation, technical, soutenance)
      'parent_teacher',     // Rendez-vous parent-enseignant
      'partner',            // Reunion partenaire
      'orientation',        // Orientation / conseil
      'general',            // Usage libre
    ],
    required: true,
  },
  subType: String,          // Ex: 'motivation', 'technical', 'project_defense' for interviews

  // === Lifecycle ===
  status: {
    type: String,
    enum: ['draft', 'published', 'invited', 'booked', 'confirmed', 'completed', 'cancelled', 'no_show'],
    default: 'draft',
  },

  // === Host (staff side) ===
  hosts: [{
    userId: { type: ObjectId, ref: 'User' },
    email: String,
    name: String,
  }],
  createdBy: { type: ObjectId, ref: 'User' },

  // === Participant (contact who books) ===
  participant: {
    contactId: { type: ObjectId, ref: 'Contact' },
    contactType: {
      type: String,
      enum: ['candidate', 'student', 'parent', 'partner', 'alumni', 'lead', 'staff'],
    },
    name: String,
    email: String,
    phone: String,
    // Legacy refs for backward compat during migration
    candidateId: { type: ObjectId, ref: 'Candidate' },
    studentId: { type: ObjectId, ref: 'Student' },
  },

  // === Invitation tracking ===
  invitation: {
    token: { type: String, index: true, unique: true, sparse: true },
    sentAt: Date,
    sentVia: { type: String, enum: ['email', 'whatsapp', 'sms', 'manual'] },
    expiresAt: Date,
    audienceId: String, // Reference to the audience/campaign that triggered the invite
  },

  // === Capacity ===
  maxCapacity: { type: Number, default: 1 },
  bookedCount: { type: Number, default: 0 },

  // === Notes ===
  notes: String,
  meetingNotes: mongoose.Schema.Types.Mixed,  // Flexible: interview grading, meeting minutes, etc.

  // === Context ===
  year: { type: Number, default: () => new Date().getFullYear() },
  program: String,
  metadata: mongoose.Schema.Types.Mixed,  // Extensible key-value for type-specific data
}, {
  timestamps: true,
});

meetingSlotSchema.index({ date: 1, status: 1 });
meetingSlotSchema.index({ meetingType: 1, status: 1 });
meetingSlotSchema.index({ 'participant.contactId': 1 });
meetingSlotSchema.index({ 'invitation.token': 1 });
```

### MeetingSession (replaces InterviewSession)

```js
// server/src/models/MeetingSession.js
const meetingSessionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  meetingType: { type: String, required: true },
  subType: String,
  description: String,

  // Defaults for bulk slot creation
  defaultDuration: { type: Number, default: 30 },
  defaultLocation: String,
  defaultTimeRange: {
    startTime: String,
    endTime: String,
  },

  // Audience targeting
  audience: {
    type: { type: String, enum: ['everyone', 'specific_types', 'specific_promotions', 'specific_contacts', 'custom'] },
    contactTypes: [String],
    promotionIds: [ObjectId],
    selectedContacts: [{ contactId: ObjectId, name: String, email: String }],
  },

  // Stats
  totalSlotsCreated: { type: Number, default: 0 },
  totalBooked: { type: Number, default: 0 },
  totalInvitationsSent: { type: Number, default: 0 },

  isActive: { type: Boolean, default: true },
  createdBy: String,
  year: { type: Number, default: () => new Date().getFullYear() },
  program: String,
}, {
  timestamps: true,
});
```

### BookingInvitation (tracks individual invitations)

```js
// server/src/models/BookingInvitation.js
const bookingInvitationSchema = new mongoose.Schema({
  sessionId: { type: ObjectId, ref: 'MeetingSession', required: true },
  token: { type: String, required: true, unique: true, index: true },

  // Who is invited
  contact: {
    contactId: { type: ObjectId, ref: 'Contact' },
    contactType: String,
    name: String,
    email: String,
    phone: String,
  },

  // Status
  status: {
    type: String,
    enum: ['pending', 'opened', 'booked', 'expired', 'cancelled'],
    default: 'pending',
  },

  // Tracking
  sentAt: Date,
  sentVia: { type: String, enum: ['email', 'whatsapp', 'sms'] },
  openedAt: Date,
  bookedAt: Date,
  bookedSlotId: { type: ObjectId, ref: 'MeetingSlot' },

  expiresAt: Date,
  metadata: mongoose.Schema.Types.Mixed,
}, {
  timestamps: true,
});
```

---

## 2. API Design

### Admin CRUD (authenticated, role-restricted)

```
GET    /api/meetings                    → List slots (query: meetingType, status, date, sessionId)
GET    /api/meetings/:id                → Get single slot
POST   /api/meetings                    → Create single slot
PUT    /api/meetings/:id                → Update slot
DELETE /api/meetings/:id                → Delete slot (only if status=draft|published)

GET    /api/meeting-sessions            → List sessions
POST   /api/meeting-sessions            → Create session
PUT    /api/meeting-sessions/:id        → Update session
```

### Bulk creation

```
POST /api/meetings/bulk
```

Request body (same pattern as current interviewSlots/bulk):
```json
{
  "sessionId": "optional-existing-session-id",
  "title": "Rendez-vous parents TEK3",
  "meetingType": "parent_teacher",
  "subType": null,
  "dates": ["2026-04-01", "2026-04-02"],
  "startTimes": ["09:00", "09:30", "10:00"],
  "duration": 30,
  "location": "Salle A",
  "meetingLink": "https://meet.google.com/...",
  "program": "SN"
}
```

Response:
```json
{
  "success": true,
  "count": 6,
  "slots": [...],
  "session": { "id": "...", "title": "...", "totalSlotsCreated": 6 }
}
```

### Invitations

```
POST /api/meetings/sessions/:sessionId/invite
```

Request body (uses existing AudienceSelector format):
```json
{
  "audience": {
    "type": "specific_types",
    "contactTypes": ["parent"],
    "promotionIds": ["promo-tek3-id"]
  },
  "channel": "email",
  "templateId": "optional-message-template-id",
  "expiresInDays": 7
}
```

Server-side logic:
1. Resolve audience to contacts list via `audienceService`
2. For each contact: generate unique token (`crypto.randomUUID()`)
3. Create `BookingInvitation` records
4. Queue email/WhatsApp notifications with booking link
5. Update session stats
6. Transition all session slots from `published` to `invited`

Response:
```json
{
  "success": true,
  "invitationsSent": 47,
  "byChannel": { "email": 42, "whatsapp": 5 },
  "sessionId": "..."
}
```

### Public booking (no auth required)

```
GET  /api/book/:token           → Get available slots for this invitation
POST /api/book/:token           → Book a slot
```

**GET /api/book/:token** response:
```json
{
  "success": true,
  "invitation": {
    "contactName": "M. Dupont",
    "sessionTitle": "Rendez-vous parents TEK3",
    "meetingType": "parent_teacher",
    "expiresAt": "2026-04-08T23:59:59Z"
  },
  "slotsByDate": {
    "2026-04-01": [
      { "_id": "slot1", "startTime": "09:00", "endTime": "09:30", "location": "Salle A" },
      { "_id": "slot2", "startTime": "09:30", "endTime": "10:00", "location": "Salle A" }
    ]
  }
}
```

**POST /api/book/:token** request:
```json
{
  "slotId": "slot1",
  "message": "Optional message from contact"
}
```

Server-side logic:
1. Validate token exists and is not expired/used
2. Validate slot is still available (status = `invited` or `published`)
3. Set slot status to `booked`, populate `participant` from invitation contact
4. Update `BookingInvitation` status to `booked`, set `bookedSlotId`
5. Send confirmation to both contact and hosts
6. If meetingType is `interview`, update Candidate stage (backward compat)

### Portal endpoints (authenticated, role-filtered)

```
GET  /api/portal/meetings          → Meetings for current user (parent sees their children's meetings, partner sees theirs)
POST /api/portal/meeting-requests  → Request a meeting (parent proposes 3 slots — existing pattern)
```

The portal endpoint checks `req.user.role` and filters:
- **parent**: meetings where `participant.contactType === 'parent'` AND linked to their children
- **student**: meetings where `participant.studentId` matches
- **partner**: meetings where `participant.contactType === 'partner'` AND `participant.contactId` matches

---

## 3. Invitation & Booking Flow

### End-to-end sequence

```
Admin                              System                              Contact
  |                                  |                                   |
  |-- 1. Create slots (bulk) ------->|                                   |
  |      meetingType: parent_teacher  |                                   |
  |      status: draft → published   |                                   |
  |                                  |                                   |
  |-- 2. Select audience ----------->|                                   |
  |      AudienceSelector            |                                   |
  |      (reuse existing component)  |                                   |
  |                                  |                                   |
  |-- 3. POST /invite -------------->|                                   |
  |                                  |-- Generate tokens per contact     |
  |                                  |-- Create BookingInvitation recs   |
  |                                  |-- Queue notifications             |
  |                                  |-- Slots: published → invited      |
  |                                  |                                   |
  |                                  |-- 4. Send email/WhatsApp -------->|
  |                                  |   https://app/book/{token}        |
  |                                  |                                   |
  |                                  |<-- 5. GET /book/{token} ---------|
  |                                  |   → available slots               |
  |                                  |                                   |
  |                                  |<-- 6. POST /book/{token} --------|
  |                                  |   { slotId: "..." }               |
  |                                  |                                   |
  |                                  |-- 7. Slot → booked               |
  |                                  |-- Invitation → booked             |
  |<-- 8. Confirmation notification -|-- Confirmation to contact ------->|
```

### Token design

- Format: `UUID v4` — no information leakage
- Stored in `BookingInvitation.token` with unique index
- One token per contact per session (not per slot)
- TTL: configurable per session, default 7 days
- Once used (booked), token is marked `booked` and cannot be reused
- Expired tokens return 410 Gone with friendly message

### Booking link format

```
https://app.epitech.africa/book/{token}
```

This is a public page (no login required). The token identifies the contact and session.

### Notification templates

Reuse existing `messageTemplates` entity. Variables available:
- `{{contactName}}` — Contact full name
- `{{sessionTitle}}` — Meeting session title
- `{{bookingLink}}` — Full booking URL
- `{{expiresAt}}` — Expiration date
- `{{availableCount}}` — Number of available slots

---

## 4. Frontend Architecture

### New files overview

```
src/
├── config/
│   └── datasets/
│       └── meetings.config.js              # NEW — Dataset config for meetings
│
├── pages/
│   ├── meetings/                           # NEW — Admin meeting management
│   │   ├── index.js                        #   Dataset page
│   │   ├── MeetingSlotDetail.jsx           #   Detail page (useEntityDetail)
│   │   ├── MeetingSlotForm.jsx             #   FormPage for bulk creation
│   │   └── MeetingSessionDetail.jsx        #   Session detail + invite flow
│   │
│   ├── portals/
│   │   ├── partner/                        # NEW — Partner portal
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Meetings.jsx                #   Partner's booked meetings
│   │   │   ├── Projects.jsx                #   Partner's projects/collabs
│   │   │   └── index.js
│   │   ├── parent/
│   │   │   ├── Meetings.jsx                #   UPDATE — Show real meetings
│   │   │   └── MeetingRequestForm.jsx      #   KEEP — Alternative flow
│   │   └── PartnerPortal.jsx               # NEW — Shell for partner portal
│   │
│   └── booking/                            # NEW — Public booking page
│       └── BookingPage.jsx                 #   Token-based slot picker (no auth)
│
└── store/
    └── createEntityActions.js              # UPDATE — Add meetings entity
```

### Entity registration

```js
// src/store/createEntityActions.js — add to ENTITIES array
{ dataKey: 'meetings', endpoint: '/meetings', crudName: 'Meeting' },
{ dataKey: 'meetingSessions', endpoint: '/meeting-sessions', crudName: 'MeetingSession' },
{ dataKey: 'bookingInvitations', endpoint: '/booking-invitations', crudName: 'BookingInvitation' },
```

```js
// src/config/entities.js — add entity types
meeting: {
  basePath: '/meetings',
  detailPath: '/meetings/:id',
  labelField: 'title',
  icon: 'CalendarCheck',
  color: 'teal',
},
meetingSession: {
  basePath: '/meeting-sessions',
  detailPath: '/meeting-sessions/:id',
  labelField: 'title',
  icon: 'CalendarRange',
  color: 'violet',
},
```

### Dataset config: meetings.config.js

```js
export const meetingsConfig = {
  id: 'meetings',
  entityType: 'meeting',
  label: 'Rendez-vous',
  labelPlural: 'Rendez-vous',
  icon: 'CalendarCheck',

  basePath: '/meetings',
  detailPath: '/meetings/:id',

  dataSource: {
    store: 'apiStore',
    dataKey: 'meetings',
    fetchAction: 'fetchMeetings',
  },

  views: [
    { id: 'table', label: 'Liste', default: true },
    { id: 'calendar', label: 'Calendrier' },
  ],

  columns: [
    { key: 'date', label: 'Date', sortable: true, render: 'dateWithIcon' },
    { key: 'time', label: 'Horaire', render: 'timeRange' },
    { key: 'title', label: 'Session', sortable: true },
    {
      key: 'meetingType',
      label: 'Type',
      render: 'statusBadge',
      renderConfig: {
        interview: { label: 'Entretien', variant: 'blue' },
        parent_teacher: { label: 'Parent', variant: 'purple' },
        partner: { label: 'Partenaire', variant: 'green' },
        orientation: { label: 'Orientation', variant: 'amber' },
        general: { label: 'General', variant: 'default' },
      },
    },
    { key: 'location', label: 'Lieu', render: 'location' },
    {
      key: 'participant.name',
      label: 'Participant',
      render: (row) => row.participant?.name || '-',
    },
    {
      key: 'status',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        draft: { label: 'Brouillon', variant: 'default' },
        published: { label: 'Publie', variant: 'info' },
        invited: { label: 'Invite', variant: 'warning' },
        booked: { label: 'Reserve', variant: 'purple' },
        confirmed: { label: 'Confirme', variant: 'success' },
        completed: { label: 'Complete', variant: 'default' },
        cancelled: { label: 'Annule', variant: 'error' },
        no_show: { label: 'Absent', variant: 'error' },
      },
    },
  ],

  filters: [
    {
      id: 'meetingType',
      label: 'Type',
      field: 'meetingType',
      type: 'select',
      options: [
        { value: '', label: 'Tous les types' },
        { value: 'interview', label: 'Entretiens' },
        { value: 'parent_teacher', label: 'Parents' },
        { value: 'partner', label: 'Partenaires' },
        { value: 'orientation', label: 'Orientation' },
        { value: 'general', label: 'General' },
      ],
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'draft', label: 'Brouillon' },
        { value: 'published', label: 'Publie' },
        { value: 'invited', label: 'Invite' },
        { value: 'booked', label: 'Reserve' },
        { value: 'confirmed', label: 'Confirme' },
        { value: 'completed', label: 'Complete' },
      ],
    },
  ],

  search: {
    placeholder: 'Rechercher un rendez-vous...',
    fields: ['title', 'participant.name', 'participant.email', 'location'],
  },

  actions: {
    header: [
      { id: 'create', label: 'Creer des creneaux', icon: 'Plus', variant: 'primary', navigateTo: '/meetings/new' },
    ],
    row: [
      {
        id: 'cancelBooking',
        label: 'Annuler reservation',
        icon: 'XCircle',
        handler: 'cancelMeetingBooking',
        variant: 'danger',
        condition: (item) => item.status === 'booked',
      },
      {
        id: 'delete',
        label: 'Supprimer',
        icon: 'Trash2',
        handler: 'deleteMeeting',
        variant: 'danger',
        condition: (item) => ['draft', 'published'].includes(item.status),
      },
    ],
  },

  stats: [
    { key: 'total', label: 'Total', icon: 'Calendar', color: 'primary' },
    { key: 'custom', label: 'Disponibles', icon: 'CheckCircle', color: 'green',
      compute: (data) => data.filter(s => ['published', 'invited'].includes(s.status)).length },
    { key: 'custom', label: 'Reserves', icon: 'User', color: 'purple',
      compute: (data) => data.filter(s => s.status === 'booked').length },
    { key: 'custom', label: 'Completes', icon: 'CheckCircle', color: 'gray',
      compute: (data) => data.filter(s => s.status === 'completed').length },
  ],
};
```

### Routes (src/config/routes.js additions)

```js
'meetings': {
  path: '/meetings',
  label: 'Rendez-vous',
  breadcrumb: ['Communication', 'Rendez-vous'],
},
'meeting-new': {
  path: '/meetings/new',
  label: 'Nouveaux creneaux',
  breadcrumb: ['Communication', 'Rendez-vous', 'Nouveau'],
  parent: 'meetings',
},
'meeting-detail': {
  path: '/meetings/:id',
  label: 'Detail rendez-vous',
  breadcrumb: ['Communication', 'Rendez-vous', 'Detail'],
  parent: 'meetings',
  entityType: 'meeting',
},
'meeting-session-detail': {
  path: '/meeting-sessions/:id',
  label: 'Session',
  breadcrumb: ['Communication', 'Rendez-vous', 'Session'],
  parent: 'meetings',
  entityType: 'meetingSession',
},
```

### BookingPage (public, no auth)

```jsx
// src/pages/booking/BookingPage.jsx
// Route: /book/:token (outside authenticated layout)
//
// Structure:
// 1. Fetch invitation data via GET /api/book/:token
// 2. Display session info (title, type, host)
// 3. Show available slots grouped by date (cards, not table)
// 4. Contact selects a slot → POST /api/book/:token
// 5. Confirmation screen with calendar download (.ics)
//
// Uses: Page, Card, Stack, Button, Badge from UI library
// No Sidebar, no Header — standalone public page with Epitech branding
```

### MeetingSlotForm (admin bulk creation)

Extends the existing `InterviewSlotForm` pattern with:
- `meetingType` selector (interview, parent_teacher, partner, orientation, general)
- `subType` conditional field (e.g., motivation/technical when type=interview)
- Same date picker + time window + duration pattern
- Session selector (SearchableSelect with existing sessions)
- Audience targeting section (embedded `AudienceSelector` to define who will be invited)

### MeetingSessionDetail (invite flow)

Detail page for a session, with tabs:
- **Vue d'ensemble**: stats, slot list, booking progress
- **Invitations**: embedded `AudienceSelector` + send button, invitation tracking table
- **Creneaux**: MiniDatasetSection listing all slots for this session

The invite tab integrates the existing `AudienceSelector` component directly (already supports all CONTACT_TYPES: student, parent, candidate, partner, alumni, staff, lead).

### Partner Portal

```jsx
// src/pages/portals/PartnerPortal.jsx
// Same shell pattern as ParentPortal.jsx:
// - useURLTab for navigation
// - Tab panels: Dashboard, Meetings, Projects
//
// Route: /partner-portal (outside main layout, like parent-portal)
```

```js
// App.jsx route additions
<Route path="/partner-portal" element={<PartnerPortal />} />
<Route path="/partner-portal/meetings" element={<PartnerPortal />} />
<Route path="/book/:token" element={<BookingPage />} />
```

### Sidebar entry

Add under "Communication" section:
```js
{ label: 'Rendez-vous', icon: CalendarCheck, path: '/meetings' }
```

---

## 5. Migration Strategy

### Phase 1: Parallel deployment (no breaking changes)

1. **Create new models** (`MeetingSlot`, `MeetingSession`, `BookingInvitation`) alongside existing `InterviewSlot`/`InterviewSession`.

2. **Create new API routes** at `/api/meetings` — the existing `/api/interview-slots` routes remain untouched.

3. **Data migration script** (`server/src/scripts/migrateInterviewsToMeetings.js`):
```js
// For each InterviewSlot, create a MeetingSlot:
const mapping = {
  // Direct copies
  sessionId: slot.sessionId,
  title: slot.title,
  date: slot.date,
  startTime: slot.startTime,
  endTime: slot.endTime,
  location: slot.location,
  meetingLink: slot.meetingLink,
  maxCapacity: slot.maxCapacity,
  bookedCount: slot.bookedCount,
  year: slot.year,
  program: slot.program,

  // Renamed/restructured
  meetingType: 'interview',
  subType: slot.type,                  // motivation → subType
  status: mapStatus(slot.status),      // available → published, booked → booked, etc.
  hosts: slot.interviewers,            // interviewers → hosts
  participant: {
    candidateId: slot.candidateId,
    studentId: slot.studentId,
    contactType: 'candidate',
    name: slot.candidateName,
    email: slot.candidateEmail,
  },
  notes: slot.notes,
  meetingNotes: slot.interviewNotes,
};

function mapStatus(old) {
  return {
    available: 'published',
    booked: 'booked',
    completed: 'completed',
    cancelled: 'cancelled',
  }[old] || 'published';
}
```

4. **Add entity to store** (ENTITIES array in `createEntityActions.js`) — this is additive, does not affect existing `interviewSlots` entity.

5. **Create frontend pages** at `/meetings` — existing `/interview-slots` pages remain working.

### Phase 2: Redirect and deprecate

1. **Add redirect routes** in App.jsx:
```jsx
<Route path="/interview-slots" element={<Navigate to="/meetings?meetingType=interview" replace />} />
<Route path="/interview-slots/new" element={<Navigate to="/meetings/new?meetingType=interview" replace />} />
<Route path="/interview-slots/:id" element={<InterviewSlotRedirect />} />
```

`InterviewSlotRedirect` component looks up the old InterviewSlot ID, finds the corresponding MeetingSlot ID, and redirects.

2. **Update Sidebar** — replace "Creneaux d'entretien" with "Rendez-vous" pointing to `/meetings`.

3. **Update admissions pipeline** — any code referencing `interviewSlots` store data should switch to `meetings` with `meetingType=interview` filter.

4. **Candidate portal booking** — update the candidate booking flow to use `/api/book/:token` instead of `/api/interview-slots/:id/book`.

### Phase 3: Cleanup

1. Remove `InterviewSlot` and `InterviewSession` models
2. Remove `/api/interview-slots` and `/api/interview-sessions` routes
3. Remove `interviewSlots` from ENTITIES array
4. Remove old dataset config, form, and detail pages
5. Remove redirect routes

### Timeline

| Phase | Duration | Risk |
|-------|----------|------|
| Phase 1: Parallel | 1 sprint | None — additive only |
| Phase 2: Redirect | 1 sprint | Low — old URLs redirect |
| Phase 3: Cleanup  | 0.5 sprint | None — dead code removal |

---

## Appendix: Custom store actions

Beyond standard CRUD (auto-generated by `createEntityActions`), add these manual actions to `apiStore.js`:

```js
// Send invitations for a meeting session
sendMeetingInvitations: async (sessionId, audienceData, channel = 'email') => {
  const result = await apiService.post(
    `/meeting-sessions/${sessionId}/invite`,
    { audience: audienceData, channel }
  );
  // Refresh meetings to get updated statuses
  get().fetchMeetings({}, { force: true });
  return result;
},

// Cancel a meeting booking (admin action)
cancelMeetingBooking: async (id) => {
  const result = await apiService.post(`/meetings/${id}/cancel`);
  set((state) => ({
    meetings: state.meetings.map((m) =>
      m._id === id ? { ...m, status: 'published', participant: null, bookedCount: 0 } : m
    ),
  }));
  return result;
},

// Bulk create meeting slots
bulkCreateMeetings: async (payload) => {
  const result = await apiService.post('/meetings/bulk', payload);
  get().fetchMeetings({}, { force: true });
  return result;
},
```
