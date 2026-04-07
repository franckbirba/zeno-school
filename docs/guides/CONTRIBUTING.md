# Guide de contribution — Zeno

Ce guide est destiné aux développeurs qui rejoignent le projet. Il couvre le workflow, les patterns obligatoires et la checklist PR.

---

## 1. Setup

Voir le [README](../../README.md) pour le démarrage Docker ou sans Docker. Le prérequis minimum est Node 22.

---

## 2. Workflow Git

### Branches

```
feature/<description>   # Nouvelle fonctionnalité
fix/<description>       # Correction de bug
refactor/<description>  # Refactoring
docs/<description>      # Documentation uniquement
```

Exemples : `feature/student-import`, `fix/grades-calculation`, `refactor/admissions-dataset`

### Commits (Conventional Commits)

```
<type>(<scope>): <sujet>
```

| Type | Usage |
|------|-------|
| `feat` | Nouvelle fonctionnalité |
| `fix` | Correction de bug |
| `refactor` | Refactoring sans changement de comportement |
| `docs` | Documentation |
| `test` | Ajout/modification de tests |
| `chore` | Maintenance (deps, config, scripts) |

Exemples :
```
feat(admissions): add kanban drag-and-drop between stages
fix(grades): resolve weighted average calculation for retakes
refactor(students): migrate list page to Dataset framework
docs(contributing): update API call pattern
```

---

## 3. La règle fondamentale : lire DESIGN_GUIDELINES.md en premier

Avant d'écrire ou modifier une page, lire :

```
docs/architecture/DESIGN_GUIDELINES.md
```

Ce document est la référence autoritaire pour toute décision UI/UX. Il couvre les 4 types de pages, la bibliothèque de composants, les patterns d'état, les règles de navigation.

**Ce n'est pas optionnel.** Toute PR qui ignore ces guidelines sera refusée.

---

## 4. Les 4 types de pages

### Type 1 — Dataset (liste d'entités)

Pour toute collection : étudiants, promotions, candidats, paiements...

```jsx
// src/pages/pedagogy/students/index.js
export default function Students() {
  return <Dataset configId="students" />;
}
```

C'est tout. Le Dataset gère automatiquement : pagination, recherche, filtres, vue table/grille, état URL, loading/empty states, intégration Header.

La config vit dans `src/config/datasets/<entity>.config.js` :

```js
export const studentsConfig = {
  id: 'students',
  label: 'Etudiant',
  labelPlural: 'Etudiants',
  dataSource: {
    store: 'apiStore',
    dataKey: 'students',
    fetchAction: 'fetchStudents',
  },
  views: [{ id: 'table', label: 'Liste', default: true }],
  columns: [
    { key: 'lastName', label: 'Nom', sortable: true },
    { key: 'email', label: 'Email' },
  ],
  search: { placeholder: 'Rechercher...', fields: ['firstName', 'lastName', 'email'] },
  actions: { create: { label: 'Ajouter', path: '/students/new' } },
  detailPath: '/students/:id',  // rend les lignes cliquables
};
```

### Type 2 — Detail (fiche entité)

Route : `/entity/:id`

```jsx
import { useEntityDetail } from '../../hooks/useEntityDetail';
import { useURLTab } from '../../hooks/useURLState';
import { Page, PageHeader, PageBreadcrumb, Card, Tabs, Tab, LoadingState, Button } from '../../components/ui';

export default function StudentProfile() {
  const { entity: student, loading, id, navigate } = useEntityDetail({
    store: useApiStore,
    dataKey: 'students',
    fetchAction: 'fetchStudents',
  });

  const [tab, setTab] = useURLTab('overview');

  if (loading || !student) return <Page><LoadingState message="Chargement..." /></Page>;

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
          <Tab value="overview">Vue générale</Tab>
          <Tab value="grades" count={student.grades?.length}>Notes</Tab>
        </Tabs>
      </Card>
      {tab === 'overview' && <OverviewTab student={student} />}
      {tab === 'grades' && <GradesTab studentId={id} />}
    </Page>
  );
}
```

### Type 3 — Form (créer / modifier)

Routes : `/entity/new` et `/entity/:id/edit`

```jsx
export default function StudentForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;
  const { students, addStudent, updateStudent } = useApiStore();
  const [formData, setFormData] = useState({ firstName: '', lastName: '', email: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit) {
      const found = students.find(s => String(s._id) === String(id));
      if (found) setFormData({ firstName: found.firstName, lastName: found.lastName, email: found.email });
    }
  }, [students, id, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      isEdit ? await updateStudent(id, formData) : await addStudent(formData);
      navigate('/students');
    } finally { setSubmitting(false); }
  };

  return (
    <FormPage
      title={isEdit ? 'Modifier l\'étudiant' : 'Nouvel étudiant'}
      backPath="/students"
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Enregistrer' : 'Créer'}
      submitting={submitting}
      sections={[{
        title: 'Identité',
        content: (
          <FormRow cols={2}>
            <FormField label="Prénom" required>
              <Input value={formData.firstName} onChange={e => setFormData(d => ({ ...d, firstName: e.target.value }))} />
            </FormField>
            <FormField label="Nom" required>
              <Input value={formData.lastName} onChange={e => setFormData(d => ({ ...d, lastName: e.target.value }))} />
            </FormField>
          </FormRow>
        ),
      }]}
    />
  );
}
```

### Type 4 — Dashboard / page custom

Pour les tableaux de bord, rapports, paramètres.

```jsx
export default function Dashboard() {
  return (
    <Page>
      <PageHeader title="Tableau de bord" />
      <StatsGrid>
        <StatCard title="Etudiants" value={247} trend={+12} trendLabel="ce mois" />
        <StatCard title="Promotions actives" value={4} />
      </StatsGrid>
      <Grid cols={2}>
        <Card><BarChart data={admissionsData} /></Card>
        <Card><DonutChart data={statusData} /></Card>
      </Grid>
    </Page>
  );
}
```

---

## 5. Bibliothèque de composants

### Import — toujours via le barrel

```jsx
// CORRECT
import { Page, PageHeader, Card, Button, Stack, Flex, FormField, Input, Badge } from '../../components/ui';

// INCORRECT — jamais depuis un fichier individuel
import Button from '../../components/ui/Button';
```

### Jamais de HTML brut dans les pages

```jsx
// INTERDIT
<div className="flex gap-4">
  <button onClick={handleSave}>Enregistrer</button>
  <h2>Titre de section</h2>
  <table>...</table>
</div>

// CORRECT
<Flex gap={4}>
  <Button variant="primary-solid" onClick={handleSave}>Enregistrer</Button>
  <Heading>Titre de section</Heading>
  <DataTable columns={cols} data={rows} onRowClick={handleRowClick} />
</Flex>
```

### Pas de `alert()`, `confirm()`, ni modals pour les flux principaux

```jsx
// INTERDIT
if (confirm('Supprimer ?')) deleteStudent(id);

// CORRECT — Toast pour le feedback transitoire
const { addToast } = useToast();
addToast({ type: 'success', message: 'Etudiant supprimé' });

// CORRECT — ConfirmInline pour les actions destructives
<ConfirmInline message="Supprimer cet étudiant ?" onConfirm={() => deleteStudent(id)} variant="danger" />
```

### Références entre entités — toujours `<EntityLink>`

```jsx
// INTERDIT
<Text>{student.promoName}</Text>
<span onClick={() => navigate(`/promotions/${id}`)}>{promoName}</span>

// CORRECT
<EntityLink type="promotion" id={student.promotionId} label={student.promoName} />
```

---

## 6. Appels API

Utiliser `apiUrl()` depuis `src/config/api.js`. Ne jamais écrire d'URL en dur.

```js
import { apiUrl } from '../config/api';

// GET
const res = await fetch(apiUrl('students'));
const data = await res.json();

// POST
const res = await fetch(apiUrl('students'), {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(payload),
});

// Avec paramètre
const res = await fetch(apiUrl(`students/${id}/grades`));
```

`apiUrl()` résout automatiquement :
- Dev : `http://localhost:3001/api/students`
- Prod : `https://zeno.epitools.bj/api/students`

Documentation complète des endpoints :
- Dev : http://localhost:3001/api/docs
- Prod : https://zeno.epitools.bj/api/docs

---

## 7. Stores

Les stores Zustand sont dans `src/store/`. Ne jamais muter l'état directement.

```jsx
// Dans un composant — sélecteur Zustand
import { useApiStore } from '../store/apiStore';
import { useAuthStore } from '../store/authStore';

// Données + actions
const { students, fetchStudents, addStudent, updateStudent } = useApiStore();

// Auth
const { user, role, logout } = useAuthStore();

// INTERDIT — mutation directe
students[0].name = 'Nouveau nom';

// CORRECT — passer par l'action du store
await updateStudent(id, { name: 'Nouveau nom' });
```

Stores principaux :

| Store | Import | Rôle |
|-------|--------|------|
| `apiStore` | `useApiStore` | Toutes les données métier + CRUD |
| `authStore` | `useAuthStore` | Session, user, role, token |
| `admissionsStore` | `useAdmissionsStore` | Pipeline admissions |
| `datasetUIStore` | `useDatasetUIStore` | Pont Header ↔ Dataset (interne) |
| `appStore` | `useAppStore` | Données legacy (équipe pédago, notifs) |

---

## 8. Ajouter une nouvelle entité — checklist complète

Suivre ces 8 étapes dans l'ordre :

1. **Config Dataset** — `src/config/datasets/<entity>.config.js` + enregistrer dans `src/config/datasets/index.js`
2. **Routes** — `src/config/routes.js` (list, detail, new, edit)
3. **Type entité** — `src/config/entities.js` (pour que `<EntityLink>` résolve les chemins)
4. **Actions store** — `src/store/apiStore.js` (fetch, add, update, delete)
5. **Pages** :
   - `src/pages/<module>/<entity>/index.js` — `<Dataset configId="..." />`
   - `src/pages/<module>/<entity>/EntityDetail.jsx` — `useEntityDetail` + tabs
   - `src/pages/<module>/<entity>/EntityForm.jsx` — `<FormPage>`
6. **Routes React Router** — `src/App.jsx`
7. **Sidebar** — `src/components/Layout/Sidebar.jsx`
8. **Serveur** — modèle Mongoose + routes Express (si persisté en base)

---

## 9. Tests

```bash
# Tests backend (depuis la racine)
cd server && npm test

# Avec couverture
cd server && npm run test:coverage

# Tests frontend
npm run test
```

Les tests backend utilisent Vitest + Supertest + mongodb-memory-server. Les tests frontend utilisent Vitest + React Testing Library (113+ tests pour le Form Builder). Lancer les tests avant chaque PR.

---

## 9b. Pages publiques et portails

### Page publique (sans authentification)

Pour les pages accessibles sans login (booking, formulaires publics), le pattern est :

- Route hors du `<Layout>` dans `App.jsx` (pas de Sidebar/Header)
- Authentification via token dans l'URL (`/book/:token`)
- Pas de `useAuthStore` — le token est l'identité
- Gestion gracieuse des tokens expirés/invalides

Exemple : `src/pages/shared/BookingPage.jsx` — réservation de créneau via lien d'invitation.

### Portails externes

Chaque type d'utilisateur externe peut avoir son propre portail :
- **Student Portal** (`/student-portal`) — vue étudiant
- **Partner Portal** (`/partner-portal`) — vue partenaire (auth séparée via `partnerAuth`)

Pour ajouter un nouveau portail, voir la section "Portal Pattern" dans `DESIGN_GUIDELINES.md`.

---

## 10. Checklist PR

Cocher chaque point avant de demander une review.

**Design & composants**
- [ ] Lu DESIGN_GUIDELINES.md — la page suit l'un des 4 patterns
- [ ] Aucun élément HTML brut dans les pages (`<div>`, `<button>`, `<h1>`, `<table>`…)
- [ ] Import depuis le barrel `../components/ui` — jamais depuis un fichier individuel
- [ ] Aucun `alert()`, `confirm()` ni modal pour un flux principal

**URL & navigation**
- [ ] Tout état navigable dans l'URL (`useURLTab`, `useURLSearch`, `useURLPage`, `useURLFilter`)
- [ ] Toutes les références d'entités utilisent `<EntityLink>`
- [ ] Le type d'entité est enregistré dans `entities.js`
- [ ] `detailPath` défini dans le config Dataset (lignes cliquables)

**Formulaires**
- [ ] `SearchableSelect` pour les listes longues, `ChipInput` pour les multi-valeurs
- [ ] `Select` uniquement pour les enums courts (2-5 options statiques)
- [ ] `FilterSelect` uniquement dans `<FilterBar>` — jamais dans un formulaire

**Qualité**
- [ ] States loading, empty et error gérés
- [ ] Responsive : `<Grid>`, `<FormRow>`, `<StatsGrid>` — pas de largeurs en pixels fixes
- [ ] Pas de `console.log` en production
- [ ] `npm run lint` passe sans erreur
- [ ] `cd server && npm test` passe

---

## Où trouver de l'aide

- **Design & composants** → [docs/architecture/DESIGN_GUIDELINES.md](../architecture/DESIGN_GUIDELINES.md)
- **Endpoints API** → http://localhost:3001/api/docs (dev) ou https://zeno.epitools.bj/api/docs (prod)
- **Structure du projet** → [docs/architecture/PROJECT_STRUCTURE.md](../architecture/PROJECT_STRUCTURE.md)
- **Docker** → [docs/deployment/DOCKER.md](../deployment/DOCKER.md)
