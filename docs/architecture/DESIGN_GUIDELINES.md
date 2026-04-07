# DESIGN GUIDELINES - Zeno Component Library & UX Patterns

> **This is the authoritative reference for all UI/UX decisions in the application.**
> Every new feature, page, or modification MUST follow these guidelines to ensure consistency.

---

## Design Philosophy

> **One thing per page. Maximum space for content. Apple-style minimalism.**

Every page in the application should focus on **one main purpose**. The layout is compact but full-tailored — every component earns its place. White space is not waste; it gives the main content room to breathe.

**Principles:**
- **Focus** — Each page has one primary task. A dataset page shows data. A detail page shows one entity. A form page captures one thing. Don't combine multiple purposes.
- **Content-first** — The main content area gets maximum available space. Chrome (headers, sidebars, toolbars) stays minimal and compact. No unnecessary padding, borders, or decoration around the primary content.
- **Compact controls** — Buttons, filters, tabs, and actions are small and tight. They serve the content, not the other way around. Use `size="sm"` for secondary actions. Group related actions in `<ActionsDropdown>`.
- **Tailored components** — Every piece of UI is a purpose-built component from the library. No raw HTML, no generic divs with inline styles. If a component doesn't exist, create it — a well-made component used once is better than raw markup.
- **Progressive disclosure** — Show the essential first. Use tabs, accordions, and detail pages to reveal more. Never overwhelm with everything at once.

---

## Core Principles

### 1. Genericity First
- **NEVER use raw HTML elements** (`<div>`, `<span>`, `<button>`, `<input>`, `<select>`, `<table>`, `<h1>`...) directly in pages.
- **ALWAYS use a component from `src/components/ui/`** or `src/components/layouts/`.
- If a component is missing from the library, **add it to the library first**, then use it. Even if it's used only once today — reusability is the default assumption.

### 2. No Alerts, Confirms, or Modals
- **NEVER use `alert()`, `confirm()`, or `window.prompt()`**.
- **NEVER use modal dialogs** for primary workflows. Modals break URL routing — the user cannot bookmark, share, or navigate back to a modal state.
- **All user interactions MUST have a URL**. Forms, detail views, confirmations — everything navigates to a route.
- For destructive actions, use `ConfirmInline` (inline confirmation within the page) or navigate to a dedicated confirmation route.
- Exception: Toasts (`useToast`) are acceptable for transient success/error feedback since they don't require user interaction.

### 3. URL-Driven State
- All meaningful UI state is synced to URL query parameters.
- The user should be able to copy the URL and share the exact same view (same tab, same search, same filters, same page).
- Use `useURLState` hooks — never local `useState` for navigational state.

### 4. Deep-Linking Everywhere
Every piece of data that references another entity MUST be a clickable deep-link. The user should be able to navigate the entire data model by clicking through references.

- **In tables/lists:** Any column showing a related entity (promotion name, teacher name, module name) MUST use `<EntityLink>` — never plain text.
- **In detail pages:** Every reference to another entity (assigned teacher, linked promotion, parent cursus) MUST be an `<EntityLink>`.
- **In cards/grid views:** Entity references in card content MUST be clickable `<EntityLink>` or `<EntityBadge>`.
- **In dashboards/stats:** Entity names shown in charts legends, stat breakdowns, or activity feeds SHOULD link to the entity when practical.
- **Never build links manually:** Use `<EntityLink type="student" id={id} label={name} />` — never `<a href={...}>` or `navigate(...)` for cross-references.

```jsx
// GOOD — every entity reference is a deep-link
<ContentRow label="Promotion">
  <EntityLink type="promotion" id={student.promotionId} label={student.promoName} />
</ContentRow>

// GOOD — in a table column render
{ key: 'teacher', label: 'Enseignant', render: (row) => (
  <EntityLink type="teacher" id={row.teacherId} label={row.teacherName} variant="subtle" />
)}

// BAD — plain text for entity reference
<ContentRow label="Promotion">
  <Text>{student.promoName}</Text>
</ContentRow>

// BAD — manual navigation
<span className="cursor-pointer text-blue-500" onClick={() => navigate(`/promotions/${id}`)}>
  {promoName}
</span>
```

All entity types must be registered in `src/config/entities.js` for `<EntityLink>` to resolve paths correctly.

---

## Import Convention

All UI components are imported from the barrel:
```jsx
import { Page, PageHeader, Card, Button, Stack, Flex, ... } from '../components/ui';
```

Layout templates from:
```jsx
import { DetailLayout, FormLayout, DatasetLayout } from '../components/layouts';
```

Dataset framework:
```jsx
import Dataset from '../components/dataset/Dataset';
```

**NEVER import from individual component files** in page code — always through the index barrel.

---

## Page Types & Layout Templates

The application has exactly **4 page types**. Every page MUST use one of these patterns.

### Type 1: Dataset Page (List/Collection)

**When:** Displaying a collection of entities (students, promotions, events, payments...).

**Pattern:** Config-driven via `<Dataset configId="..." />`. No custom layout needed.

```jsx
// src/pages/pedagogy/students/index.js
export default function Students() {
  return <Dataset configId="students" />;
}
```

For pages needing custom action handling:
```jsx
export default function Planning() {
  const navigate = useNavigate();

  const handleAction = useCallback((action, payload) => {
    if (action === 'openDetail') {
      navigate(`/planning/${payload._id}`);
    }
  }, [navigate]);

  return <Dataset configId="planningEvents" onAction={handleAction} />;
}
```

**What Dataset handles automatically:**
- Page wrapper (`<Page fillHeight>`)
- Search (URL-synced via `?q=`)
- Filters (URL-synced via query params)
- Pagination (URL-synced via `?page=` and `?pageSize=`)
- View switching (URL-synced via `?view=`)
- Header integration (via `datasetUIStore`)
- Data fetching from store
- Loading/empty/error states

**Config file location:** `src/config/datasets/<entity>.config.js`

**Required config structure:**
```js
export const studentsConfig = {
  id: 'students',
  label: 'Etudiant',
  labelPlural: 'Etudiants',

  dataSource: {
    store: 'apiStore',
    dataKey: 'students',
    fetchAction: 'fetchStudents',
    dependencies: [
      { dataKey: 'promotions', fetchAction: 'fetchPromotions' }
    ],
    enricher: (item, store) => ({ ...item, promoName: ... }),
  },

  views: [
    { id: 'table', label: 'Liste', default: true },
    { id: 'grid', label: 'Grille' },
  ],

  columns: [...],
  cardConfig: { ... },
  filters: [...],

  search: {
    placeholder: 'Rechercher un etudiant...',
    fields: ['firstName', 'lastName', 'email'],
  },

  actions: {
    create: { label: 'Ajouter', path: '/students/new' },
  },
};
```

### Type 2: Detail Page (Single Entity)

**When:** Displaying a single entity's full information (student profile, promotion detail...).

**Route pattern:** `/entity/:id`

**Required hook:** `useEntityDetail`

```jsx
import { useEntityDetail } from '../../hooks/useEntityDetail';
import { useURLTab } from '../../hooks/useURLState';

export default function StudentProfile() {
  const { entity: student, loading, id, navigate, storeData } = useEntityDetail({
    store: useApiStore,
    dataKey: 'students',
    fetchAction: 'fetchStudents',
  });

  const [tab, setTab] = useURLTab('overview');

  if (loading || !student) {
    return <Page><LoadingState message="Chargement..." /></Page>;
  }

  return (
    <Page>
      <PageBreadcrumb items={[
        { label: 'Etudiants', path: '/students' },
        { label: `${student.firstName} ${student.lastName}` },
      ]} />

      <PageHeader
        title={`${student.firstName} ${student.lastName}`}
        subtitle={student.email}
        backAction={() => navigate('/students')}
        actions={<Button icon={Edit2} onClick={() => navigate(`/students/${id}/edit`)}>Modifier</Button>}
      />

      <Card>
        <Tabs value={tab} onChange={setTab}>
          <Tab value="overview" icon={Eye}>Vue generale</Tab>
          <Tab value="grades" icon={BookOpen} count={grades.length}>Notes</Tab>
        </Tabs>
      </Card>

      {tab === 'overview' && <OverviewContent student={student} />}
      {tab === 'grades' && <GradesContent studentId={id} />}
    </Page>
  );
}
```

**Alternative with DetailLayout template:**
```jsx
<DetailLayout
  title={student.firstName}
  backPath="/students"
  breadcrumbItems={[{ label: 'Etudiants', path: '/students' }, { label: student.firstName }]}
  tabs={[
    { id: 'overview', label: 'Vue generale', icon: Eye },
    { id: 'grades', label: 'Notes', icon: BookOpen },
  ]}
  activeTab={tab}
  onTabChange={setTab}
  actions={<Button>Modifier</Button>}
>
  {tab === 'overview' && <OverviewContent />}
</DetailLayout>
```

### Type 3: Form Page (Create/Edit)

**When:** Creating or editing an entity.

**Route pattern:** `/entity/new` (create) or `/entity/:id/edit` (edit)

**Use `FormPage` component:**
```jsx
export default function CursusForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { cursus, addCursus, updateCursus } = useApiStore();

  const [formData, setFormData] = useState({ name: '', description: '' });
  const [submitting, setSubmitting] = useState(false);

  // Load entity for edit mode
  useEffect(() => {
    if (isEdit && cursus.length > 0) {
      const found = cursus.find(c => String(c._id) === String(id));
      if (found) setFormData({ name: found.name, description: found.description });
    }
  }, [cursus, id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      isEdit ? await updateCursus(id, formData) : await addCursus(formData);
      navigate('/modules');
    } catch (err) { /* handle error */ }
    finally { setSubmitting(false); }
  };

  const sections = [
    {
      title: 'Informations generales',
      icon: FolderTree,
      content: (
        <>
          <FormField label="Nom" required>
            <Input value={formData.name} onChange={e => setFormData(d => ({...d, name: e.target.value}))} />
          </FormField>
          <FormField label="Description">
            <Textarea value={formData.description} onChange={e => setFormData(d => ({...d, description: e.target.value}))} />
          </FormField>
        </>
      ),
    },
  ];

  return (
    <FormPage
      title={isEdit ? 'Modifier le cursus' : 'Nouveau cursus'}
      icon={FolderTree}
      backPath="/modules"
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Enregistrer' : 'Creer'}
      submitting={submitting}
      sections={sections}
    />
  );
}
```

**Alternative with FormLayout template:**
```jsx
<FormLayout
  title="Nouveau cursus"
  backPath="/modules"
  breadcrumbItems={[{ label: 'Modules', path: '/modules' }, { label: 'Nouveau' }]}
  onSubmit={handleSubmit}
  isEdit={false}
  isSubmitting={submitting}
  isValid={!!formData.name}
>
  <FormField label="Nom" required>
    <Input ... />
  </FormField>
</FormLayout>
```

### Type 4: Dashboard / Custom Page

**When:** Dashboards, settings, reports — pages that don't fit the 3 patterns above.

**Structure:** Use `<Page>`, `<PageHeader>`, `<Card>`, and compose with library components.

```jsx
export default function Dashboard() {
  return (
    <Page>
      <PageHeader title="Tableau de bord" />
      <StatsGrid>
        <StatCard title="Etudiants" value={247} />
        <StatCard title="Promotions" value={12} />
      </StatsGrid>
      <Grid cols={2}>
        <Card><BarChart data={...} /></Card>
        <Card><DonutChart data={...} /></Card>
      </Grid>
    </Page>
  );
}
```

### Type 5: Public Page (No Auth, Token-Based)

**When:** A page accessible without login, identified by a unique token in the URL. Used for booking flows, form submissions, or any interaction with external contacts.

**Route pattern:** `/book/:token` (outside authenticated layout — no Sidebar, no Header)

**Example:** `BookingPage.jsx` — public slot booking for meeting invitations.

```jsx
// src/pages/shared/BookingPage.jsx
// Route: /book/:token (outside <Layout>, rendered directly in App.jsx)
//
// Flow:
// 1. Extract :token from URL
// 2. GET /api/book/:token → invitation data + available slots
// 3. Display session info, slots grouped by date
// 4. User selects a slot → POST /api/book/:token { slotId }
// 5. Confirmation screen with .ics calendar download
//
// Uses: Page, Card, Stack, Button, Badge from UI library
// No Sidebar, no Header — standalone public page with branding
```

**Key rules for public pages:**
- No `useAuthStore` — the token IS the authentication
- Standalone layout: no `<Sidebar>`, no `<Header>`, just branded `<Page>`
- Handle expired/invalid tokens gracefully (friendly error screen, not a redirect to login)
- Use `<Stepper>` for multi-step flows (select slot, confirm, done)

### Portal Pattern (Role-Specific Authenticated Shell)

**When:** An external user type (student, partner) has their own portal with a dedicated layout and navigation.

**Existing portals:**
- **Student Portal** (`/student-portal`) — student-facing view with tabs (Dashboard, Meetings, etc.)
- **Partner Portal** (`/partner-portal`) — partner-facing view with Dashboard, Meetings, Profile

**Route pattern:** `/partner-portal`, `/partner-portal/meetings`, etc. (outside main admin layout)

**Structure:** Each portal has its own shell component (`PartnerPortal.jsx`) that handles:
- Portal-specific authentication (e.g., `partnerAuth.js` routes)
- Tab-based navigation via `useURLTab`
- Sub-pages in a `partner/` directory (Dashboard, Meetings, Profile)

```jsx
// src/pages/portals/PartnerPortal.jsx
// Route: /partner-portal (outside <Layout>)
// Auth: partnerAuth (separate from main authStore)
// Tabs: Dashboard | Meetings | Profile
```

**Adding a new portal type:**
1. Create shell component in `src/pages/portals/` (e.g., `AlumniPortal.jsx`)
2. Create sub-pages in `src/pages/portals/alumni/` directory
3. Add auth routes in `server/src/routes/` (e.g., `alumniAuth.js`, `alumniPortal.js`)
4. Add route in `App.jsx` outside the main `<Layout>` wrapper

---

## Navigation & Routing

### Route Convention

Every entity follows the CRUD route pattern:
```
/entity            → Dataset (list view)
/entity/new        → FormPage (create)
/entity/:id        → Detail page
/entity/:id/edit   → FormPage (edit)
```

**URL parameter:** Always `:id` for the primary entity. Never `:studentId`, `:promotionId`, etc.
**Exception:** Nested secondary params keep entity-specific names: `/students/:id/pedagogical/tig/:tigId/activity`

### Route Configuration

All routes MUST be registered in `src/config/routes.js`:
```js
'student-profile': {
  path: '/students/:id',
  label: 'Profil Etudiant',
  breadcrumb: ['Pedagogie', 'Etudiants', 'Profil'],
  parent: 'students',
  entityType: 'student',
}
```

### Breadcrumb

The `<Breadcrumb>` component (rendered in Header) is **automatic** — it reads the current route from `routes.js` and builds breadcrumb items with contextual dropdown navigation for parent modules.

For custom breadcrumbs on detail/form pages, use `<PageBreadcrumb>`:
```jsx
<PageBreadcrumb items={[
  { label: 'Etudiants', path: '/students' },
  { label: student.firstName },  // Last item = no path = current page
]} />
```

### Entity Deep-Linking

Use `<EntityLink>` for cross-references between entities — never build links manually:
```jsx
// Renders a clickable link navigating to /promotions/:id
<EntityLink type="promotion" id={student.promotionId} label={student.promoName} />

// Badge variant
<EntityBadge type="student" entity={student} showIcon />

// Subtle (muted until hover)
<EntityLink type="module" id={moduleId} label={moduleName} variant="subtle" />
```

Entity types and paths are centralized in `src/config/entities.js`.

### Navigation Actions

- **Back button:** Use `<PageHeader backAction={...} />` or `<FormPage backPath="..." />`
- **List → Detail:** Row click navigates to `/entity/:id`
- **Detail → Edit:** Button navigates to `/entity/:id/edit`
- **Form → Cancel:** Navigates back to list or detail
- **Form → Submit:** Navigates to list or detail after success

---

## Header & Topbar

The Header (`src/components/Layout/Header.jsx`) renders **contextual controls** based on the current page:

### On Dataset Pages
The Header reads from `datasetUIStore` and renders:
1. **Auto-breadcrumb** from route config
2. **Search input** (synced to `?q=` URL param)
3. **View toggle** (`TabList` + `TabItem` with `VIEW_ICONS`)
4. **Results count** (`filteredCount / totalCount`)
5. **Dataset actions** (e.g., "Ajouter" button)

### On Non-Dataset Pages
The Header renders:
1. **Auto-breadcrumb** from route config
2. Nothing else — the page controls its own content

**Do NOT duplicate Header controls in page content.** The Dataset component handles the Header bridge automatically.

---

## Tabs

### Two Tab Systems (never mix them)

| Component | Style | Usage | URL-synced? |
|-----------|-------|-------|-------------|
| `TabList` + `TabItem` | Compact pill toggle | View switching in headers | Via Dataset |
| `Tabs` + `Tab` + `TabPanel` | Underline with labels | Content sections in page body | Yes, via `useURLTab` |

### Content Tabs (page body)
```jsx
const [tab, setTab] = useURLTab('overview'); // Synced to ?tab=overview

<Card>
  <Tabs value={tab} onChange={setTab}>
    <Tab value="overview" icon={Eye}>Vue generale</Tab>
    <Tab value="grades" icon={BookOpen} count={5}>Notes</Tab>
    <Tab value="attendance" icon={Clock}>Assiduite</Tab>
  </Tabs>
</Card>

{tab === 'overview' && <OverviewContent />}
{tab === 'grades' && <GradesContent />}
```

### View Toggle Tabs (headers)
```jsx
<TabList value={activeView} onChange={setView}>
  <TabItem value="table" icon={VIEW_ICONS.table} title="Liste" />
  <TabItem value="grid" icon={VIEW_ICONS.grid} title="Grille" />
</TabList>
```

---

## Pagination

### In Dataset Pages
Pagination is **automatic** — handled by the Dataset component. URL-synced via `?page=` and `?pageSize=`.

Uses `<FullPagination>` which includes:
- Item range display ("1-15 sur 247")
- Page numbers with ellipsis
- Page size selector (15, 30, 50, 100)

### In Custom Contexts
```jsx
<Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
<SimplePagination ... />  // Minimal, for embedded use
<FullPagination ... />    // Complete, with count + size selector
```

---

## Search & Filters

### In Dataset Pages
Configured in the dataset config — the Dataset component and Header handle everything:
```js
search: {
  placeholder: 'Rechercher un etudiant...',
  fields: ['firstName', 'lastName', 'email'],
},
filters: [
  {
    id: 'promotion',
    label: 'Promotion',
    field: 'promotionId',
    optionsSource: { store: 'apiStore', dataKey: 'promotions', labelField: 'name' },
  },
  {
    id: 'status',
    label: 'Statut',
    field: 'status',
    options: [
      { value: '', label: 'Tous les statuts' },
      { value: 'active', label: 'Actif' },
      { value: 'inactive', label: 'Inactif' },
    ],
  },
],
```

### In Custom Contexts
```jsx
<FilterBar
  search={search}
  onSearchChange={setSearch}
  searchPlaceholder="Rechercher..."
  actions={<ResultsCount count={filtered.length} total={all.length} label="resultat" />}
>
  <FilterSelect value={status} onChange={setStatus} options={statusOptions} placeholder="Statut" />
</FilterBar>
```

---

## Data Display

### Tables
```jsx
// In Dataset configs — automatic via column definitions
columns: [
  { key: 'name', label: 'Nom', sortable: true },
  { key: 'email', label: 'Email' },
  { key: 'status', label: 'Statut', render: 'badge', renderConfig: { colorMap: { active: 'success' } } },
]

// For custom inline tables (in detail pages)
<DataTable
  columns={[...]}
  data={items}
  onRowClick={(row) => navigate(`/entity/${row._id}`)}
/>
```

### Cards / Grid View
Defined in dataset config via `cardConfig`:
```js
cardConfig: {
  title: (item) => `${item.firstName} ${item.lastName}`,
  subtitle: (item) => item.email,
  badges: (item) => [{ label: item.status, color: 'success' }],
  avatar: (item) => ({ firstName: item.firstName, lastName: item.lastName }),
}
```

### Stats
```jsx
<StatsGrid>
  <StatCard title="Total" value={247} trend={+12} trendLabel="ce mois" />
  <StatCard title="Actifs" value={230} color="success" />
</StatsGrid>
```

### Mini Dataset (in detail page tabs)
For sub-lists within a detail page:
```jsx
<MiniDatasetSection
  title="Modules"
  icon={BookOpen}
  emptyTitle="Aucun module"
  data={modules}
  renderItem={(module) => (
    <Flex justify="between">
      <EntityLink type="module" entity={module} />
      <Badge>{module.status}</Badge>
    </Flex>
  )}
  addPath={`/modules/new?cursusId=${id}`}
  addLabel="Ajouter un module"
  draggable
  onReorder={handleReorder}
/>
```

---

## Forms

### Form Components

| Component | Usage |
|-----------|-------|
| `FormPage` | Full-page form with sections, back button, submit footer |
| `FormLayout` | Alternative form template with breadcrumb + action bar |
| `FormField` | Label + input wrapper with error/hint |
| `FormRow` | Horizontal grid for side-by-side fields |
| `Input` | Text input |
| `Textarea` | Multi-line text |
| `SearchableSelect` | **Primary select** — searchable dropdown for selecting from existing data |
| `ChipInput` | Multi-value input with creation — user can type new entries (tags, skills, etc.) |
| `SkillsChipInput` | Specialized ChipInput for skills with auto-suggest |
| `NumberInput` | Numeric input with min/max/step |
| `DateInput` / `TimeInput` / `DateTimeInput` | Date/time pickers |
| `Checkbox` / `CheckboxGroup` | Checkboxes |
| `Radio` / `RadioGroup` | Radio buttons |
| `Toggle` / `ToggleGroup` | Toggle switches |
| `FileInput` / `FileDropzone` | File upload |
| `ColorPicker` | Color selection |
| `RichTextEditor` / `CodeEditor` | Rich text / code |

### Select Component Choice

Choosing the right select component is critical for UX:

| Component | When to use | Example |
|-----------|------------|---------|
| `SearchableSelect` | Selecting **one value** from existing options, especially when the list is long (>10 items) | Promotion, Module, Teacher, Room |
| `ChipInput` | Selecting **multiple values**, especially when the user can **create new entries** that become reusable data | Tags, Skills, Keywords, Categories |
| `SkillsChipInput` | Same as ChipInput but with skill-specific auto-suggest | Competences, Technologies |
| `Select` | **Only** for short enums (2-5 static options) where search is unnecessary | Status (Active/Inactive), Type (A/B/C), Gender |
| `FilterSelect` | **Only** inside `<FilterBar>` for dataset filtering — never in forms | Dataset filters |

```jsx
// GOOD — SearchableSelect for entity selection
<FormField label="Promotion">
  <SearchableSelect
    options={promotions.map(p => ({ value: p._id, label: p.name }))}
    value={formData.promotionId}
    onChange={(val) => setFormData(d => ({ ...d, promotionId: val }))}
    placeholder="Rechercher une promotion..."
  />
</FormField>

// GOOD — ChipInput for user-creatable multi-values
<FormField label="Tags">
  <ChipInput
    value={formData.tags}
    onChange={(tags) => setFormData(d => ({ ...d, tags }))}
    placeholder="Ajouter des tags..."
    suggestions={existingTags}
    allowCreate
  />
</FormField>

// GOOD — Select for short static enums
<FormField label="Statut">
  <Select value={formData.status} onChange={...}>
    <option value="active">Actif</option>
    <option value="inactive">Inactif</option>
  </Select>
</FormField>

// BAD — Don't use Select for long lists
<Select value={formData.promotionId}>
  {promotions.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
</Select>

// BAD — Don't use FilterSelect in forms
<FilterSelect options={promotions} value={...} onChange={...} />
```

### Form Pattern
```jsx
<FormField label="Nom complet" required hint="Prenom et nom de famille">
  <Input
    value={formData.name}
    onChange={(e) => setFormData(d => ({ ...d, name: e.target.value }))}
    placeholder="Jean Dupont"
  />
</FormField>

<FormRow cols={2}>
  <FormField label="Email" required>
    <Input type="email" ... />
  </FormField>
  <FormField label="Telephone">
    <Input type="tel" ... />
  </FormField>
</FormRow>
```

---

## Feedback & States

### Loading
```jsx
<LoadingState message="Chargement des donnees..." />  // Full-page loading
<LoadingSpinner />                                      // Inline spinner
<Skeleton />                                            // Skeleton placeholder
<LoadingPlaceholder lines={3} />                        // Line skeleton
```

### Empty
```jsx
<EmptyState
  icon={Users}
  title="Aucun etudiant"
  description="Commencez par ajouter des etudiants"
  action={() => navigate('/students/new')}
  actionLabel="Ajouter un etudiant"
  actionIcon={Plus}
/>

<NoResults query={search} onClear={() => setSearch('')} />
```

### Success/Error Feedback
```jsx
const { addToast } = useToast();
addToast({ type: 'success', message: 'Etudiant cree avec succes' });
addToast({ type: 'error', message: 'Erreur lors de la sauvegarde' });
```

### Inline Confirmation (instead of confirm dialog)
```jsx
<ConfirmInline
  message="Supprimer cet element ?"
  onConfirm={handleDelete}
  variant="danger"
/>
```

---

## Layout Primitives

| Component | Purpose | Default Props |
|-----------|---------|---------------|
| `Page` | Page wrapper, consistent spacing | `fillHeight` for datasets |
| `PageHeader` | Title + subtitle + back button + actions | — |
| `PageBreadcrumb` | Custom breadcrumb items | Auto: `<Breadcrumb>` |
| `SectionHeader` | Section title with optional actions | — |
| `Card` | Content container | `hover`, `bordered` |
| `Stack` | Vertical layout | `gap={4}` |
| `Flex` | Flexible row/column | `direction`, `align`, `justify`, `gap` |
| `Inline` | Horizontal items | `gap={2}`, `align="center"` |
| `Grid` | CSS Grid | `cols`, `gap` |
| `Divider` | Horizontal rule | — |
| `Spacer` | Flex spacer (`flex-1`) | — |
| `Center` | Center content | — |
| `Toolbar` | Horizontal toolbar | — |
| `ToolbarLeft` / `ToolbarRight` | Toolbar sections | — |
| `ActionBar` | Sticky action bar for forms | — |

---

## Specialized Views

| Component | Purpose |
|-----------|---------|
| `Kanban` + `KanbanColumn` + `KanbanCard` | Kanban board view |
| `Calendar` + `CalendarHeader` + `CalendarDay` | Calendar view |
| `Gantt` + `GanttHeader` + `GanttRow` | Gantt chart view |
| `Accordion` + `AccordionItem` | Collapsible sections |
| `Stepper` / `VerticalStepper` | Step-by-step progress (booking flows, invitations) |
| `DatePicker` / `DateRangePicker` | Date selection |

### Multi-Step Invitation Flow Pattern

For flows where an admin sends invitations and an external contact completes a multi-step action (e.g., meeting booking), use the `<Stepper>` component:

**Admin side** (MeetingSessionDetail, invite tab):
1. Select audience via `AudienceSelector`
2. Choose channel (email / WhatsApp)
3. Send invitations (generates unique tokens)
4. Track invitation statuses in a table

**Contact side** (BookingPage, public):
1. Token validation (automatic on page load)
2. Slot selection (grouped by date, card-based)
3. Confirmation + .ics download

---

## Data Display Components

| Component | Purpose |
|-----------|---------|
| `Badge` / `StatusBadge` | Status labels |
| `Avatar` / `AvatarGroup` | User avatars |
| `ProgressBar` / `CircularProgress` | Progress indicators |
| `Tooltip` | Hover information |
| `BarChart` / `LineChart` / `DonutChart` / `ScatterPlot` / `SparkLine` | Charts |
| `ContentGrid` / `ContentRow` / `LabelValue` | Key-value displays |
| `InfoRow` / `Description` / `Title` / `Muted` | Text patterns |

---

## Typography

All text MUST use typography components:

| Component | Usage |
|-----------|-------|
| `Heading` | Page/section headings |
| `Text` | Body text |
| `Label` | Form labels, metadata labels |
| `Caption` | Small annotations |
| `Small` | Fine print |
| `Strong` | Bold emphasis |
| `Code` | Code snippets |
| `TextLink` | Inline links |

---

## Button Variants

| Variant | Usage |
|---------|-------|
| `primary` | Default action (text link style, blue) |
| `primary-solid` | Primary CTA (filled) |
| `secondary` | Secondary actions (muted) |
| `ghost` | Subtle actions (toolbar icons) |
| `danger` | Destructive actions (red) |
| `danger-ghost` | Subtle destructive (red text) |

Sizes: `sm`, `md`, `lg`

```jsx
<Button variant="primary-solid" icon={Plus} size="sm">Ajouter</Button>
<Button variant="danger" icon={Trash2}>Supprimer</Button>
<IconButton icon={MoreVertical} variant="ghost" />
```

---

## Dropdown Menus

```jsx
<Dropdown trigger={<IconButton icon={MoreVertical} />}>
  <DropdownItem icon={Edit2} onClick={handleEdit}>Modifier</DropdownItem>
  <DropdownItem icon={Copy} onClick={handleDuplicate}>Dupliquer</DropdownItem>
  <DropdownDivider />
  <DropdownItem icon={Trash2} onClick={handleDelete} variant="danger">Supprimer</DropdownItem>
</Dropdown>

// Actions dropdown (common pattern for row actions)
<ActionsDropdown actions={[
  { label: 'Modifier', icon: Edit2, onClick: handleEdit },
  { label: 'Supprimer', icon: Trash2, onClick: handleDelete, variant: 'danger' },
]} />
```

---

## State Management

### Stores

| Store | Purpose | Import |
|-------|---------|--------|
| `apiStore` | All entity data + CRUD + fetch actions | `useApiStore` |
| `appStore` | Legacy data (pedagogicalTeam, notifications, UI state) | `useAppStore` |
| `admissionsStore` | Admissions pipeline actions | `useAdmissionsStore` |
| `datasetUIStore` | Header ↔ Dataset bridge | `useDatasetUIStore` |
| `authStore` | Authentication state | `useAuthStore` |

### Data Flow
1. **Dataset config** declares `dataSource.dataKey` and `fetchAction`
2. **`useDatasetData` hook** auto-fetches on mount (with global dedup)
3. **Store** holds data in `apiStore[dataKey]` array
4. **Enricher** (if configured) joins data from dependencies
5. **Components** consume via Zustand selectors

---

## URL State Hooks

| Hook | URL Param | Purpose |
|------|-----------|---------|
| `useURLState(key, default)` | Custom | Generic URL state |
| `useURLTab(default)` | `?tab=` | Tab navigation |
| `useURLPage(default)` | `?page=` | Pagination |
| `useURLSearch()` | `?q=` | Search input |
| `useURLFilter(key, default)` | `?key=` | Filter values |

Auto-cleanup: resets to `null` when value equals default (clean URLs).

---

## Dataset Views & VIEW_ICONS

Available dataset views are mapped in `src/components/dataset/constants.js`:

| View ID | Icon | Usage |
|---------|------|-------|
| `table` | `List` | Table/list view (default) |
| `grid` | `LayoutGrid` | Card grid view |
| `calendar` | `Calendar` | Calendar view |
| `kanban` | `Columns3` | Kanban board |
| `planning` | `CalendarRange` | Planning view |
| `week` | `CalendarDays` | Weekly view |
| `day` | `Clock` | Daily view |
| `month` | `Calendar` | Monthly view |
| `gantt` | `GanttChart` | Gantt chart |

To add a new view type: add it to `VIEW_ICONS` in `constants.js`, then reference it in dataset configs.

---

## File Structure Convention

```
src/
├── components/
│   ├── ui/              # Reusable UI primitives (the component library)
│   │   ├── index.js     # Barrel export — ONLY import from here
│   │   ├── Button.jsx
│   │   ├── Card.jsx
│   │   └── ...
│   ├── layouts/         # Page layout templates
│   │   ├── DetailLayout.jsx
│   │   ├── FormLayout.jsx
│   │   ├── DatasetLayout.jsx
│   │   └── index.js
│   ├── dataset/         # Dataset framework
│   │   ├── Dataset.jsx
│   │   ├── constants.js
│   │   ├── hooks/
│   │   ├── renderers/
│   │   └── views/
│   └── Layout/          # App shell (Sidebar, Header)
│       ├── Sidebar.jsx
│       ├── Header.jsx
│       └── index.js
├── config/
│   ├── datasets/        # Dataset configs (one per entity)
│   ├── entities.js      # Entity types registry (for EntityLink)
│   └── routes.js        # Route definitions (for Breadcrumb)
├── hooks/
│   ├── useEntityDetail.js
│   ├── useURLState.js
│   └── index.js
├── pages/               # Feature pages (organized by module)
│   ├── pedagogy/
│   │   ├── students/
│   │   │   ├── index.js          # Dataset page
│   │   │   ├── StudentProfile.jsx # Detail page
│   │   │   └── StudentForm.jsx    # Form page
│   │   └── modules/
│   │       ├── ...
│   └── ...
└── store/
    ├── apiStore.js
    ├── appStore.js
    ├── datasetUIStore.js
    └── ...
```

---

## Row & Card Click Behavior

### The whole element is the click target

In list/table and grid/card views, **the entire row or card MUST be clickable** to navigate to the detail page. Users should never need to hunt for a small icon button to access details.

```jsx
// Dataset config — GOOD: detailPath makes rows clickable
{
  id: 'students',
  detailPath: '/students/:id',  // Row click → navigate to detail
  actions: {
    row: [
      { id: 'edit', icon: 'Edit2', navigateTo: '/students/:id/edit' },
      { id: 'delete', icon: 'Trash2', confirm: true },
    ],
  },
}

// BAD: Eye/Pencil icon as the only way to access detail
{
  actions: {
    row: [
      { id: 'view', icon: 'Eye', navigateTo: '/students/:id' },  // Don't do this
    ],
  },
}
```

**Rules:**
1. Every dataset config with a detail page MUST have `detailPath` set — this makes rows/cards clickable automatically.
2. Row action icons (`Edit2`, `Trash2`, etc.) are for **secondary actions** (edit, delete, duplicate) — never for viewing.
3. **Never use `Eye` icon** as a row action to navigate to detail — that's what the row click does.
4. Grid cards in `cardConfig` are automatically clickable via the same `detailPath` mechanism.
5. For custom tables (non-Dataset), always pass `onRowClick` to `<DataTable>`.

```jsx
// Custom DataTable — always define onRowClick
<DataTable
  columns={columns}
  data={items}
  onRowClick={(row) => navigate(`/entity/${row._id}`)}
/>
```

---

## Responsive Design

### Mobile-first principles

The application MUST be usable on tablets (768px+) and degrade gracefully on mobile (320px+).

**Layout rules:**
1. Use `<Grid cols={...}>` with responsive breakpoints — never hardcode widths.
2. Use `<FormRow cols={2}>` for side-by-side form fields — it auto-stacks on mobile.
3. Dashboard stat grids should use `<StatsGrid>` which handles responsive automatically.
4. Tables should use `<DataTable>` which handles horizontal scroll on narrow screens.
5. Sidebars and multi-panel layouts should collapse on mobile (use Tailwind breakpoints).

**What to avoid:**
- Fixed pixel widths on containers (`width: 400px`) — use `max-w-*` or responsive classes
- Side-by-side layouts that don't stack on mobile
- Small click targets (< 44px) for touch
- Horizontal scrolling except on data tables
- Text truncation that hides critical information

**Responsive patterns:**
```jsx
// GOOD — responsive grid
<Grid cols={{ base: 1, md: 2, lg: 3 }} gap={4}>
  <Card>...</Card>
  <Card>...</Card>
  <Card>...</Card>
</Grid>

// GOOD — FormRow auto-stacks on mobile
<FormRow cols={2}>
  <FormField label="Prenom"><Input ... /></FormField>
  <FormField label="Nom"><Input ... /></FormField>
</FormRow>

// GOOD — responsive padding/sizing via Tailwind
<div className="p-4 md:p-6 lg:p-8">

// BAD — fixed width
<div style={{ width: '600px' }}>
```

---

## Page Complexity

### Complexity Levels

Pages are classified by complexity to guide development and review:

| Level | Max Lines | Max useState | Max Nesting | Examples |
|-------|-----------|-------------|-------------|----------|
| **Simple** | < 200 | 0-3 | 1 | Dataset wrapper, simple form |
| **Standard** | 200-500 | 3-8 | 2 | Detail page, standard form, dashboard |
| **Complex** | 500-800 | 8-12 | 3 | Multi-tab detail, rich form, analytics |
| **Critical** | 800+ | 12+ | 4+ | Needs review & decomposition |

### When a page is too complex

If a page exceeds **800 lines** or **12 useState hooks**, it MUST be decomposed:

1. **Extract sub-components** into the page's `components/` directory
2. **Extract custom hooks** for state logic (`useImportFlow`, `useTemplateEditor`, etc.)
3. **Split tabs into separate files** — each tab panel can be its own component
4. **Use URL routing** instead of local state for sub-views — each "mode" should be a route

### Complex Page Patterns

**Settings-style pages** (many independent sections):
```
settings/
  Settings.jsx          ← 73 lines, just tab routing
  components/
    UsersTab.jsx         ← focused, ~150 lines
    RolesTab.jsx         ← focused, ~400 lines
    IntegrationsTab.jsx  ← focused, ~500 lines
```
This is the **ideal pattern** — the parent page is tiny, each tab is independent.

**Builder/Editor pages** (TemplateBuilder, RetroPlanning):
- These inherently need complex state for canvas/drag interactions
- Extract rendering logic into sub-components (`PdfRenderer`, `FieldEditor`)
- Extract state management into custom hooks (`useCanvasDrawing`, `usePlanningDrag`)
- Keep the main page as an orchestrator (< 300 lines ideally)

**Import/Export pages** (DataImport, ImportPaymentsPage):
- Each entity type should be its own importer component
- Shared CSV parsing logic should be in a hook or utility
- Preview/validation flows should be separate components

### Anti-patterns to avoid

- **God components** (1000+ lines with 15+ useState) — always decompose
- **Tabs-in-tabs** — if a tab has its own tabs, it should be a separate page
- **Modal-in-modal** — never nest modals; use URL routing instead
- **Inline sub-components** — extract any component defined inside another component's render

---

## Checklist for New Features

When adding a new entity/feature:

1. [ ] **Dataset config** in `src/config/datasets/<entity>.config.js` + register in `index.js`
2. [ ] **Routes** in `src/config/routes.js` (list, detail, new, edit)
3. [ ] **Entity type** in `src/config/entities.js` (for EntityLink)
4. [ ] **Store actions** in `src/store/apiStore.js` (fetch, add, update, delete)
5. [ ] **Pages:**
   - `index.js` — Dataset wrapper (`<Dataset configId="..." />`)
   - `EntityDetail.jsx` — Detail page with `useEntityDetail` + `useURLTab`
   - `EntityForm.jsx` — Form page with `FormPage` or `FormLayout`
6. [ ] **App routes** in `src/App.jsx` for React Router
7. [ ] **Sidebar** entry in `src/components/Layout/Sidebar.jsx`
8. [ ] **Server** model + routes if backend-persisted

### Before Submitting

**Design philosophy:**
- [ ] Page focuses on ONE main thing — no multi-purpose pages
- [ ] Main content gets maximum space — chrome is compact and minimal
- [ ] Page is under 800 lines; if not, components are extracted

**No raw HTML / browser APIs:**
- [ ] No raw HTML elements in page code (`<button>`, `<label>`, `<h1>`, `<table>`, etc.)
- [ ] No `alert()`, `confirm()`, or modals for primary create/edit flows
- [ ] Components imported from barrel (`../components/ui`)

**URL & deep-linking:**
- [ ] All navigational state synced to URL (`useURLTab`, `useURLSearch`, `useURLPage`)
- [ ] ALL entity references use `<EntityLink>` — tables, detail pages, cards, everywhere
- [ ] Entity type registered in `src/config/entities.js`
- [ ] Dataset configs have `detailPath` set — rows/cards are clickable

**Components & UX:**
- [ ] `SearchableSelect` for entity selection, `ChipInput` for tagging — not `Select` for long lists
- [ ] `FilterSelect` only used inside `<FilterBar>` — never in forms
- [ ] No `Eye` icon as row action for detail navigation — row click handles that
- [ ] Loading, empty, and error states handled

**Responsive & quality:**
- [ ] Responsive: layouts use `<Grid>`, `<FormRow>`, `<StatsGrid>` — no fixed pixel widths
- [ ] No fixed pixel widths on containers — use responsive utilities
