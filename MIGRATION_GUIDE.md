# Guide de migration localStorage → API

Ce guide explique comment migrer vos composants React de `useAppStore` (localStorage) vers `useApiStore` (backend API).

## ⚠️ Important

L'ancien store (`useAppStore`) continue de fonctionner pour assurer la compatibilité. La migration peut se faire **progressivement, composant par composant**.

## 🔄 Comparaison rapide

### Avant (localStorage)

```javascript
import { useAppStore } from '../store/appStore';

function StudentsPage() {
  const { students, addStudent, updateStudent } = useAppStore();

  // Les données sont immédiatement disponibles (synchrone)
  // Mais limitées à localStorage (max ~5-10MB)
}
```

### Après (API)

```javascript
import { useApiStore } from '../store/apiStore';
import { useEffect } from 'react';

function StudentsPage() {
  const {
    students,
    loading,
    errors,
    fetchStudents,
    addStudent,
    updateStudent
  } = useApiStore();

  // Charger les données au montage du composant
  useEffect(() => {
    fetchStudents();
  }, []);

  // Gérer les états de chargement
  if (loading.students) {
    return <div>Chargement...</div>;
  }

  if (errors.students) {
    return <div>Erreur: {errors.students}</div>;
  }

  // Les données sont maintenant disponibles
}
```

## 📝 Exemples de migration

### 1. Liste simple (GET)

#### Avant

```javascript
const { students } = useAppStore();
```

#### Après

```javascript
const { students, loading, fetchStudents } = useApiStore();

useEffect(() => {
  fetchStudents(); // ou fetchStudents({ promotionId: '123' }) avec filtres
}, []);

if (loading.students) return <Spinner />;
```

### 2. Création (POST)

#### Avant

```javascript
const { addStudent } = useAppStore();

const handleCreate = (formData) => {
  addStudent({
    id: Date.now().toString(), // Généré côté client
    ...formData,
  });
};
```

#### Après

```javascript
const { addStudent } = useApiStore();

const handleCreate = async (formData) => {
  try {
    const newStudent = await addStudent(formData);
    // L'ID est généré par MongoDB (_id)
    console.log('Créé:', newStudent);
  } catch (error) {
    console.error('Erreur:', error);
    // Afficher un message d'erreur à l'utilisateur
  }
};
```

### 3. Mise à jour (PUT)

#### Avant

```javascript
const { updateStudent } = useAppStore();

const handleUpdate = (id, updates) => {
  updateStudent(id, updates);
};
```

#### Après

```javascript
const { updateStudent } = useApiStore();

const handleUpdate = async (id, updates) => {
  try {
    await updateStudent(id, updates);
  } catch (error) {
    console.error('Erreur:', error);
  }
};
```

### 4. Suppression (DELETE)

#### Avant

```javascript
const { deleteStudent } = useAppStore();

const handleDelete = (id) => {
  if (confirm('Êtes-vous sûr ?')) {
    deleteStudent(id);
  }
};
```

#### Après

```javascript
const { deleteStudent } = useApiStore();

const handleDelete = async (id) => {
  if (confirm('Êtes-vous sûr ?')) {
    try {
      await deleteStudent(id);
    } catch (error) {
      console.error('Erreur:', error);
    }
  }
};
```

### 5. Filtrage et recherche

#### Avant

```javascript
const { students } = useAppStore();

// Filtrage côté client
const activeStudents = students.filter(s => s.status === 'active');
```

#### Après

```javascript
const { students, fetchStudents } = useApiStore();

// Filtrage côté serveur (plus performant)
useEffect(() => {
  fetchStudents({ status: 'active' });
}, []);
```

## 🎨 Pattern recommandé : Composant complet

```javascript
import React, { useEffect, useState } from 'react';
import { useApiStore } from '../store/apiStore';

function StudentsPage() {
  const {
    students,
    loading,
    errors,
    fetchStudents,
    addStudent,
    updateStudent,
    deleteStudent,
  } = useApiStore();

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Charger les données au montage
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      await fetchStudents();
    } catch (error) {
      // Gestion d'erreur centralisée
      console.error('Erreur chargement:', error);
    }
  };

  const handleCreate = async (formData) => {
    try {
      await addStudent(formData);
      setIsModalOpen(false);
      // Optionnel: recharger ou laisser le store se mettre à jour automatiquement
    } catch (error) {
      alert(`Erreur: ${error.message}`);
    }
  };

  const handleUpdate = async (id, updates) => {
    try {
      await updateStudent(id, updates);
    } catch (error) {
      alert(`Erreur: ${error.message}`);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Confirmer la suppression ?')) return;

    try {
      await deleteStudent(id);
    } catch (error) {
      alert(`Erreur: ${error.message}`);
    }
  };

  // États de chargement
  if (loading.students && students.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-gray-500">Chargement des étudiants...</div>
      </div>
    );
  }

  // États d'erreur
  if (errors.students) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-700">Erreur: {errors.students}</p>
        <button
          onClick={loadData}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded-lg"
        >
          Réessayer
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1>Étudiants ({students.length})</h1>

      <button onClick={() => setIsModalOpen(true)}>
        Ajouter un étudiant
      </button>

      <table>
        <tbody>
          {students.map(student => (
            <tr key={student._id}>
              <td>{student.firstName} {student.lastName}</td>
              <td>
                <button onClick={() => handleUpdate(student._id, { status: 'inactive' })}>
                  Désactiver
                </button>
                <button onClick={() => handleDelete(student._id)}>
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal de création */}
      {isModalOpen && (
        <CreateStudentModal
          onSave={handleCreate}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
}

export default StudentsPage;
```

## 🔑 Points clés à retenir

### 1. IDs MongoDB vs IDs locaux

- **Avant** : `student.id` (String généré côté client)
- **Après** : `student._id` (ObjectId MongoDB)

⚠️ Dans le code, utilisez `student._id || student.id` pour la compatibilité.

### 2. Opérations asynchrones

Toutes les opérations API sont **async** :

```javascript
// ❌ Mauvais
addStudent(data);

// ✅ Bon
await addStudent(data);
```

### 3. Gestion des erreurs

```javascript
try {
  await addStudent(data);
} catch (error) {
  // Toujours gérer les erreurs
  console.error(error);
  alert(`Erreur: ${error.message}`);
}
```

### 4. États de chargement

```javascript
if (loading.students) {
  return <Spinner />;
}
```

### 5. Rechargement des données

```javascript
// Option 1: Rechargement manuel
await fetchStudents();

// Option 2: Le store se met à jour automatiquement après CRUD
// (pas besoin de recharger manuellement)
await addStudent(data); // Le nouvel étudiant est ajouté au store automatiquement
```

## 📦 Ressources disponibles

### API Store

- `students, promotions, modules, candidates` : Données
- `loading` : États de chargement par entité
- `errors` : Erreurs par entité
- `fetchXXX()` : Récupérer les données
- `addXXX()` : Créer
- `updateXXX()` : Modifier
- `deleteXXX()` : Supprimer

### API Service (bas niveau)

Si vous avez besoin d'appeler l'API directement :

```javascript
import apiService from '../services/apiService';

const students = await apiService.getStudents({ status: 'active' });
const student = await apiService.getStudent('123');
const created = await apiService.createStudent(data);
const updated = await apiService.updateStudent('123', updates);
await apiService.deleteStudent('123');
```

## 🚀 Plan de migration recommandé

1. **Phase 1** : Migrer les pages de liste simples (Students, Promotions, Modules)
2. **Phase 2** : Migrer les pages avec CRUD complet (Admissions, Candidates)
3. **Phase 3** : Migrer les pages complexes (Dashboard, Reports)
4. **Phase 4** : Supprimer `useAppStore` et localStorage

## ⚙️ Configuration requise

### Variables d'environnement

Créer un fichier `.env` à la racine :

```bash
VITE_API_URL=http://localhost:3001/api
```

### Backend démarré

```bash
cd server
npm install
npm run dev  # Port 3001
```

### MongoDB démarré

```bash
docker run -d -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=admin_password \
  mongo:7
```

### Initialiser les données

```bash
cd server
npm run seed
```

## 🐛 Debugging

### Vérifier que l'API fonctionne

```bash
curl http://localhost:3001/health
```

### Vérifier les données

```bash
curl http://localhost:3001/api/students
```

### Logs backend

```bash
cd server
npm run dev  # Les logs s'affichent dans le terminal
```

### Logs frontend

Les appels API sont loggés dans la console du navigateur.

## 📚 Références

- [README_API.md](./README_API.md) : Documentation complète de l'API
- [src/services/apiService.js](./src/services/apiService.js) : Client HTTP
- [src/store/apiStore.js](./src/store/apiStore.js) : Store Zustand API-backed
