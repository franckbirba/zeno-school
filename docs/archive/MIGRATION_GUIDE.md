# Migration Guide - Design System V2

Guide de référence rapide pour migrer une page vers le nouveau design system.

---

## Quick Reference: Rechercher/Remplacer

### Border Radius (Rechercher/Remplacer global dans votre IDE)

```
rounded-3xl  →  rounded-lg     (ou rounded-md selon contexte)
rounded-2xl  →  rounded-md
rounded-xl   →  rounded-md
rounded-lg   →  rounded-md     (pour cards/containers)
rounded-lg   →  rounded        (pour inputs/buttons si déjà appliqué)
```

**Exception** : Modals peuvent garder `rounded-lg` (10px) pour hiérarchie visuelle.

### Padding

```
p-6  →  p-3
p-5  →  p-3
p-4  →  p-3    (cards/containers)

px-4 py-2  →  px-3 py-1.5    (buttons)
```

### Gap & Spacing

```
space-y-6  →  space-y-3
space-y-5  →  space-y-3
space-y-4  →  space-y-3

gap-6  →  gap-3
gap-5  →  gap-3
gap-4  →  gap-3
gap-3  →  gap-2    (si très compact souhaité)
```

### Colors

```
text-gray-500  →  text-gray-600    (texte secondaire)
text-gray-400  →  text-gray-500    (métadonnées)

border-gray-200  →  border-gray-200  (OK, garder)
border-gray-100  →  border-gray-200  (plus visible)
```

### Icons (taille dans props Lucide)

```
size={20}  →  size={18}    (cards, stats)
size={18}  →  size={17}    (sidebar, header)
size={16}  →  size={15}    (buttons, petits éléments)
```

### Shadows

```
shadow-2xl  →  shadow-xl    (modals uniquement)
shadow-xl   →  shadow-lg    (dropdowns)
shadow-lg   →  shadow-md
shadow-md   →  shadow-sm
shadow      →  shadow-sm
shadow-xs   →  shadow-sm
```

### Transitions

```
transition-all  →  transition-colors    (90% des cas)
```

---

## Remplacements de classes par composants système

### Buttons

**Avant** :
```jsx
<button className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl font-medium hover:bg-primary-700 transition-all">
  Enregistrer
</button>
```

**Après** :
```jsx
<button className="btn-primary">
  Enregistrer
</button>
```

---

**Avant** :
```jsx
<button className="px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-xl hover:bg-gray-50">
  Annuler
</button>
```

**Après** :
```jsx
<button className="btn-secondary">
  Annuler
</button>
```

---

**Avant** :
```jsx
<button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
  <Edit size={18} />
</button>
```

**Après** :
```jsx
<button className="btn-ghost btn-sm p-1.5">
  <Edit size={15} />
</button>
```

---

### Cards

**Avant** :
```jsx
<div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
  ...
</div>
```

**Après** :
```jsx
<div className="card p-3">
  ...
</div>
```

---

**Avant** :
```jsx
<div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-all cursor-pointer">
  ...
</div>
```

**Après** :
```jsx
<div className="card-interactive p-3">
  ...
</div>
```

---

### Badges

**Avant** :
```jsx
<span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200/50 rounded-md text-xs font-medium">
  Actif
</span>
```

**Après** :
```jsx
<span className="badge-success">
  Actif
</span>
```

Autres variantes : `badge-warning`, `badge-error`, `badge-info`, `badge-neutral`

---

### Inputs

**Avant** :
```jsx
<input
  type="text"
  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
/>
```

**Après** :
```jsx
<input type="text" className="input" />
```

---

**Avant** :
```jsx
<select className="w-full px-4 py-2.5 border border-gray-200 rounded-xl">
  <option>Option 1</option>
</select>
```

**Après** :
```jsx
<select className="select">
  <option>Option 1</option>
</select>
```

---

### Icon Badges

**Avant** :
```jsx
<div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center">
  <Users size={24} />
</div>
```

**Après** :
```jsx
<div className="icon-badge icon-badge-lg bg-primary-50 text-primary-600">
  <Users size={20} />
</div>
```

Tailles : `icon-badge-sm` (w-8 h-8), `icon-badge-md` (w-9 h-9), `icon-badge-lg` (w-10 h-10)

---

### Tables

**Avant** :
```jsx
<div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
  <table className="w-full">
    <thead className="bg-gray-50">
      <tr>
        <th className="px-4 py-4 text-left text-xs font-semibold text-gray-500 uppercase">
          Nom
        </th>
      </tr>
    </thead>
    <tbody>
      <tr className="border-b border-gray-100 hover:bg-gray-50">
        <td className="px-4 py-3 text-sm text-gray-900">
          Jean Dupont
        </td>
      </tr>
    </tbody>
  </table>
</div>
```

**Après** :
```jsx
<div className="card overflow-hidden">
  <table className="table">
    <thead className="table-header">
      <tr>
        <th className="table-header-cell">Nom</th>
      </tr>
    </thead>
    <tbody>
      <tr className="table-row">
        <td className="table-cell">Jean Dupont</td>
      </tr>
    </tbody>
  </table>
</div>
```

---

### Modals

**Avant** :
```jsx
<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
  <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden">
    <div className="p-6 border-b border-gray-100 flex items-center justify-between">
      <h2 className="text-xl font-bold">Titre</h2>
      <button><X /></button>
    </div>
    <div className="p-6">
      {/* Contenu */}
    </div>
    <div className="p-6 border-t border-gray-100 flex items-center justify-end gap-3">
      <button>Annuler</button>
      <button>Confirmer</button>
    </div>
  </div>
</div>
```

**Après** :
```jsx
<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
  <div className="modal w-full max-w-2xl">
    <div className="modal-header">
      <h2 className="text-base font-semibold">Titre</h2>
      <button className="btn-ghost btn-sm"><X size={16} /></button>
    </div>
    <div className="modal-body">
      {/* Contenu */}
    </div>
    <div className="modal-footer">
      <button className="btn-secondary">Annuler</button>
      <button className="btn-primary">Confirmer</button>
    </div>
  </div>
</div>
```

---

## Patterns de layout

### Page container

```jsx
<div className="space-y-3">
  {/* Header avec titre + actions */}
  <div className="flex items-center justify-between">
    <div>
      <h1 className="text-xl font-bold text-gray-900">Titre</h1>
      <p className="text-sm text-gray-600">Description</p>
    </div>
    <button className="btn-primary">
      <Plus size={15} />
      Ajouter
    </button>
  </div>

  {/* Filters bar */}
  <div className="card p-3">
    <div className="flex items-center gap-3">
      <input type="text" placeholder="Rechercher..." className="input flex-1" />
      <select className="select">...</select>
    </div>
  </div>

  {/* Content */}
  <div className="card p-3">
    {/* Votre contenu */}
  </div>
</div>
```

### Stats grid

```jsx
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
  <StatCard {...} />
  <StatCard {...} />
  <StatCard {...} />
  <StatCard {...} />
</div>
```

### Two-column layout

```jsx
<div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
  <div className="card p-3">
    {/* Colonne gauche */}
  </div>
  <div className="card p-3">
    {/* Colonne droite */}
  </div>
</div>
```

---

## Checklist de migration par page

### Avant de commencer
- [ ] Lire DESIGN_SYSTEM.md (au moins les sections Button, Card, Badge)
- [ ] Avoir l'app lancée en mode dev pour tester en continu
- [ ] Créer une branche git dédiée (ex: `refactor/design-system-students`)

### Étape 1 : Rechercher/Remplacer automatique (5 min)

Dans votre IDE, rechercher/remplacer (scope: fichier actuel) :

1. `rounded-2xl` → `rounded-md`
2. `rounded-xl` → `rounded-md`
3. `p-6` → `p-3`
4. `p-5` → `p-3`
5. `space-y-6` → `space-y-3`
6. `gap-4` → `gap-3`
7. `transition-all` → `transition-colors`
8. `text-gray-500` → `text-gray-600` (seulement pour texte secondaire, PAS pour labels/placeholders)

⚠️ **Attention** : Vérifier manuellement chaque remplacement, certains peuvent être contextuel.

### Étape 2 : Remplacer par classes système (15-20 min)

#### Buttons
- [ ] Rechercher `className=` contenant `bg-primary-600` et remplacer par `btn-primary`
- [ ] Rechercher `className=` contenant `bg-white.*border.*gray` et remplacer par `btn-secondary`
- [ ] Rechercher boutons avec juste hover (ex: edit, delete) et remplacer par `btn-ghost`

#### Cards
- [ ] Rechercher `className=` contenant `bg-white.*rounded.*border.*shadow` et remplacer par `card`
- [ ] Si hover: remplacer par `card-hover`
- [ ] Si clickable: remplacer par `card-interactive`

#### Badges
- [ ] Rechercher badges de statut (Actif, En attente, etc.) et remplacer par `badge-success`, `badge-warning`, etc.

#### Inputs
- [ ] Rechercher inputs avec `border.*rounded.*focus:ring` et remplacer par `input`
- [ ] Rechercher selects et remplacer par `select`

### Étape 3 : Ajuster les icônes (5 min)

- [ ] Rechercher `size={20}` → remplacer par `size={18}`
- [ ] Rechercher `size={18}` → remplacer par `size={17}` (sidebar/header) ou `size={15}` (buttons)
- [ ] Rechercher `size={16}` → remplacer par `size={15}`

### Étape 4 : Vérifier visuellement (10 min)

Ouvrir la page dans le navigateur et vérifier :

- [ ] Tous les éléments sont visibles et correctement rendus
- [ ] Les espacements semblent cohérents
- [ ] Les bordures ne sont pas trop arrondies
- [ ] Les hover states fonctionnent
- [ ] Les focus states sont visibles
- [ ] Les transitions sont fluides
- [ ] Mobile responsive (DevTools responsive mode)

### Étape 5 : Ajustements fins (10 min)

- [ ] Ajuster padding si trop serré ou trop espacé
- [ ] Ajuster gap entre éléments si nécessaire
- [ ] Vérifier couleurs de texte (contraste)
- [ ] Vérifier que les avatars/icônes sont `rounded-md` et pas `rounded-full`

### Étape 6 : Clean up (5 min)

- [ ] Retirer classes CSS inutilisées
- [ ] Retirer console.log() de debug
- [ ] Vérifier qu'aucune erreur console
- [ ] Commit avec message descriptif

---

## Temps estimés

| Page | Complexité | Temps estimé |
|------|-----------|--------------|
| Simple (Settings, Reports) | Faible | 30 min |
| Moyenne (Students, Promotions, Grades) | Moyenne | 45-60 min |
| Complexe (Admissions, Dashboard) | Élevée | 60-90 min |

**Total estimé pour 15 pages** : 12-15 heures de travail

---

## Tips & Tricks

### 1. Utiliser multi-cursors (VS Code)

Pour remplacer rapidement plusieurs occurrences :
- `Cmd+D` (Mac) ou `Ctrl+D` (Windows) : Sélectionner prochaine occurrence
- `Cmd+Shift+L` : Sélectionner toutes les occurrences
- Éditer simultanément

Exemple : Sélectionner tous les `size={20}`, puis taper `18`.

### 2. Regex Search (avancé)

Pour trouver tous les buttons avec bg-primary :
```regex
className="[^"]*bg-primary-600[^"]*"
```

Pour trouver tous les rounded-2xl/xl :
```regex
rounded-(2xl|xl)
```

### 3. Extensions VS Code utiles

- **Tailwind CSS IntelliSense** : Autocomplétion des classes
- **Headwind** : Trier automatiquement les classes Tailwind
- **PostCSS Language Support** : Coloration syntaxe CSS

### 4. Snippets

Créer des snippets pour composants fréquents :

**Snippet card** :
```json
{
  "Card component": {
    "prefix": "dcard",
    "body": [
      "<div className=\"card p-3\">",
      "  $0",
      "</div>"
    ]
  }
}
```

**Snippet button primary** :
```json
{
  "Button primary": {
    "prefix": "dbtn",
    "body": [
      "<button className=\"btn-primary\">",
      "  $0",
      "</button>"
    ]
  }
}
```

### 5. Testing rapide

Créer une page de test avec tous les composants :

```jsx
// src/pages/DesignSystemTest.jsx
export default function DesignSystemTest() {
  return (
    <div className="space-y-6 p-6">
      <h1 className="text-2xl font-bold">Design System Test</h1>

      {/* Buttons */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Buttons</h2>
        <div className="flex gap-2">
          <button className="btn-primary">Primary</button>
          <button className="btn-secondary">Secondary</button>
          <button className="btn-ghost">Ghost</button>
        </div>
      </div>

      {/* Cards */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Cards</h2>
        <div className="grid grid-cols-3 gap-3">
          <div className="card p-3">Card</div>
          <div className="card-hover p-3">Card Hover</div>
          <div className="card-interactive p-3">Card Interactive</div>
        </div>
      </div>

      {/* Badges */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Badges</h2>
        <div className="flex gap-2">
          <span className="badge-success">Success</span>
          <span className="badge-warning">Warning</span>
          <span className="badge-error">Error</span>
          <span className="badge-info">Info</span>
          <span className="badge-neutral">Neutral</span>
        </div>
      </div>

      {/* Inputs */}
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Inputs</h2>
        <input type="text" placeholder="Input" className="input w-64" />
        <select className="select w-64">
          <option>Option 1</option>
        </select>
      </div>
    </div>
  );
}
```

---

## Troubleshooting

### Problème : Éléments trop serrés après migration

**Solution** :
- Augmenter padding de `p-3` à `p-4`
- Augmenter gap de `gap-2` à `gap-3`
- Vérifier que vous n'avez pas remplacé TOUS les `gap-4` (certains peuvent rester)

### Problème : Texte secondaire trop clair

**Solution** :
- Vérifier que vous utilisez bien `text-gray-600` et non `text-gray-500`
- Tester contraste avec WebAIM Contrast Checker
- Si trop foncé, utiliser `text-gray-500` mais vérifier contraste

### Problème : Transitions saccadées

**Solution** :
- Vérifier que vous utilisez `transition-colors` et non `transition-all`
- Si animations complexes nécessaires, utiliser `transition-transform` ou `transition-opacity`
- Éviter transformer simultanément plusieurs propriétés

### Problème : Icônes trop petites

**Solution** :
- Augmenter de 1-2px : `size={15}` → `size={17}`
- Vérifier contexte (buttons vs cards vs stats)
- Utiliser `strokeWidth={2}` pour icônes importantes

### Problème : Cards ont l'air "cheap" sans ombre

**Solution** :
- Ajouter border plus visible : `border-gray-300` au lieu de `border-gray-200`
- Ajouter très légère ombre : `shadow-xs` au lieu de `shadow-sm`
- Vérifier background de la page (doit être `bg-gray-50` pour contraste)

---

## Validation finale

Avant de considérer la migration terminée :

### Visual Check
- [ ] Ouvrir la page en mode desktop (1920x1080)
- [ ] Ouvrir en mode tablette (768x1024)
- [ ] Ouvrir en mode mobile (375x667)
- [ ] Vérifier tous les états (hover, focus, active, disabled)

### Functional Check
- [ ] Tous les boutons fonctionnent
- [ ] Tous les formulaires sont submittables
- [ ] Tous les modals s'ouvrent/ferment
- [ ] Toutes les dropdowns fonctionnent
- [ ] Navigation clavier fonctionne (Tab, Enter, Esc)

### Performance Check
- [ ] Aucune console error
- [ ] Transitions fluides (60fps)
- [ ] Temps de chargement inchangé

### Accessibility Check
- [ ] Contraste minimum 4.5:1 (texte principal)
- [ ] Contraste minimum 3:1 (texte large)
- [ ] Focus visible sur tous les éléments interactifs
- [ ] Semantic HTML utilisé (button, input, label, etc.)

### Code Quality Check
- [ ] Pas de duplication de styles
- [ ] Utilisation des classes système
- [ ] Commentaires retirés
- [ ] Code indenté correctement

---

## Commit Message

Template de commit message après migration :

```
refactor(design): Migrate [PageName] to design system v2

- Replace rounded-2xl/xl with rounded-md throughout
- Update padding from p-6 to p-3 in cards
- Replace inline button styles with btn-* classes
- Replace inline badge styles with badge-* classes
- Reduce icon sizes by 2px average
- Update text colors for better contrast
- Replace transition-all with transition-colors

Visual changes:
- More compact layout (25% less vertical space)
- Sharper corners (50% smaller border-radius)
- Better text contrast (gray-600 vs gray-500)
- Consistent spacing (gap-3 throughout)

No functional changes.
```

---

## Resources

- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) - Guide complet du design system
- [DESIGN_BEFORE_AFTER.md](./DESIGN_BEFORE_AFTER.md) - Comparaisons visuelles
- [DESIGN_REFACTORING_SUMMARY.md](./DESIGN_REFACTORING_SUMMARY.md) - Récapitulatif des changements
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)

---

## Questions fréquentes

**Q: Dois-je migrer toutes les pages en même temps ?**
R: Non, migrer progressivement par ordre de priorité.

**Q: Puis-je garder rounded-xl pour certains éléments ?**
R: Éviter au maximum pour cohérence. Si vraiment nécessaire, documenter la raison.

**Q: Les modals peuvent garder des coins plus arrondis ?**
R: Oui, `rounded-lg` (10px) est acceptable pour les modals pour hiérarchie visuelle.

**Q: Que faire si un composant ne rentre pas dans les classes système ?**
R: Créer une classe système dans `index.css` plutôt que styles inline.

**Q: Comment tester l'accessibilité ?**
R: Utiliser axe DevTools extension + navigation clavier manuelle.

**Q: Combien de temps par page ?**
R: 30-90 min selon complexité. Commencer par pages simples pour prendre le rythme.

---

## Support

Pour toute question ou problème lors de la migration :
1. Consulter DESIGN_SYSTEM.md en premier
2. Vérifier les exemples dans Dashboard.jsx, Sidebar.jsx, Header.jsx
3. Comparer avec DESIGN_BEFORE_AFTER.md
4. Si bloqué, documenter le problème et demander aide

**Bon courage !** La cohérence du design en vaudra la peine.
