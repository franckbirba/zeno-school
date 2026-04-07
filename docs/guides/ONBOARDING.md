# Guide d'onboarding — Zeno

Bienvenue dans l'équipe pédagogique de Zeno. Ce guide te permettra d'être opérationnel en moins d'une heure.

---

## 1. Bienvenue dans Zeno

Zeno est la plateforme de gestion intégrée de Zeno School (campus d'Abidjan). Elle couvre l'intégralité du cycle de vie d'un étudiant : admissions, promotions, programmes académiques, présences, notes, finances, événements et carrières. Le frontend est une SPA React, le backend une API REST Express/MongoDB, le tout déployé via Docker.

- **Production** : https://zeno.epitools.bj/app
- **Documentation API** : https://zeno.epitools.bj/api/docs

---

## 2. Setup en 10 minutes

### Prérequis
- Docker Desktop installé et démarré
- Git configuré avec ton compte GitHub
- Accès au dépôt (demande à un admin si besoin)

### Étapes

```bash
# 1. Cloner le dépôt
git clone git@github.com:EpitechAfrik/Zeno.git
cd epitech-school-app

# 2. Lancer l'initialisation complète
#    Cette commande copie les .env.example, build les images et démarre les services
make init

# 3. Vérifier les fichiers .env créés
#    Ouvre .env et server/.env — certaines variables (clés API, secrets) doivent être
#    renseignées manuellement. Demande les valeurs à un collègue.
#    Ne commit jamais ces fichiers (ils sont dans .gitignore).

# 4. Vérifier que tout tourne
make status
```

Une fois les services démarrés, accède à :
- **Frontend** : http://localhost/app
- **API** : http://localhost:3001/api
- **Logs en direct** : http://localhost/services/dozzle

Si un service ne démarre pas : `make logs-api` ou `make logs-app` pour lire les erreurs.

---

## 2b. Extension VS Code — Zeno Admin

Le repo inclut une extension VS Code custom (`zeno-admin`) qui donne accès à un panneau latéral avec :

- **Services** — état en temps réel des containers Docker (MongoDB, Redis, MinIO, Traefik…)
- **Quick Actions** — raccourcis pour démarrer/stopper la stack, lancer les tests, déployer, seed la DB
- **MongoDB** — explorateur de collections avec comptage de documents
- **Redis** — explorateur de clés Redis

### Installation

```bash
# Dans VS Code : Ctrl+Shift+P → "Extensions: Install from VSIX..."
# Sélectionne le fichier :
.vscode/extensions/zeno-admin/zeno-admin-0.1.0.vsix
```

Ou via la ligne de commande :
```bash
code --install-extension .vscode/extensions/zeno-admin/zeno-admin-0.1.0.vsix
```

L'icône Zeno apparaît dans la barre d'activité gauche. La connexion MongoDB et Redis utilise les paramètres de `.vscode/settings.json` (déjà configurés pour le dev local).

> Les extensions recommandées (ESLint, Tailwind CSS IntelliSense, MongoDB for VS Code, GitLens…) s'installent automatiquement à l'ouverture du projet si tu acceptes la notification VS Code.

---

## 3. Comprendre l'architecture

> Référence complète : `docs/architecture/PROJECT_STRUCTURE.md`

### Frontend (`src/`)

| Dossier | Rôle |
|---------|------|
| `src/pages/` | Une page par route, organisées par module (`pedagogy/`, `admissions/`, `finance/`, `meetings/`, `partners/`, `portals/`, `shared/`…) |
| `src/components/ui/` | Bibliothèque de composants — **toujours importer d'ici** |
| `src/components/dataset/` | Framework Dataset (listes config-driven) |
| `src/store/` | Stores Zustand (`apiStore`, `authStore`, `appStore`…) |
| `src/config/datasets/` | Configs des pages de liste (une par entité) |
| `src/config/routes.js` | Définitions de toutes les routes |
| `src/config/entities.js` | Registre des types d'entités (pour `<EntityLink>`) |
| `src/hooks/` | Hooks réutilisables (`useEntityDetail`, `useURLState`…) |

### Backend (`server/src/`)

| Dossier | Rôle |
|---------|------|
| `server/src/routes/` | 65+ fichiers de routes Express (incl. `meetingSlots`, `partners`, `partnerAuth`, `partnerPortal`) |
| `server/src/models/` | 58+ modèles Mongoose (incl. `MeetingSlot`, `BookingInvitation`, `Partner`) |
| `server/src/services/` | Logique métier (incl. `meetingEmailService`, `meetingWhatsAppService`) |
| `server/src/jobs/` | Cron jobs (rappels de rendez-vous) |
| `server/src/controllers/` | Handlers des requêtes HTTP |

### Règle absolue

**Ne jamais écrire de HTML brut dans les pages.** Toujours utiliser les composants de `src/components/ui/`.

```jsx
// BIEN
import { Card, Button, Text } from '../components/ui';

// MAL — ne jamais faire ça dans une page
<div className="p-4 rounded"><button>Cliquer</button></div>
```

---

## 4. Les 4 types de pages

> Référence complète : `docs/architecture/DESIGN_GUIDELINES.md`

Chaque page de l'application est forcément l'un de ces 4 types. Identifier le bon type avant de coder.

---

### Type 1 — Dataset (liste d'entités)

Pour afficher une collection : étudiants, candidats, paiements, événements…

```jsx
// src/pages/pedagogy/students/index.js
export default function Students() {
  return <Dataset configId="students" />;
}
```

La page entière (recherche, filtres, pagination, vues liste/grille, bouton "Ajouter") est gérée automatiquement par la config dans `src/config/datasets/students.config.js`. **Pas de layout à écrire.**

---

### Type 2 — Detail (fiche d'une entité)

Pour afficher le profil complet d'une entité : profil étudiant, détail d'une promotion…

```jsx
export default function StudentProfile() {
  const { entity: student, loading } = useEntityDetail({
    store: useApiStore,
    dataKey: 'students',
    fetchAction: 'fetchStudents',
  });
  const [tab, setTab] = useURLTab('overview');

  if (loading || !student) return <Page><LoadingState /></Page>;

  return (
    <Page>
      <PageHeader title={`${student.firstName} ${student.lastName}`} />
      <Card>
        <Tabs value={tab} onChange={setTab}>
          <Tab value="overview">Vue générale</Tab>
          <Tab value="grades">Notes</Tab>
        </Tabs>
      </Card>
      {tab === 'overview' && <OverviewContent student={student} />}
      {tab === 'grades' && <GradesContent />}
    </Page>
  );
}
```

L'onglet actif est synchronisé dans l'URL (`?tab=overview`) — le lien est partageable.

---

### Type 3 — Form (création / édition)

Pour créer ou modifier une entité.

```jsx
export default function StudentForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const [formData, setFormData] = useState({ firstName: '', lastName: '' });

  const sections = [{
    title: 'Informations',
    content: (
      <FormField label="Prénom" required>
        <Input value={formData.firstName}
               onChange={e => setFormData(d => ({ ...d, firstName: e.target.value }))} />
      </FormField>
    ),
  }];

  return (
    <FormPage
      title={isEdit ? 'Modifier l\'étudiant' : 'Nouvel étudiant'}
      backPath="/students"
      onSubmit={handleSubmit}
      sections={sections}
    />
  );
}
```

---

### Type 4 — Dashboard / page custom

Pour les tableaux de bord, rapports, paramètres.

```jsx
export default function Dashboard() {
  return (
    <Page>
      <PageHeader title="Tableau de bord" />
      <StatsGrid>
        <StatCard title="Étudiants" value={247} />
        <StatCard title="Promotions" value={12} />
      </StatsGrid>
      <Grid cols={2}>
        <Card><BarChart data={chartData} /></Card>
        <Card><DonutChart data={donutData} /></Card>
      </Grid>
    </Page>
  );
}
```

---

## 5. Mon premier changement

### Exemple 1 : ajouter une colonne à la liste des étudiants

Ouvre `src/config/datasets/students.config.js`. Trouve le tableau `columns` et ajoute ton entrée :

```js
columns: [
  { key: 'firstName', label: 'Prénom', sortable: true },
  { key: 'lastName',  label: 'Nom',    sortable: true },
  // Ajoute ici :
  { key: 'phone', label: 'Téléphone' },
  ...
]
```

C'est tout. Pas d'autre fichier à modifier.

---

### Exemple 2 : modifier un label sur le profil d'un candidat

Le fichier est `src/pages/admissions/candidates/CandidateProfile.jsx`. Ouvre-le, trouve le texte à modifier, change-le. La page se recharge automatiquement en dev.

---

### Exemple 3 : ajouter un filtre à un tableau

Dans le fichier de config du dataset concerné (ex. `src/config/datasets/students.config.js`), ajoute une entrée dans le tableau `filters` :

```js
filters: [
  {
    id: 'status',
    label: 'Statut',
    field: 'status',
    options: [
      { value: '',         label: 'Tous'     },
      { value: 'active',   label: 'Actif'    },
      { value: 'inactive', label: 'Inactif'  },
    ],
  },
],
```

Le filtre apparaît automatiquement dans l'en-tête de la page, synchronisé dans l'URL.

---

## 6. Workflow Git

```bash
# 1. Partir toujours de main à jour
git checkout main && git pull

# 2. Créer une branche
git checkout -b feat/mon-module

# 3. Committer (convention Conventional Commits)
git commit -m "feat(pedagogy): ajouter le champ téléphone aux étudiants"
git commit -m "fix(admissions): corriger le tri des candidats par date"
git commit -m "docs(onboarding): mettre à jour le guide"

# 4. Pusher et ouvrir une PR
git push -u origin feat/mon-module
gh pr create
```

La CI (GitHub Actions) lance les tests automatiquement sur chaque PR. Une PR ne peut pas être mergée si les tests échouent.

**Préfixes de commit :** `feat` · `fix` · `docs` · `refactor` · `test` · `chore`

---

## 7. Ressources essentielles

| Ressource | Lien |
|-----------|------|
| Design Guidelines (référence UI) | `docs/architecture/DESIGN_GUIDELINES.md` |
| Structure du projet | `docs/architecture/PROJECT_STRUCTURE.md` |
| Guide de contribution | `docs/guides/CONTRIBUTING.md` |
| Commandes Claude | `docs/guides/CLAUDE_COMMANDS.md` |
| API Docs (Scalar) | https://zeno.epitools.bj/api/docs |
| Bibliothèque de composants | `src/components/ui/index.js` |
| Configs datasets | `src/config/datasets/` |
| Routes | `src/config/routes.js` |
| Logs prod (Dozzle) | https://zeno.epitools.bj/services/dozzle |

---

## 8. Questions fréquentes

**"Où est le fichier pour la page X ?"**
→ Cherche dans `src/pages/` (organisé par module) et dans `src/config/datasets/` pour la config de la liste.

**"Comment appeler l'API depuis le frontend ?"**
→ Passe par les actions du store (`useApiStore`). Si une action n'existe pas encore, ajoute-la dans `src/store/apiStore.js`. Les appels directs `fetch` se font via `apiUrl()` depuis `src/utils/`.

**"Comment ajouter un filtre à un tableau ?"**
→ Ajoute une entrée dans le tableau `filters` du fichier de config dans `src/config/datasets/<entity>.config.js`. Voir exemple section 5.

**"Comment voir les logs en prod ?"**
→ https://zeno.epitools.bj/services/dozzle — interface web en temps réel pour tous les services Docker.

**"J'ai une erreur 401 sur l'API en local."**
→ Le token JWT a expiré. Déconnecte-toi et reconnecte-toi dans l'interface.

**"Comment créer une nouvelle entité from scratch ?"**
→ Lance `/new-module` dans Claude Code. La commande te pose les bonnes questions, vérifie les modules existants similaires, propose un plan, et dispatche la team pour tout construire. C'est la méthode recommandée. Si tu veux le faire manuellement, suis la checklist dans `docs/architecture/DESIGN_GUIDELINES.md` (section "Checklist for New Features").

---

*Références : [CONTRIBUTING.md](CONTRIBUTING.md) · [DESIGN_GUIDELINES.md](../architecture/DESIGN_GUIDELINES.md)*
