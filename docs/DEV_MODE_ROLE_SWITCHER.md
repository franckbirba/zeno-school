# 🔧 DEV MODE - Role Switcher

## Vue d'ensemble

Le **Role Switcher** est une fonctionnalité **DEV ONLY** qui permet de tester rapidement tous les portails (Staff, Parent, Étudiant, Candidat, etc.) **sans avoir à se déconnecter et se reconnecter** avec différents comptes.

⚠️ **Cette fonctionnalité est UNIQUEMENT visible en mode développement** et n'existe pas en production.

---

## 🎯 Utilisation

### Accès
1. Démarrez l'application en mode dev : `npm run dev`
2. Connectez-vous avec n'importe quel compte (admin recommandé)
3. Un badge **"DEV MODE"** orange apparaît dans le coin supérieur droit
4. À côté, un bouton coloré affiche votre rôle actuel

### Changement de rôle
1. Cliquez sur le bouton du rôle actuel
2. Un dropdown s'ouvre avec 8 rôles disponibles :
   - 👨‍💼 **Admin / Staff** - Accès complet interface staff
   - 🎓 **Directeur** - Vue directeur
   - 💰 **Finance (DAF)** - Vue finance
   - 📚 **Manager Pédago** - Vue pédagogie
   - 👔 **Staff Général** - Staff de base
   - 👨‍🎓 **Étudiant** - Student Portal
   - 👪 **Parent** - Parent Portal
   - 🎯 **Candidat** - Candidate Portal

3. Cliquez sur le rôle désiré
4. La page se recharge automatiquement avec le nouveau rôle
5. Vous êtes redirigé vers le portail/interface correspondant

### Réinitialisation
- Cliquez sur **"Réinitialiser (rôle d'origine)"** en bas du dropdown
- Retour au rôle de votre compte d'origine
- OU déconnectez-vous (logout) → réinitialisation automatique

---

## 🛡️ Sécurité & Protection

### Protection en Production
```javascript
// Le code est protégé par import.meta.env.DEV
if (import.meta.env.DEV) {
  // Code du switcher uniquement en dev
}
```

**Résultat** :
- ✅ Invisible en production (le code n'est même pas bundlé)
- ✅ Aucun appel API d'authentification
- ✅ Changement local côté frontend uniquement
- ✅ Badge visuel "DEV MODE" pour éviter confusion

### Persistance
- Le rôle sélectionné est sauvegardé dans `localStorage`
- Survit aux rechargements de page
- Nettoyé automatiquement au logout

---

## 🎨 Interface

### Badge DEV MODE
```
┌──────────────┐
│ ● DEV MODE   │  ← Badge orange avec point pulsant
└──────────────┘
```

### Bouton Rôle Actuel
```
┌────────────────────┐
│ 👨‍🎓 Étudiant    ▼ │  ← Couleur selon le rôle
└────────────────────┘
```

### Dropdown
```
╔════════════════════════════════════╗
║  👥 Switch Role (Dev Only)         ║
║  Test tous les portails rapidement ║
╠════════════════════════════════════╣
║ 👨‍💼 Admin / Staff                  ║
║    Accès complet staff             ║
║────────────────────────────────────║
║ 👨‍🎓 Étudiant          [Actuel]    ║
║    Student Portal                  ║
║────────────────────────────────────║
║ ... autres rôles ...               ║
╠════════════════════════════════════╣
║ [🔄 Réinitialiser (rôle d'origine)]║
╠════════════════════════════════════╣
║ ⚠️ Visible uniquement en DEV       ║
╚════════════════════════════════════╝
```

---

## 🔧 Détails Techniques

### Architecture

**Composant** : `src/components/dev/RoleSwitcher.jsx`
- Composant React avec dropdown
- Position fixed en z-index 9999
- Click outside pour fermer

**Store** : `src/store/authStore.js`
- `setDevRole(role)` - Switch vers un rôle
- `clearDevRole()` - Reset au rôle d'origine
- `restoreDevRole()` - Restaure au chargement

**Intégration** : `src/App.jsx`
```jsx
{import.meta.env.DEV && isAuthenticated && <RoleSwitcher />}
```

### LocalStorage Keys
- `devRoleOverride` - Rôle actuel en dev mode
- `devOriginalRole` - Rôle d'origine sauvegardé

### Flux de données
```
1. User clicks role → setDevRole(role)
2. Store updates user.role + user.__devMode = true
3. localStorage saves devRoleOverride
4. Page reloads → Navigate to correct portal
5. On page load → restoreDevRole() reads localStorage
6. User state restored with dev role
```

---

## 📝 Cas d'usage

### Test du Parent Portal
```
1. Login en tant qu'admin
2. Ouvrir Role Switcher
3. Sélectionner "👪 Parent"
4. → Redirigé vers /parent-portal
5. Tester toutes les fonctionnalités parent
6. Switch vers un autre rôle si besoin
```

### Test du Student Portal
```
1. Déjà connecté en tant qu'admin
2. Click "👨‍🎓 Étudiant"
3. → Redirigé vers /student
4. Voir l'interface étudiant
5. Revenir à admin avec "Réinitialiser"
```

### Test Finance vs Pédagogie
```
1. Login admin
2. Switch "💰 Finance (DAF)"
3. Tester les vues finance
4. Switch "📚 Manager Pédago"
5. Comparer les permissions/vues
```

---

## ⚠️ Limitations & Notes

### Ce que ça fait
✅ Change le rôle côté frontend uniquement
✅ Permet de tester tous les portails
✅ Persiste le rôle sélectionné
✅ Navigue automatiquement vers le bon portail
✅ Garde le token d'authentification

### Ce que ça ne fait PAS
❌ Ne crée pas de vraies données pour ce rôle
❌ Ne change pas les permissions backend
❌ Ne modifie pas le compte en base de données
❌ Ne fonctionne pas en production

### Recommandations
- **Toujours tester avec un compte admin** en dev
- **Ne pas utiliser pour tester les permissions backend** (utiliser de vrais comptes pour ça)
- **Utile pour UX/UI testing** des différents portails
- **Parfait pour développement frontend** des portails

---

## 🐛 Debugging

### Le switcher n'apparaît pas
- Vérifiez que vous êtes en mode dev : `npm run dev`
- Vérifiez que vous êtes connecté
- Check console : `import.meta.env.DEV` devrait être `true`

### Le rôle ne change pas
- Vérifiez la console pour les erreurs
- Essayez "Réinitialiser" puis re-switch
- Videz le localStorage si besoin : `localStorage.clear()`

### Coincé dans un rôle
```javascript
// Dans la console navigateur :
localStorage.removeItem('devRoleOverride');
localStorage.removeItem('devOriginalRole');
window.location.reload();
```

---

## 🚀 Exemples de Workflows

### Workflow 1 : Test rapide de tous les portails
```
1. npm run dev
2. Login admin
3. Ouvrir Role Switcher
4. Parcourir tous les rôles un par un
5. Vérifier que chaque portail s'affiche correctement
```

### Workflow 2 : Dev d'une nouvelle feature parent
```
1. Coder la feature dans ParentPortal.jsx
2. Switch vers "👪 Parent"
3. Tester immédiatement sans logout
4. Ajuster le code
5. Refresh (le rôle persiste)
6. Re-tester
```

### Workflow 3 : Comparer Student vs Parent
```
1. Switch "👨‍🎓 Étudiant"
2. Screenshot de l'interface
3. Switch "👪 Parent"
4. Screenshot de l'interface
5. Comparer les deux vues
```

---

## 📚 Références

**Fichiers modifiés** :
- `src/components/dev/RoleSwitcher.jsx` - Composant UI
- `src/components/dev/index.js` - Export barrel
- `src/store/authStore.js` - Logique de switching
- `src/App.jsx` - Intégration du composant

**Commit** : `feat: add DEV MODE Role Switcher`

**Documentation design** : `docs/architecture/DESIGN_GUIDELINES.md`

---

**Note** : Cette fonctionnalité améliore considérablement la DX (Developer Experience) en évitant les allers-retours login/logout lors du développement de features multi-portails ! 🎉
