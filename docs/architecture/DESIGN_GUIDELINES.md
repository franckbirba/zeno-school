# DESIGN GUIDELINES - Zeno Component Library & UX Patterns

> **This is the authoritative reference for all UI/UX decisions in the application.**
> Every new feature, page, or modification MUST follow these guidelines to ensure consistency.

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
| `Select` | Dropdown select |
| `SearchableSelect` | Select with search/filter |
| `NumberInput` | Numeric input with min/max/step |
| `DateInput` / `TimeInput` / `DateTimeInput` | Date/time pickers |
| `Checkbox` / `CheckboxGroup` | Checkboxes |
| `Radio` / `RadioGroup` | Radio buttons |
| `Toggle` / `ToggleGroup` | Toggle switches |
| `FileInput` / `FileDropzone` | File upload |
| `ChipInput` / `SkillsChipInput` | Tag/chip inputs |
| `ColorPicker` | Color selection |
| `RichTextEditor` / `CodeEditor` | Rich text / code |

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
| `Stepper` / `VerticalStepper` | Step-by-step progress |
| `DatePicker` / `DateRangePicker` | Date selection |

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
- [ ] No raw HTML elements in page code
- [ ] No `alert()`, `confirm()`, or modals for primary flows
- [ ] All navigational state synced to URL
- [ ] All entity references use `<EntityLink>`
- [ ] Loading, empty, and error states handled
- [ ] Components imported from barrel (`../components/ui`)
