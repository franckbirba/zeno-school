# Template Editor - Refonte Complète

## 📋 Vue d'ensemble

Refonte complète du **TemplateEditor** suivant les Design Guidelines et le Terminal Design System.

## ✅ Conformité aux Design Guidelines

### 1. **URL-Driven State** ✓
- `?selected=:id` → Template sélectionné
- `?tab=phases|settings` → Tab actif
- `?q=search` → Recherche
- Utilise `useURLState` et `useURLTab`

### 2. **Composants UI** ✓
- Utilise **uniquement** les composants de `src/components/ui/`
- **Zéro** raw HTML (`<div>`, `<button>`, etc.)
- Import depuis barrel: `import { ... } from '../../../components/ui'`

### 3. **Terminal Design System** ✓
- **Font**: JetBrains Mono (monospace)
- **Border radius**: `rounded` (4px) max
- **Padding**: `p-3`, `p-4` (compact)
- **Gaps**: `gap-2`, `gap-3` (minimal)
- **Colors**: CSS variables (`var(--text-primary)`, etc.)

### 4. **Routes Dédiées** ✓
```
/planning/templates              → Liste + détail
/planning/templates/new          → Formulaire création
/planning/templates/:id/edit     → Formulaire édition
```

### 5. **No Modals** ✓
- Édition inline pour les tâches
- Formulaires sur routes dédiées
- Pas de `confirm()` ou `alert()`

## 📁 Structure des Fichiers

```
src/pages/pedagogy/planning/
├── TemplateEditor.jsx              # Page principale (URL routing)
├── TemplateForm.jsx                # Formulaire create/edit
├── components/
│   └── template-editor/
│       ├── index.js                # Exports
│       ├── TemplateList.jsx        # Item liste sidebar
│       ├── TemplateDetail.jsx      # Vue détail avec phases
│       ├── PhaseSection.jsx        # Section phase (collapsible)
│       └── TaskItem.jsx            # Item tâche (inline editable)
```

## 🎨 Design Pattern

### **Sidebar + Detail (Master-Detail)**
```
┌─────────────┬──────────────────────────────────┐
│  Templates  │  Template Detail                 │
│             │                                  │
│ ┌─────────┐ │  Nom: Dashboard Marketing       │
│ │Template1│ │  Desc: ...                       │
│ └─────────┘ │                                  │
│             │  [Phases] [Settings]             │
│ ┌─────────┐ │                                  │
│ │Template2│ │  ▼ Phase 1: Préparation         │
│ └─────────┘ │     • Tâche 1                   │
│             │     • Tâche 2                   │
│  [+ Créer]  │     [+ Ajouter tâche]           │
└─────────────┴──────────────────────────────────┘
```

## 🔧 Composants Utilisés

| Composant | Usage |
|-----------|-------|
| `Page` | Wrapper principal |
| `PageHeader` | En-tête avec actions |
| `SearchInput` | Recherche templates |
| `Card` | Conteneurs |
| `Stack`, `Flex` | Layout |
| `Button`, `IconButton` | Actions |
| `Badge` | Métadonnées (durée, phases) |
| `Tabs`, `Tab`, `TabPanel` | Navigation tabs |
| `Input`, `Textarea` | Édition inline |
| `Select` | Dropdowns |
| `FormField` | Champs formulaire |
| `EmptyState` | États vides |

## 🎯 Features

### **Edition Inline**
- Double-clic sur nom de phase → édition
- Clic sur "Edit" tâche → formulaire inline
- Save/Cancel avec Check/X icons

### **URL Persistence**
- Template sélectionné persiste dans URL
- Tab actif persiste dans URL
- Recherche persiste dans URL
- Partage d'URL = vue identique

### **Keyboard Support**
- Tab, Enter, Escape pour navigation
- Enter pour sauvegarder
- Escape pour annuler

### **Drag & Drop** (Future)
- MiniDatasetSection prêt pour drag & drop
- `draggable={true}` + `onReorder={...}`

## 📊 Store Integration

### **planningStore**
```js
const { templates, setTemplates } = usePlanningStore();
```

### **Actions disponibles**
- `setTemplates(templates)` → Mettre à jour la liste
- Templates chargés depuis `PLANNING_TEMPLATES` config

## 🚀 Utilisation

### **Navigation**
```jsx
// Depuis la sidebar
navigate('/planning/templates');

// Créer un template
navigate('/planning/templates/new');

// Éditer un template
navigate(`/planning/templates/${id}/edit`);
```

### **URL State**
```jsx
// Sélectionner un template
setSelectedId('template-123');
// → URL: /planning/templates?selected=template-123

// Changer de tab
setActiveTab('settings');
// → URL: /planning/templates?selected=template-123&tab=settings
```

## 🔄 Migration depuis l'ancien code

### **Avant (violations)**
```jsx
// ❌ Raw HTML
<div className="rounded-2xl p-6">
  <button onClick={...}>Click</button>
</div>

// ❌ Local state
const [selectedTemplate, setSelectedTemplate] = useState(null);

// ❌ Modal pour édition
<Modal onClose={...}>...</Modal>
```

### **Après (conforme)**
```jsx
// ✅ Composants UI
<Card className="p-3">
  <Button onClick={...}>Click</Button>
</Card>

// ✅ URL state
const [selectedId, setSelectedId] = useURLState('selected', null);

// ✅ Route dédiée
navigate('/planning/templates/new');
```

## 📝 TODO (Améliorations futures)

- [ ] Drag & drop pour réorganiser phases et tâches
- [ ] Copier/coller de tâches entre phases
- [ ] Recherche avancée (par tag, par lead, etc.)
- [ ] Export template en JSON
- [ ] Import template depuis JSON
- [ ] Preview du Gantt chart du template
- [ ] Duplication de phase
- [ ] Templates favoris

## 🐛 Notes de Debug

- Les templates sont stockés en **mémoire** (planningStore)
- Rechargement page = perte des modifications
- Pour persistence → ajouter backend API
- Config initiale: `PLANNING_TEMPLATES` dans `src/config/planning.js`
