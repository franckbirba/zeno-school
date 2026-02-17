# Parent Portal Implementation Task

**Priority**: HIGH
**Status**: To Enhance
**Estimated Time**: 2 weeks
**File**: `src/pages/portals/ParentPortal.jsx`

---

## 🎯 Objective

Complete the Parent Portal implementation with full API integration, following our strict UX/UI guidelines. The basic UI exists but needs enhancement with real data integration and additional features.

---

## 📋 Prerequisites - MUST READ

### **CRITICAL: Design Guidelines (PRIMARY REFERENCE)**
Before starting ANY work, you MUST read and internalize:
- **`docs/architecture/DESIGN_GUIDELINES.md`** (1144 lines) - The authoritative reference for ALL UI/UX decisions

### Key principles to follow:
1. **NO raw HTML elements** - ALWAYS use components from `src/components/ui/`
2. **NO modals** - All interactions must have URLs (use routing instead)
3. **URL-driven state** - All UI state synced to URL query parameters
4. **Deep-linking everywhere** - Every entity reference must be a clickable `<EntityLink>`
5. **One thing per page** - Maximum space for content, Apple-style minimalism
6. **Import from barrels**: `import { Page, Card, Button, ... } from '../components/ui'`

### Additional References:
- `docs/FEATURE_INVENTORY.csv` - Current feature status
- `docs/MISSING_FEATURES.md` - Detailed missing feature specs
- `src/pages/portals/ParentPortal.jsx` - Current implementation (basic UI)
- `server/src/models/Parent.js` - Parent model schema

---

## 🏗️ Architecture Overview

### Current State ✅
- Basic parent portal UI created (Feb 2026)
- Parent model exists in backend
- Parent authentication ready
- Basic dashboard layout with child selection

### What's Missing ❌
- Parent-specific API endpoints (`/api/parent-portal/*`)
- Real data integration (grades, attendance, documents, payments)
- Meeting request feature (API + UI)
- Schedule integration (requires Planning API)
- Proper permission system for parent-child access

---

## 📦 Features to Implement

### Feature 1: Child Grades View ⭐
**Status**: To Enhance
**Current**: Basic UI exists
**Needed**: API integration

**Requirements**:
1. Fetch grades for selected child via API
2. Display grades grouped by module/cursus
3. Show GPA/average calculations
4. Display grade history with trends
5. Use `<EntityLink>` for module/teacher references
6. Add filter by period (semester/year)
7. Export grades to PDF

**API Endpoint**: `GET /api/parent-portal/children/:childId/grades`

**UI Components to Use** (from `src/components/ui/`):
- `<Card>`, `<CardHeader>`, `<CardContent>`
- `<DataTable>` for grade list
- `<StatCard>` for GPA/average
- `<EntityLink>` for module/teacher links
- `<Badge>` for grade status (passed/failed)
- `<Button>` for export

**Example Structure**:
```jsx
<Card>
  <CardHeader>
    <CardTitle>Notes - {child.firstName}</CardTitle>
    <Inline gap={2}>
      <Select placeholder="Période" options={periods} />
      <Button size="sm" variant="secondary" leftIcon={Download}>
        Exporter PDF
      </Button>
    </Inline>
  </CardHeader>
  <CardContent>
    <StatsGrid cols={4} className="mb-4">
      <StatCard label="GPA" value={gpa} variant="primary" />
      <StatCard label="Moyenne Générale" value={average} />
      <StatCard label="Modules Validés" value={passedCount} />
      <StatCard label="Modules en Cours" value={inProgressCount} />
    </StatsGrid>

    <DataTable
      columns={gradeColumns}
      data={grades}
      variant="compact"
    />
  </CardContent>
</Card>
```

---

### Feature 2: Child Attendance View ⭐
**Status**: To Enhance
**Current**: Basic UI exists
**Needed**: API integration

**Requirements**:
1. Fetch attendance records for selected child
2. Display attendance rate (%)
3. Show attendance calendar with status colors
4. List recent absences/late arrivals
5. Show per diem calculation (if applicable)
6. Filter by date range
7. Export attendance report

**API Endpoint**: `GET /api/parent-portal/children/:childId/attendance`

**UI Components**:
- `<Card>`, `<ProgressBar>` for attendance rate
- `<Calendar>` component for visual calendar
- `<DataTable>` for absence list
- `<Badge>` for status (Present/Absent/Late/Excused)
- `<StatCard>` for metrics

**Attendance Status Colors**:
```jsx
const STATUS_CONFIG = {
  present: { label: 'Présent', color: 'emerald', icon: CheckCircle },
  absent: { label: 'Absent', color: 'red', icon: XCircle },
  late: { label: 'Retard', color: 'amber', icon: Clock },
  excused: { label: 'Excusé', color: 'blue', icon: FileCheck },
};
```

---

### Feature 3: Child Documents ⭐
**Status**: To Enhance
**Current**: Basic UI exists
**Needed**: Parent-specific document access + permissions

**Requirements**:
1. Fetch documents accessible to parent
2. Filter: Bulletins, Certificates, Attestations, Reports
3. Document preview (inline or download)
4. Document signature status (if DocuSeal)
5. Request new documents (form)
6. Download multiple documents (ZIP)

**API Endpoint**: `GET /api/parent-portal/children/:childId/documents`

**UI Components**:
- `<Card>` for document list
- `<DocumentCard>` (custom component) for each doc
- `<Badge>` for document status/type
- `<Button>` for download/preview
- `<Tabs>` for document categories

**Document Categories**:
- Bulletins de notes (Report cards)
- Certificats de scolarité (Enrollment certificates)
- Attestations (Various attestations)
- Rapports pédagogiques (Pedagogical reports)

---

### Feature 4: Payment Schedule View ⭐
**Status**: To Enhance
**Current**: Basic UI exists
**Needed**: Parent-specific payment data

**Requirements**:
1. Fetch payment schedule for child
2. Display installment plan with due dates
3. Show payment status (Paid/Pending/Overdue)
4. Calculate total/paid/remaining amounts
5. Payment history with receipts
6. Next payment due alert
7. Export payment history

**API Endpoint**: `GET /api/parent-portal/children/:childId/payments`

**UI Components**:
- `<Card>` for payment overview
- `<StatsGrid>` for totals
- `<ProgressBar>` for payment completion
- `<DataTable>` for installment list
- `<Badge>` for payment status
- `<Timeline>` for payment history

**Payment Status**:
```jsx
const PAYMENT_STATUS = {
  paid: { label: 'Payé', color: 'emerald', icon: CheckCircle },
  pending: { label: 'En attente', color: 'amber', icon: Clock },
  overdue: { label: 'En retard', color: 'red', icon: AlertTriangle },
};
```

---

### Feature 5: Meeting Request 🆕
**Status**: Not Started
**Needed**: Complete feature (API + UI)

**Requirements**:
1. Parent can request meeting with teachers/staff
2. Select child (if multiple children)
3. Select meeting reason (Academic/Behavioral/Administrative)
4. Select preferred staff member (or auto-assign)
5. Propose 3 time slots
6. Add message/notes
7. View meeting request status
8. Receive notifications on meeting confirmation

**API Endpoints**:
- `POST /api/parent-portal/meeting-requests` - Create request
- `GET /api/parent-portal/meeting-requests` - List parent's requests
- `PATCH /api/parent-portal/meeting-requests/:id` - Update/cancel

**Backend Model** (create if not exists):
```javascript
// server/src/models/MeetingRequest.js
{
  parentId: ObjectId,
  studentId: ObjectId,
  requestedStaffId: ObjectId, // optional
  reason: String, // enum: academic, behavioral, administrative
  message: String,
  proposedSlots: [Date], // 3 preferred dates
  status: String, // enum: pending, confirmed, declined, cancelled
  confirmedDate: Date,
  assignedStaffId: ObjectId,
  location: String,
  notes: String,
  createdAt: Date,
  updatedAt: Date
}
```

**UI Flow**:
1. Button: "Demander un rendez-vous"
2. Navigate to: `/parent-portal/meeting-request/new` (NO MODAL!)
3. Form with fields above
4. Submit → Navigate back to dashboard with success toast
5. View requests in "Mes Rendez-vous" tab

**Form Components**:
- `<FormLayout>` for page structure
- `<Select>` for child/staff selection
- `<RadioGroup>` for reason
- `<DateTimePicker>` for time slots (3x)
- `<Textarea>` for message
- `<Button>` for submit

---

### Feature 6: Full Schedule (Child's Timetable) 🔜
**Status**: Not Started (Blocked by Planning API)
**Dependency**: Planning API must exist first

**Requirements** (when Planning API is ready):
1. Fetch child's weekly schedule
2. Display calendar view (week/month)
3. Show: Classes, Exams, TP, Projects, Events
4. Filter by event type
5. Export schedule to iCal

**API Endpoint**: `GET /api/parent-portal/children/:childId/schedule`

**Note**: This feature is blocked until Planning API backend is implemented. Skip for now.

---

## 🔧 Backend Implementation

### 1. Create Parent Portal API Routes

**File**: `server/src/routes/parent-portal.js`

```javascript
const express = require('express');
const router = express.Router();
const { authenticateToken, requireRole } = require('../middleware/auth');

// Middleware: Parent can only access their own children
const authorizeParentAccess = async (req, res, next) => {
  const parent = await Parent.findOne({ userId: req.user._id });
  if (!parent) return res.status(403).json({ error: 'Not a parent' });

  const childId = req.params.childId;
  if (!parent.children.includes(childId)) {
    return res.status(403).json({ error: 'Access denied to this child' });
  }

  req.parent = parent;
  next();
};

// GET /api/parent-portal/children - List parent's children
router.get('/children', authenticateToken, requireRole('parent'), async (req, res) => {
  // Implementation
});

// GET /api/parent-portal/children/:childId/grades - Child grades
router.get('/children/:childId/grades', authenticateToken, requireRole('parent'), authorizeParentAccess, async (req, res) => {
  // Implementation
});

// GET /api/parent-portal/children/:childId/attendance - Child attendance
router.get('/children/:childId/attendance', authenticateToken, requireRole('parent'), authorizeParentAccess, async (req, res) => {
  // Implementation
});

// GET /api/parent-portal/children/:childId/documents - Child documents
router.get('/children/:childId/documents', authenticateToken, requireRole('parent'), authorizeParentAccess, async (req, res) => {
  // Implementation
});

// GET /api/parent-portal/children/:childId/payments - Payment schedule
router.get('/children/:childId/payments', authenticateToken, requireRole('parent'), authorizeParentAccess, async (req, res) => {
  // Implementation
});

// POST /api/parent-portal/meeting-requests - Create meeting request
router.post('/meeting-requests', authenticateToken, requireRole('parent'), async (req, res) => {
  // Implementation
});

// GET /api/parent-portal/meeting-requests - List meeting requests
router.get('/meeting-requests', authenticateToken, requireRole('parent'), async (req, res) => {
  // Implementation
});

module.exports = router;
```

**Register in `server/src/index.js`**:
```javascript
app.use('/api/parent-portal', require('./routes/parent-portal'));
```

---

### 2. Create MeetingRequest Model

**File**: `server/src/models/MeetingRequest.js`

```javascript
const mongoose = require('mongoose');

const meetingRequestSchema = new mongoose.Schema({
  parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  requestedStaffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reason: {
    type: String,
    enum: ['academic', 'behavioral', 'administrative', 'orientation'],
    required: true
  },
  message: String,
  proposedSlots: [Date], // 3 preferred dates
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'declined', 'cancelled', 'completed'],
    default: 'pending'
  },
  confirmedDate: Date,
  assignedStaffId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  location: String,
  staffNotes: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('MeetingRequest', meetingRequestSchema);
```

---

## 🎨 UI/UX Requirements (STRICT)

### MUST Follow Design Guidelines

1. **NO raw HTML** - Use components from `src/components/ui/`
2. **NO modals** - Navigate to routes instead (e.g., `/parent-portal/meeting-request/new`)
3. **URL state** - Use `useURLTab()` for tabs, `useURLState()` for filters
4. **Deep-linking** - Use `<EntityLink type="student" id={id} />` for all entity references
5. **Compact layout** - Small buttons (`size="sm"`), tight spacing, maximum content area
6. **Progressive disclosure** - Use tabs for different sections

### Page Structure

```jsx
import { Page, PageHeader, Tabs, Tab, TabPanel, ... } from '../../components/ui';

function ParentPortal() {
  const [activeTab, setActiveTab] = useURLTab('dashboard');
  const { user } = useAuthStore();
  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);

  return (
    <Page>
      <PageHeader
        title="Portail Parents"
        description={`Bienvenue ${user.firstName}`}
      />

      <Tabs value={activeTab} onChange={setActiveTab}>
        <Tab value="dashboard">Tableau de bord</Tab>
        <Tab value="grades">Notes</Tab>
        <Tab value="attendance">Assiduité</Tab>
        <Tab value="documents">Documents</Tab>
        <Tab value="payments">Paiements</Tab>
        <Tab value="meetings">Rendez-vous</Tab>
      </Tabs>

      <TabPanel value="dashboard" active={activeTab === 'dashboard'}>
        {/* Dashboard content */}
      </TabPanel>

      <TabPanel value="grades" active={activeTab === 'grades'}>
        {/* Grades content */}
      </TabPanel>

      {/* Other tabs... */}
    </Page>
  );
}
```

### Component Palette (Use These)

**Layout**:
- `<Page>`, `<PageHeader>`
- `<Stack>`, `<Flex>`, `<Grid>`, `<Inline>`, `<Center>`
- `<Card>`, `<CardHeader>`, `<CardTitle>`, `<CardContent>`, `<CardFooter>`
- `<Tabs>`, `<Tab>`, `<TabPanel>`

**Data Display**:
- `<DataTable>` (for lists)
- `<StatsGrid>`, `<StatCard>`, `<StatValue>`
- `<Badge>`, `<Avatar>`, `<ProgressBar>`
- `<EntityLink>` (for all entity references!)
- `<InfoRow>`, `<LabelValue>`, `<ContentRow>`

**Forms** (for Meeting Request):
- `<Input>`, `<Select>`, `<Textarea>`, `<DatePicker>`
- `<RadioGroup>`, `<Checkbox>`
- `<Button>`, `<IconButton>`
- `<FormLayout>` (for form pages)

**Feedback**:
- `<EmptyState>` (when no data)
- `<LoadingSpinner>` (during fetch)
- `<Toast>` via `useToast()` (success/error)
- NO `alert()`, NO `confirm()`, NO modals!

---

## 🧪 Testing Checklist

After implementation, verify:

- [ ] All tabs work with URL state (can refresh and stay on tab)
- [ ] Child selection persists across tabs
- [ ] Every entity reference is an `<EntityLink>` (clickable)
- [ ] No raw HTML elements (all components from barrel)
- [ ] No modals used (all actions navigate to routes)
- [ ] Meeting request navigates to `/parent-portal/meeting-request/new`
- [ ] API endpoints have proper authorization (parent can only access their children)
- [ ] Loading states show `<LoadingSpinner>`
- [ ] Empty states show `<EmptyState>`
- [ ] Success/error feedback via `<Toast>` only
- [ ] Responsive layout (test on mobile)
- [ ] Export buttons work (PDF for grades, iCal for schedule)

---

## 📝 Deliverables

1. **Updated `ParentPortal.jsx`** with all 5 features implemented
2. **New `server/src/routes/parent-portal.js`** with all API endpoints
3. **New `server/src/models/MeetingRequest.js`** model
4. **Update `server/src/index.js`** to register parent-portal routes
5. **Update `docs/FEATURE_INVENTORY.csv`** - Change status to "Implemented"
6. **Update `docs/MISSING_FEATURES.md`** - Remove Parent Portal from missing

---

## ⚠️ Critical Constraints

### MUST
- ✅ Read DESIGN_GUIDELINES.md FIRST (mandatory)
- ✅ Use components from `src/components/ui/` ONLY
- ✅ NO modals - use routing
- ✅ ALL entity references → `<EntityLink>`
- ✅ URL-driven state via `useURLTab()`, `useURLState()`
- ✅ Parent authorization middleware (check parent-child relationship)

### MUST NOT
- ❌ Use raw HTML (`<div>`, `<button>`, `<input>`, etc.)
- ❌ Use `alert()`, `confirm()`, or modals
- ❌ Hardcode links (`<a href>` or manual `navigate()`)
- ❌ Use local `useState` for tab/filter state (use URL state)
- ❌ Skip authorization checks in API routes

---

## 🚀 Implementation Order

1. **Read DESIGN_GUIDELINES.md** (30 min)
2. **Backend API routes** (4 hours)
   - Create `parent-portal.js` routes
   - Implement authorization middleware
   - Test with Postman/Thunder Client
3. **MeetingRequest model** (1 hour)
4. **Child Grades View** (3 hours)
5. **Child Attendance View** (3 hours)
6. **Child Documents** (2 hours)
7. **Payment Schedule** (2 hours)
8. **Meeting Request** (4 hours - includes form route)
9. **Testing & polish** (2 hours)

**Total Estimated Time**: 2 weeks (including testing)

---

## 📚 Additional Resources

- **Design System**: All components documented in `DESIGN_GUIDELINES.md`
- **Existing Portal Example**: `src/pages/portals/StudentPortal.jsx`
- **Entity Config**: `src/config/entities.js` (for EntityLink routing)
- **Auth Hooks**: `src/store/authStore.js` (for current user)
- **API Service**: `src/services/apiService.js` (for API calls)

---

## ✅ Acceptance Criteria

Feature is complete when:

1. Parent can view all 5 tabs (Grades, Attendance, Documents, Payments, Meetings)
2. Real API data is displayed (no hardcoded/mock data)
3. Parent can only access their own children's data (enforced by backend)
4. Meeting request creates new route `/parent-portal/meeting-request/new`
5. All entity references are clickable `<EntityLink>` components
6. No console errors or warnings
7. UI follows DESIGN_GUIDELINES.md exactly
8. Code passes ESLint (no warnings)
9. Documentation updated (FEATURE_INVENTORY.csv, MISSING_FEATURES.md)

---

**REMEMBER**: The DESIGN_GUIDELINES.md is your bible. Read it, follow it, respect it. Every component choice, every interaction pattern, every URL state decision is documented there. DO NOT deviate.

Good luck! 🚀
