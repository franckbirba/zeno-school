import React, { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { validateCurriculumData } from '../utils/importCurriculum';
import { importCurriculumToAPI, exportCurriculumFromAPI, fetchAllCursus } from '../utils/importCurriculumAPI';
import { exportAllData, importAllData, clearAllData } from '../utils/dataManager';
import IntegrationsSettings from '../components/IntegrationsSettings';
import MigrationPanel from '../components/MigrationPanel';
import { LoadingSpinner } from '../components/ui';
import { apiUrl } from '../config/api';
import { apiService } from '../services/apiService';
import {
  Settings as SettingsIcon,
  Users,
  Shield,
  Bell,
  Palette,
  Database,
  Key,
  Mail,
  Plus,
  Search,
  Edit,
  Trash2,
  X,
  Check,
  Eye,
  EyeOff,
  Save,
  RefreshCw,
  Lock,
  User,
  Building,
  Globe,
  Moon,
  Sun,
  Upload,
  Download,
  FileJson,
  AlertCircle,
  CheckCircle,
  Plug,
  ClipboardCheck,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
  ChevronRight,
  Copy
} from 'lucide-react';

const ROLES = [
  { id: 'admin', label: 'Administrateur', description: 'Accès système complet', color: 'bg-red-100 text-red-700' },
  { id: 'director', label: 'Directeur', description: 'Accès complet à toutes les fonctionnalités', color: 'bg-purple-100 text-purple-700' },
  { id: 'pedagogy', label: 'Responsable Pédagogique', description: 'Gestion des modules, notes et assiduité', color: 'bg-blue-100 text-blue-700' },
  { id: 'admissions', label: 'Responsable Admissions', description: 'Gestion du pipeline candidats', color: 'bg-green-100 text-green-700' },
  { id: 'daf', label: 'Responsable Finance (DAF)', description: 'Gestion des paiements et facturation', color: 'bg-orange-100 text-orange-700' },
  { id: 'staff', label: 'Personnel', description: 'Accès au personnel et équipe pédagogique', color: 'bg-gray-100 text-gray-700' },
  { id: 'student', label: 'Étudiant', description: 'Accès au portail étudiant uniquement', color: 'bg-indigo-100 text-indigo-700' },
];

// Définition des modules et permissions disponibles
const PERMISSION_MODULES = [
  {
    id: 'students',
    label: 'Étudiants',
    icon: '👨‍🎓',
    permissions: [
      { id: 'students.view', label: 'Consulter', description: 'Voir la liste des étudiants' },
      { id: 'students.create', label: 'Créer', description: 'Ajouter de nouveaux étudiants' },
      { id: 'students.edit', label: 'Modifier', description: 'Modifier les informations étudiants' },
      { id: 'students.delete', label: 'Supprimer', description: 'Supprimer des étudiants' },
    ]
  },
  {
    id: 'candidates',
    label: 'Candidats',
    icon: '📋',
    permissions: [
      { id: 'candidates.view', label: 'Consulter', description: 'Voir les candidatures' },
      { id: 'candidates.create', label: 'Créer', description: 'Ajouter des candidats' },
      { id: 'candidates.edit', label: 'Modifier', description: 'Modifier les candidatures' },
      { id: 'candidates.delete', label: 'Supprimer', description: 'Supprimer des candidatures' },
      { id: 'candidates.pipeline', label: 'Pipeline', description: 'Gérer le pipeline admissions' },
    ]
  },
  {
    id: 'grades',
    label: 'Notes & Évaluations',
    icon: '📊',
    permissions: [
      { id: 'grades.view', label: 'Consulter', description: 'Voir les notes' },
      { id: 'grades.create', label: 'Saisir', description: 'Saisir des notes' },
      { id: 'grades.edit', label: 'Modifier', description: 'Modifier les notes' },
      { id: 'grades.delete', label: 'Supprimer', description: 'Supprimer des notes' },
      { id: 'grades.export', label: 'Exporter', description: 'Exporter les notes' },
    ]
  },
  {
    id: 'attendance',
    label: 'Assiduité',
    icon: '✅',
    permissions: [
      { id: 'attendance.view', label: 'Consulter', description: 'Voir l\'assiduité' },
      { id: 'attendance.create', label: 'Saisir', description: 'Saisir les présences' },
      { id: 'attendance.edit', label: 'Modifier', description: 'Modifier les présences' },
      { id: 'attendance.perdiem', label: 'Per diem', description: 'Gérer les per diem' },
    ]
  },
  {
    id: 'modules',
    label: 'Modules & Cursus',
    icon: '📚',
    permissions: [
      { id: 'modules.view', label: 'Consulter', description: 'Voir les modules' },
      { id: 'modules.create', label: 'Créer', description: 'Créer des modules' },
      { id: 'modules.edit', label: 'Modifier', description: 'Modifier les modules' },
      { id: 'modules.delete', label: 'Supprimer', description: 'Supprimer des modules' },
    ]
  },
  {
    id: 'planning',
    label: 'Planning',
    icon: '📅',
    permissions: [
      { id: 'planning.view', label: 'Consulter', description: 'Voir le planning' },
      { id: 'planning.create', label: 'Créer', description: 'Créer des sessions' },
      { id: 'planning.edit', label: 'Modifier', description: 'Modifier le planning' },
      { id: 'planning.delete', label: 'Supprimer', description: 'Supprimer des sessions' },
    ]
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: '💰',
    permissions: [
      { id: 'finance.view', label: 'Consulter', description: 'Voir les finances' },
      { id: 'finance.payments', label: 'Paiements', description: 'Gérer les paiements' },
      { id: 'finance.validate', label: 'Valider', description: 'Valider les paiements' },
      { id: 'finance.reports', label: 'Rapports', description: 'Générer des rapports' },
    ]
  },
  {
    id: 'events',
    label: 'Événements',
    icon: '🎉',
    permissions: [
      { id: 'events.view', label: 'Consulter', description: 'Voir les événements' },
      { id: 'events.create', label: 'Créer', description: 'Créer des événements' },
      { id: 'events.edit', label: 'Modifier', description: 'Modifier les événements' },
      { id: 'events.delete', label: 'Supprimer', description: 'Supprimer des événements' },
    ]
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: '📄',
    permissions: [
      { id: 'documents.view', label: 'Consulter', description: 'Voir les documents' },
      { id: 'documents.upload', label: 'Uploader', description: 'Téléverser des documents' },
      { id: 'documents.templates', label: 'Templates', description: 'Gérer les templates' },
      { id: 'documents.contracts', label: 'Contrats', description: 'Envoyer des contrats' },
    ]
  },
  {
    id: 'inventory',
    label: 'Inventaire',
    icon: '📦',
    permissions: [
      { id: 'inventory.view', label: 'Consulter', description: 'Voir l\'inventaire' },
      { id: 'inventory.create', label: 'Créer', description: 'Ajouter des articles' },
      { id: 'inventory.edit', label: 'Modifier', description: 'Modifier l\'inventaire' },
      { id: 'inventory.delete', label: 'Supprimer', description: 'Supprimer des articles' },
    ]
  },
  {
    id: 'settings',
    label: 'Paramètres',
    icon: '⚙️',
    permissions: [
      { id: 'settings.view', label: 'Consulter', description: 'Voir les paramètres' },
      { id: 'settings.users', label: 'Utilisateurs', description: 'Gérer les utilisateurs' },
      { id: 'settings.roles', label: 'Rôles', description: 'Gérer les rôles' },
      { id: 'settings.integrations', label: 'Intégrations', description: 'Gérer les intégrations' },
    ]
  },
];

// Permissions par défaut pour chaque rôle
const DEFAULT_ROLE_PERMISSIONS = {
  admin: ['all'], // Accès total
  director: ['all'], // Accès total
  pedagogy: [
    'students.view', 'students.create', 'students.edit',
    'candidates.view', 'candidates.edit',
    'grades.view', 'grades.create', 'grades.edit', 'grades.export',
    'attendance.view', 'attendance.create', 'attendance.edit', 'attendance.perdiem',
    'modules.view', 'modules.create', 'modules.edit',
    'planning.view', 'planning.create', 'planning.edit',
    'events.view', 'events.create', 'events.edit',
    'documents.view', 'documents.upload', 'documents.templates', 'documents.contracts',
  ],
  admissions: [
    'candidates.view', 'candidates.create', 'candidates.edit', 'candidates.delete', 'candidates.pipeline',
    'students.view',
    'events.view', 'events.create', 'events.edit',
    'documents.view', 'documents.upload', 'documents.contracts',
  ],
  daf: [
    'students.view',
    'finance.view', 'finance.payments', 'finance.validate', 'finance.reports',
    'documents.view', 'documents.upload',
  ],
  staff: [
    'students.view',
    'candidates.view',
    'grades.view',
    'attendance.view', 'attendance.create',
    'modules.view',
    'planning.view',
    'events.view', 'events.create',
    'documents.view', 'documents.upload',
    'inventory.view', 'inventory.create', 'inventory.edit',
  ],
  student: [
    'grades.view',
    'attendance.view',
    'planning.view',
    'events.view',
    'documents.view',
  ],
};

const TABS = [
  { id: 'users', label: 'Utilisateurs', icon: Users },
  { id: 'roles', label: 'Rôles & Permissions', icon: Shield },
  { id: 'admission', label: 'Admission', icon: User },
  { id: 'inscriptions', label: 'Inscriptions', icon: ClipboardCheck },
  { id: 'integrations', label: 'Intégrations', icon: Plug },
  { id: 'migration', label: 'Migration MongoDB', icon: Database },
  { id: 'import-export', label: 'Import / Export', icon: FileJson },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Apparence', icon: Palette },
  { id: 'general', label: 'Général', icon: SettingsIcon },
];

function UserCard({ user, onEdit, onDelete }) {
  const role = ROLES.find(r => r.id === user.role);
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
  const initials = fullName
    ? fullName.split(' ').map(n => n[0]).join('').toUpperCase()
    : user.email[0].toUpperCase();

  return (
    <div className="border border-gray-100 rounded-lg p-4 hover:border-gray-200 transition-all">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-medium">
            {initials}
          </div>
          <div>
            <h4 className="font-medium text-gray-900">{fullName || 'Sans nom'}</h4>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        </div>
        <button
          onClick={() => onDelete(user._id)}
          className="text-sm text-red-500 hover:text-red-600"
        >
          <Trash2 size={14} strokeWidth={1.5} />
        </button>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${role?.color}`}>
          {role?.label || user.role}
        </span>
        <span className={`text-xs ${user.active !== false ? 'text-green-600' : 'text-gray-400'}`}>
          {user.active !== false ? 'Actif' : 'Inactif'}
        </span>
      </div>
    </div>
  );
}

function AddUserModal({ onClose, onAdd }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    role: 'student',
    active: true
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onAdd(formData);
      onClose();
    } catch (error) {
      alert(`Error: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-lg">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Nouvel utilisateur</h2>
            <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700">
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-2">L'utilisateur se connectera via Microsoft OAuth</p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prénom *</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                placeholder="Prénom"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nom *</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                placeholder="Nom"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email Microsoft *</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              placeholder="email@epitech.eu"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">Doit correspondre à l'email Microsoft de l'utilisateur</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Rôle *</label>
            <select
              required
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {ROLES.map(r => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="active"
              checked={formData.active}
              onChange={(e) => setFormData({...formData, active: e.target.checked})}
              className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
            />
            <label htmlFor="active" className="text-sm text-gray-700">Compte actif</label>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50 py-2"
            >
              {saving ? 'Création...' : 'Créer l\'utilisateur'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-gray-500 hover:text-gray-700 py-2"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UsersTab() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await apiService.getUsers();
      setUsers(data);
    } catch (error) {
      console.error('Error loading users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (userData) => {
    await apiService.request('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    await loadUsers();
  };

  const handleDeleteUser = async (userId) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) return;

    try {
      await apiService.request(`/users/${userId}`, { method: 'DELETE' });
      await loadUsers();
    } catch (error) {
      alert(`Error: ${error.message}`);
    }
  };

  const filteredUsers = users.filter(u => {
    const name = `${u.firstName || ''} ${u.lastName || ''}`.toLowerCase();
    const matchesSearch = searchQuery === '' ||
      name.includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Rechercher un utilisateur..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="all">Tous les rôles</option>
            {ROLES.map(r => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          <Plus size={14} strokeWidth={1.5} />
          Nouvel utilisateur
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <LoadingSpinner size="md" className="mx-auto text-gray-300 mb-4" />
          <p className="text-sm text-gray-500">Chargement des utilisateurs...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredUsers.map(user => (
              <UserCard
                key={user._id}
                user={user}
                onEdit={() => {}}
                onDelete={handleDeleteUser}
              />
            ))}
          </div>

          {filteredUsers.length === 0 && (
            <div className="text-center py-12">
              <Users className="mx-auto text-gray-300 mb-4" size={32} strokeWidth={1.5} />
              <h3 className="text-sm font-medium text-gray-900 mb-1">Aucun utilisateur trouvé</h3>
              <p className="text-sm text-gray-500">Ajoutez votre premier utilisateur pour commencer.</p>
            </div>
          )}
        </>
      )}

      {showAddModal && (
        <AddUserModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddUser}
        />
      )}
    </div>
  );
}

function RolesTab() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [rolePermissions, setRolePermissions] = useState(DEFAULT_ROLE_PERMISSIONS);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'matrix'
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState(null);

  // Charger les permissions depuis l'API au montage
  useEffect(() => {
    loadPermissions();
  }, []);

  const loadPermissions = async () => {
    setLoading(true);
    try {
      const response = await apiService.get('/permissions');
      if (response.data) {
        // Convertir le tableau en objet { role: permissions[] }
        const permsMap = {};
        response.data.forEach(rp => {
          permsMap[rp.role] = rp.permissions || [];
        });
        // Fusionner avec les défauts pour les rôles manquants
        setRolePermissions({ ...DEFAULT_ROLE_PERMISSIONS, ...permsMap });
      }
    } catch (error) {
      console.error('Error loading permissions:', error);
      // En cas d'erreur, utiliser les permissions par défaut
      setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
    } finally {
      setLoading(false);
    }
  };

  // Vérifier si un rôle a une permission
  const hasPermission = (roleId, permissionId) => {
    const perms = rolePermissions[roleId] || [];
    return perms.includes('all') || perms.includes(permissionId);
  };

  // Vérifier si un rôle a accès à un module (au moins une permission)
  const hasModuleAccess = (roleId, moduleId) => {
    const perms = rolePermissions[roleId] || [];
    if (perms.includes('all')) return true;
    return perms.some(p => p.startsWith(`${moduleId}.`));
  };

  // Compter les permissions d'un module pour un rôle
  const countModulePermissions = (roleId, moduleId) => {
    const perms = rolePermissions[roleId] || [];
    if (perms.includes('all')) {
      const module = PERMISSION_MODULES.find(m => m.id === moduleId);
      return module ? module.permissions.length : 0;
    }
    return perms.filter(p => p.startsWith(`${moduleId}.`)).length;
  };

  // Toggle une permission
  const togglePermission = (roleId, permissionId) => {
    if (roleId === 'admin' || roleId === 'director') return; // Ces rôles ont toujours toutes les permissions

    setRolePermissions(prev => {
      const current = prev[roleId] || [];
      const newPerms = current.includes(permissionId)
        ? current.filter(p => p !== permissionId)
        : [...current, permissionId];
      return { ...prev, [roleId]: newPerms };
    });
  };

  // Toggle toutes les permissions d'un module
  const toggleModulePermissions = (roleId, moduleId) => {
    if (roleId === 'admin' || roleId === 'director') return;

    const module = PERMISSION_MODULES.find(m => m.id === moduleId);
    if (!module) return;

    const allModulePerms = module.permissions.map(p => p.id);
    const currentPerms = rolePermissions[roleId] || [];
    const hasAll = allModulePerms.every(p => currentPerms.includes(p));

    setRolePermissions(prev => {
      const current = prev[roleId] || [];
      let newPerms;
      if (hasAll) {
        // Retirer toutes les permissions du module
        newPerms = current.filter(p => !p.startsWith(`${moduleId}.`));
      } else {
        // Ajouter toutes les permissions du module
        const withoutModule = current.filter(p => !p.startsWith(`${moduleId}.`));
        newPerms = [...withoutModule, ...allModulePerms];
      }
      return { ...prev, [roleId]: newPerms };
    });
  };

  // Sauvegarder les permissions via l'API
  const savePermissions = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      // Sauvegarder chaque rôle modifiable (pas admin/director)
      const rolesToSave = ['pedagogy', 'daf', 'admissions', 'staff', 'student'];
      for (const role of rolesToSave) {
        await apiService.put(`/permissions/${role}`, {
          permissions: rolePermissions[role] || []
        });
      }
      setSaveMessage({ type: 'success', text: 'Permissions sauvegardées' });
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error('Error saving permissions:', error);
      setSaveMessage({ type: 'error', text: 'Erreur lors de la sauvegarde' });
    } finally {
      setSaving(false);
    }
  };

  // Réinitialiser aux valeurs par défaut
  const resetPermissions = () => {
    setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
    setSelectedRole(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="md" className="text-gray-400 mr-3" />
        <span className="text-gray-500">Chargement des permissions...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Message de sauvegarde */}
      {saveMessage && (
        <div className={`flex items-center gap-2 py-2 text-sm ${
          saveMessage.type === 'success' ? 'text-green-700' : 'text-red-700'
        }`}>
          {saveMessage.type === 'success' ? <CheckCircle size={14} strokeWidth={1.5} /> : <AlertCircle size={14} strokeWidth={1.5} />}
          {saveMessage.text}
        </div>
      )}

      {/* Header avec toggle de vue */}
      <div className="flex items-center justify-between py-4 border-b border-gray-100">
        <div>
          <h3 className="text-sm font-medium text-gray-900">Gestion des Roles et Permissions</h3>
          <p className="text-sm text-gray-500">Configurez les acces pour chaque role</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-2 text-sm">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-2 py-1 transition-colors ${
                viewMode === 'cards' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Cartes
            </button>
            <button
              onClick={() => setViewMode('matrix')}
              className={`px-2 py-1 transition-colors ${
                viewMode === 'matrix' ? 'text-primary-600 border-b-2 border-primary-600' : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Matrice
            </button>
          </div>
          <button
            onClick={resetPermissions}
            className="text-sm text-gray-500 hover:text-gray-700"
            title="Reinitialiser"
          >
            <RefreshCw size={14} strokeWidth={1.5} />
          </button>
          <button
            onClick={savePermissions}
            disabled={saving}
            className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
          >
            {saving ? <LoadingSpinner size="sm" /> : <Save size={14} strokeWidth={1.5} />}
            Sauvegarder
          </button>
        </div>
      </div>

      {viewMode === 'cards' ? (
        <>
          {/* Vue Cartes - Liste des roles */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {ROLES.map(role => {
              const isSystemRole = role.id === 'admin' || role.id === 'director';
              const permCount = rolePermissions[role.id]?.includes('all')
                ? 'Toutes'
                : rolePermissions[role.id]?.length || 0;

              return (
                <div
                  key={role.id}
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${
                    selectedRole === role.id ? 'border-primary-500' : 'border-gray-100 hover:border-gray-200'
                  }`}
                  onClick={() => setSelectedRole(selectedRole === role.id ? null : role.id)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${role.color}`}>
                        {role.label}
                      </span>
                      {isSystemRole && (
                        <span className="ml-2 px-1.5 py-0.5 bg-yellow-50 text-yellow-700 rounded text-xs">
                          Systeme
                        </span>
                      )}
                      <p className="text-sm text-gray-500 mt-2">{role.description}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs text-gray-500">Permissions</p>
                      <span className="text-xs font-medium text-primary-600">{permCount}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {PERMISSION_MODULES.map(module => (
                        hasModuleAccess(role.id, module.id) && (
                          <span
                            key={module.id}
                            className="px-1.5 py-0.5 bg-gray-50 rounded text-xs text-gray-600"
                          >
                            {module.icon} {module.label}
                          </span>
                        )
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Panel de detail du role selectionne */}
          {selectedRole && (
            <div className="border border-gray-100 rounded-lg overflow-hidden">
              <div className={`p-4 ${ROLES.find(r => r.id === selectedRole)?.color || 'bg-gray-50'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-sm">
                      {ROLES.find(r => r.id === selectedRole)?.label}
                    </h4>
                    <p className="text-sm opacity-80">
                      {ROLES.find(r => r.id === selectedRole)?.description}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedRole(null)}
                    className="text-sm hover:opacity-70"
                  >
                    <X size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </div>

              <div className="p-4">
                {(selectedRole === 'admin' || selectedRole === 'director') ? (
                  <div className="text-center py-8">
                    <Lock className="mx-auto text-gray-300 mb-4" size={24} strokeWidth={1.5} />
                    <p className="text-sm text-gray-600">
                      Ce role systeme dispose de toutes les permissions.
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Les permissions ne peuvent pas etre modifiees.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {PERMISSION_MODULES.map(module => {
                      const modulePerms = module.permissions;
                      const grantedCount = modulePerms.filter(p => hasPermission(selectedRole, p.id)).length;
                      const allGranted = grantedCount === modulePerms.length;

                      return (
                        <div key={module.id} className="border border-gray-100 rounded-lg overflow-hidden">
                          <div
                            className="flex items-center justify-between p-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() => toggleModulePermissions(selectedRole, module.id)}
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-base">{module.icon}</span>
                              <div>
                                <h5 className="text-sm font-medium text-gray-900">{module.label}</h5>
                                <p className="text-xs text-gray-500">
                                  {grantedCount}/{modulePerms.length} permissions
                                </p>
                              </div>
                            </div>
                            <div className={`w-4 h-4 rounded flex items-center justify-center ${
                              allGranted ? 'bg-primary-600 text-white' : grantedCount > 0 ? 'bg-primary-200' : 'bg-gray-200'
                            }`}>
                              {allGranted && <Check size={10} strokeWidth={2} />}
                              {!allGranted && grantedCount > 0 && <span className="w-1.5 h-1.5 bg-primary-600 rounded-sm" />}
                            </div>
                          </div>

                          <div className="p-3 grid grid-cols-2 md:grid-cols-4 gap-2">
                            {modulePerms.map(perm => (
                              <label
                                key={perm.id}
                                className="flex items-start gap-2 p-2 rounded hover:bg-gray-50 cursor-pointer"
                              >
                                <input
                                  type="checkbox"
                                  checked={hasPermission(selectedRole, perm.id)}
                                  onChange={() => togglePermission(selectedRole, perm.id)}
                                  className="mt-0.5 w-3.5 h-3.5 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                />
                                <div>
                                  <p className="text-sm text-gray-900">{perm.label}</p>
                                  <p className="text-xs text-gray-500">{perm.description}</p>
                                </div>
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      ) : (
        /* Vue Matrice */
        <div className="border border-gray-100 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50">
                  <th className="sticky left-0 bg-gray-50 px-4 py-3 text-left text-sm font-medium text-gray-900 border-b border-r">
                    Module / Permission
                  </th>
                  {ROLES.filter(r => r.id !== 'student').map(role => (
                    <th key={role.id} className="px-4 py-3 text-center border-b min-w-[100px]">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${role.color}`}>
                        {role.label}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PERMISSION_MODULES.map((module, moduleIdx) => (
                  <React.Fragment key={module.id}>
                    {/* Ligne du module */}
                    <tr className={moduleIdx > 0 ? 'border-t-2' : ''}>
                      <td className="sticky left-0 bg-gray-100 px-4 py-2 font-medium text-gray-900 border-r">
                        <span className="flex items-center gap-2">
                          <span>{module.icon}</span>
                          {module.label}
                        </span>
                      </td>
                      {ROLES.filter(r => r.id !== 'student').map(role => {
                        const isSystemRole = role.id === 'admin' || role.id === 'director';
                        const grantedCount = countModulePermissions(role.id, module.id);
                        const totalCount = module.permissions.length;
                        const allGranted = grantedCount === totalCount;

                        return (
                          <td
                            key={role.id}
                            className="px-4 py-2 text-center bg-gray-50"
                          >
                            {isSystemRole ? (
                              <span className="text-green-600">
                                <Check size={14} strokeWidth={1.5} className="mx-auto" />
                              </span>
                            ) : (
                              <button
                                onClick={() => toggleModulePermissions(role.id, module.id)}
                                className={`w-6 h-6 rounded flex items-center justify-center mx-auto ${
                                  allGranted
                                    ? 'bg-green-500 text-white'
                                    : grantedCount > 0
                                      ? 'bg-yellow-400 text-white'
                                      : 'bg-gray-200 hover:bg-gray-300'
                                }`}
                              >
                                {allGranted ? <Check size={12} strokeWidth={2} /> : grantedCount > 0 ? grantedCount : ''}
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                    {/* Lignes des permissions */}
                    {module.permissions.map(perm => (
                      <tr key={perm.id} className="border-t border-gray-100">
                        <td className="sticky left-0 bg-white px-4 py-2 text-sm text-gray-600 border-r pl-8">
                          {perm.label}
                        </td>
                        {ROLES.filter(r => r.id !== 'student').map(role => {
                          const isSystemRole = role.id === 'admin' || role.id === 'director';
                          const granted = hasPermission(role.id, perm.id);

                          return (
                            <td key={role.id} className="px-4 py-2 text-center">
                              {isSystemRole ? (
                                <Check size={14} strokeWidth={1.5} className="mx-auto text-green-600" />
                              ) : (
                                <input
                                  type="checkbox"
                                  checked={granted}
                                  onChange={() => togglePermission(role.id, perm.id)}
                                  className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                                />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>

          {/* Legende */}
          <div className="p-3 bg-gray-50 border-t flex items-center gap-4 text-xs">
            <span className="text-gray-500">Legende:</span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-green-500 flex items-center justify-center text-white">
                <Check size={10} strokeWidth={2} />
              </span>
              Toutes permissions
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-yellow-400 flex items-center justify-center text-white text-xs">
                2
              </span>
              Permissions partielles
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded bg-gray-200" />
              Aucune permission
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function NotificationsTab() {
  const [settings, setSettings] = useState({
    emailNewStudent: true,
    emailPaymentReceived: true,
    emailPaymentLate: true,
    emailNewCandidate: true,
    pushAttendance: true,
    pushGrades: true,
    pushEvents: true,
    pushDeadlines: false,
  });

  const toggleSetting = (key) => {
    setSettings({ ...settings, [key]: !settings[key] });
  };

  return (
    <div className="space-y-6">
      <div className="py-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          <Mail size={14} strokeWidth={1.5} className="text-gray-500" />
          Notifications par email
        </h3>
        <div className="space-y-3">
          {[
            { key: 'emailNewStudent', label: 'Nouvel etudiant inscrit' },
            { key: 'emailPaymentReceived', label: 'Paiement recu' },
            { key: 'emailPaymentLate', label: 'Paiement en retard' },
            { key: 'emailNewCandidate', label: 'Nouvelle candidature' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-1">
              <span className="text-sm text-gray-700">{item.label}</span>
              <button
                onClick={() => toggleSetting(item.key)}
                className={`relative w-10 h-5 rounded-full transition-colors ${
                  settings[item.key] ? 'bg-primary-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings[item.key] ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="py-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          <Bell size={14} strokeWidth={1.5} className="text-gray-500" />
          Notifications push
        </h3>
        <div className="space-y-3">
          {[
            { key: 'pushAttendance', label: 'Alertes d\'assiduite' },
            { key: 'pushGrades', label: 'Nouvelles notes publiees' },
            { key: 'pushEvents', label: 'Rappels d\'evenements' },
            { key: 'pushDeadlines', label: 'Echeances a venir' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-1">
              <span className="text-sm text-gray-700">{item.label}</span>
              <button
                onClick={() => toggleSetting(item.key)}
                className={`relative w-10 h-5 rounded-full transition-colors ${
                  settings[item.key] ? 'bg-primary-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings[item.key] ? 'translate-x-5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      <button className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium">
        <Save size={14} strokeWidth={1.5} />
        Enregistrer les preferences
      </button>
    </div>
  );
}

function AppearanceTab() {
  const [theme, setTheme] = useState('light');
  const [primaryColor, setPrimaryColor] = useState('indigo');

  const colors = [
    { id: 'indigo', color: 'bg-indigo-500' },
    { id: 'blue', color: 'bg-blue-500' },
    { id: 'purple', color: 'bg-purple-500' },
    { id: 'green', color: 'bg-green-500' },
    { id: 'orange', color: 'bg-orange-500' },
    { id: 'red', color: 'bg-red-500' },
  ];

  return (
    <div className="space-y-6">
      <div className="py-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-900 mb-3">Theme</h3>
        <div className="flex gap-3">
          <button
            onClick={() => setTheme('light')}
            className={`flex-1 p-3 rounded-lg border transition-all ${
              theme === 'light' ? 'border-primary-500' : 'border-gray-100 hover:border-gray-200'
            }`}
          >
            <Sun className="mx-auto mb-1.5 text-yellow-500" size={18} strokeWidth={1.5} />
            <p className="text-sm text-gray-900">Clair</p>
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`flex-1 p-3 rounded-lg border transition-all ${
              theme === 'dark' ? 'border-primary-500' : 'border-gray-100 hover:border-gray-200'
            }`}
          >
            <Moon className="mx-auto mb-1.5 text-gray-600" size={18} strokeWidth={1.5} />
            <p className="text-sm text-gray-900">Sombre</p>
          </button>
        </div>
      </div>

      <div className="py-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-900 mb-3">Couleur principale</h3>
        <div className="flex gap-2">
          {colors.map(c => (
            <button
              key={c.id}
              onClick={() => setPrimaryColor(c.id)}
              className={`w-8 h-8 rounded-full ${c.color} transition-transform ${
                primaryColor === c.id ? 'ring-2 ring-offset-2 ring-primary-500 scale-110' : 'hover:scale-105'
              }`}
            />
          ))}
        </div>
      </div>

      <button className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium">
        <Save size={14} strokeWidth={1.5} />
        Appliquer les changements
      </button>
    </div>
  );
}

function ImportExportTab() {
  const store = useAppStore();
  const fileInputRef = useRef(null);
  const dataImportRef = useRef(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importError, setImportError] = useState(null);
  const [selectedCursusForExport, setSelectedCursusForExport] = useState('');
  const [dataImportSuccess, setDataImportSuccess] = useState(false);
  const [cursusList, setCursusList] = useState([]);

  // Load cursus list from API for export dropdown
  useEffect(() => {
    const loadCursus = async () => {
      const cursus = await fetchAllCursus();
      setCursusList(cursus);
    };
    loadCursus();
  }, [importResult]); // Reload after successful import

  // Import/Export de toutes les données (localStorage)
  const handleDataImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await importAllData(file);
      setDataImportSuccess(true);
      setTimeout(() => {
        alert('✅ Données importées avec succès ! La page va se recharger.');
        window.location.reload();
      }, 500);
    } catch (error) {
      alert(`❌ Erreur d'import: ${error.message}`);
    }
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);
    setImportError(null);

    try {
      console.log('📖 Reading file:', file.name);
      const text = await file.text();
      console.log('✅ File read, size:', text.length);

      console.log('🔍 Parsing JSON...');
      const data = JSON.parse(text);
      console.log('✅ JSON parsed successfully');

      console.log('🔧 Starting validation...');
      const validatedData = validateCurriculumData(data);
      console.log('✅ Validation complete');

      console.log('📤 Importing to API...');
      const result = await importCurriculumToAPI(validatedData);
      console.log('✅ Import successful:', result);

      setImportResult(result);

      if (result.errors && result.errors.length > 0) {
        console.warn('⚠️ Certains modules n\'ont pas pu être importés:', result.errors);
      }

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('❌ ERROR in handleFileSelect:', error);
      console.error('Stack trace:', error.stack);
      setImportError(error.message);
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async () => {
    if (!selectedCursusForExport) {
      console.warn('Veuillez sélectionner un cursus à exporter');
      return;
    }

    try {
      // Export via API (MongoDB)
      const data = await exportCurriculumFromAPI(selectedCursusForExport);

      // Créer un fichier JSON et le télécharger
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const filename = data.cursus.name?.replace(/\s+/g, '_') || 'cursus';
      a.download = `${filename}_curriculum.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(`Erreur d'export: ${error.message}`, error);
    }
  };

  const handleDownloadSchema = () => {
    window.open('/curriculum-schema-example.json', '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="py-4 border-b border-gray-100">
        <h2 className="text-sm font-medium text-gray-900">Import / Export de Cursus</h2>
        <p className="text-sm text-gray-500 mt-1">
          Importez des cursus complets au format JSON ou exportez vos cursus existants
        </p>
      </div>

      {/* Sauvegarde Complete des Donnees */}
      <div className="py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <Database size={14} strokeWidth={1.5} className="text-violet-600" />
          <div>
            <h3 className="text-sm font-medium text-gray-900">Sauvegarde Complete</h3>
            <p className="text-sm text-gray-500">Exportez ou importez toutes les donnees de l'application</p>
          </div>
        </div>

        <div className="py-3 mb-4">
          <div className="flex items-start gap-2">
            <AlertCircle size={14} strokeWidth={1.5} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-gray-600">
              <p className="font-medium mb-0.5">Synchronisation entre navigateurs</p>
              <p className="text-gray-500">Les donnees sont stockees localement dans votre navigateur.</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4">
          <button
            onClick={exportAllData}
            className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            <Download size={14} strokeWidth={1.5} />
            Exporter toutes les donnees
          </button>

          <label className="flex items-center gap-1.5 text-sm text-green-600 hover:text-green-700 font-medium cursor-pointer">
            <Upload size={14} strokeWidth={1.5} />
            Importer les donnees
            <input
              type="file"
              ref={dataImportRef}
              accept=".json"
              onChange={handleDataImport}
              className="hidden"
            />
          </label>

          <button
            onClick={clearAllData}
            className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-600 font-medium"
          >
            <Trash2 size={14} strokeWidth={1.5} />
            Effacer toutes les donnees
          </button>
        </div>

        {dataImportSuccess && (
          <div className="mt-3 flex items-center gap-2 text-sm text-green-700">
            <CheckCircle size={14} strokeWidth={1.5} />
            <span>Import reussi ! La page va se recharger...</span>
          </div>
        )}
      </div>

      {/* Import Section */}
      <div className="py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <Upload size={14} strokeWidth={1.5} className="text-green-600" />
          <div>
            <h3 className="text-sm font-medium text-gray-900">Importer un cursus</h3>
            <p className="text-sm text-gray-500">Importez un cursus complet avec ses modules et phases depuis un fichier JSON</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Documentation et schema */}
          <div className="py-3">
            <div className="flex items-start gap-2">
              <AlertCircle size={14} strokeWidth={1.5} className="text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 mb-2">Comment ca fonctionne ?</p>
                <ol className="text-sm text-gray-600 space-y-1 list-decimal list-inside">
                  <li>Telechargez le schema JSON exemple ci-dessous</li>
                  <li>Creez votre fichier JSON en suivant le format documente</li>
                  <li>Importez le fichier ici</li>
                  <li>Assignez les pedagogues via la page Modules</li>
                  <li>Creez une promotion et associez-la au cursus</li>
                  <li>Lancez la planification automatique</li>
                </ol>
                <button
                  onClick={handleDownloadSchema}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  <Download size={14} strokeWidth={1.5} />
                  Telecharger le schema JSON exemple
                </button>
              </div>
            </div>
          </div>

          {/* File input */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileSelect}
              className="hidden"
              id="curriculum-file-input"
            />
            <label
              htmlFor="curriculum-file-input"
              className={`flex items-center justify-center gap-2 px-4 py-3 border border-dashed rounded-lg cursor-pointer transition-all ${
                importing
                  ? 'border-gray-200 bg-gray-50'
                  : 'border-gray-200 hover:border-primary-500'
              }`}
            >
              {importing ? (
                <>
                  <LoadingSpinner size="sm" className="text-gray-400" />
                  <span className="text-sm text-gray-500">Import en cours...</span>
                </>
              ) : (
                <>
                  <FileJson size={14} strokeWidth={1.5} className="text-gray-400" />
                  <span className="text-sm text-gray-500">
                    Cliquez pour selectionner un fichier JSON
                  </span>
                </>
              )}
            </label>
          </div>

          {/* Import success */}
          {importResult && (
            <div className="py-3">
              <div className="flex items-start gap-2">
                <CheckCircle size={14} strokeWidth={1.5} className="text-green-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-green-700 mb-2">
                    Import reussi !
                  </p>
                  <div className="text-sm text-gray-600 space-y-1">
                    <p><span className="font-medium">Cursus:</span> {importResult.cursus.name} ({importResult.cursus.code})</p>
                    <p><span className="font-medium">Modules importes:</span> {importResult.modulesCount}</p>
                    <div className="mt-2 border border-gray-100 rounded-lg p-3 max-h-32 overflow-y-auto">
                      <p className="text-xs font-medium text-gray-700 mb-1">Details des modules:</p>
                      <ul className="text-xs text-gray-500 space-y-0.5">
                        {importResult.summary.modulesImported.map((m, idx) => (
                          <li key={idx}>
                            - {m.code} - {m.name} ({m.phasesCount} phase{m.phasesCount > 1 ? 's' : ''})
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 mt-3">
                    Prochaine etape: Allez dans <span className="font-medium">Modules</span> pour assigner les pedagogues
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Import error */}
          {importError && (
            <div className="py-3">
              <div className="flex items-start gap-2">
                <AlertCircle size={14} strokeWidth={1.5} className="text-red-500 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-600 mb-2">Erreur d'import</p>
                  <pre className="text-xs text-red-600 border border-gray-100 rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                    {importError}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Export Section */}
      <div className="py-4">
        <div className="flex items-center gap-2 mb-3">
          <Download size={14} strokeWidth={1.5} className="text-blue-600" />
          <div>
            <h3 className="text-sm font-medium text-gray-900">Exporter un cursus</h3>
            <p className="text-sm text-gray-500">Exportez un cursus existant au format JSON pour sauvegarde ou partage</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1.5">
              Selectionner un cursus a exporter
            </label>
            <select
              value={selectedCursusForExport}
              onChange={(e) => setSelectedCursusForExport(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Choisir un cursus --</option>
              {cursusList.map(c => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.level || 'N/A'})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleExport}
            disabled={!selectedCursusForExport}
            className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={14} strokeWidth={1.5} />
            Exporter au format JSON
          </button>
        </div>
      </div>
    </div>
  );
}

function AdmissionTab() {
  const [quizzes, setQuizzes] = useState([]);
  const [cursus, setCursus] = useState([]);
  const [settings, setAppSettings] = useState(null);
  const [englishQuizId, setEnglishQuizId] = useState('');
  const [technicalQuizzes, setTechnicalQuizzes] = useState([]);
  const [emailTemplates, setEmailTemplates] = useState([]);
  const [submissionEmailTemplateId, setSubmissionEmailTemplateId] = useState('');
  const [pipelineEmailTemplates, setPipelineEmailTemplates] = useState({});
  const [resendFromEmail, setResendFromEmail] = useState('');
  const [resendDomains, setResendDomains] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const { token } = useAuthStore();

  useEffect(() => {
    loadQuizzes();
    loadCursus();
    loadSettings();
    loadEmailTemplates();
    loadResendDomains();
  }, []);

  const loadQuizzes = async () => {
    try {
      const response = await fetch(apiUrl('quizzes'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setQuizzes(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error loading quizzes:', error);
    }
  };

  const loadCursus = async () => {
    try {
      const response = await fetch(apiUrl('cursus/public'));
      if (response.ok) {
        const data = await response.json();
        setCursus(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error loading cursus:', error);
    }
  };

  const loadSettings = async () => {
    try {
      const response = await fetch(apiUrl('settings'));
      if (response.ok) {
        const data = await response.json();
        setAppSettings(data);
        setEnglishQuizId(data.admission?.englishQuizId?._id || data.admission?.englishQuizId || '');
        setTechnicalQuizzes(data.admission?.technicalQuizzes || []);
        setSubmissionEmailTemplateId(data.admission?.submissionEmailTemplateId?._id || data.admission?.submissionEmailTemplateId || '');
        setPipelineEmailTemplates(data.admission?.pipelineEmailTemplates || {});
        setResendFromEmail(data.admission?.resendFromEmail || '');
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const loadEmailTemplates = async () => {
    try {
      const response = await fetch(apiUrl('message-templates'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        console.log('[Settings] Raw templates response:', data);
        const templates = data.templates || data;
        console.log('[Settings] Extracted templates:', templates);
        // Show ALL email templates (active or not) for selection
        const emailTemplates = Array.isArray(templates) ? templates.filter(t => t.type === 'email') : [];
        console.log('[Settings] Filtered email templates:', emailTemplates);
        setEmailTemplates(emailTemplates);
      } else {
        console.error('[Settings] Failed to load templates, status:', response.status);
      }
    } catch (error) {
      console.error('Error loading email templates:', error);
    }
  };

  const loadResendDomains = async () => {
    try {
      const response = await fetch(apiUrl('resend/domains'), {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setResendDomains(data.domains || []);
      }
    } catch (error) {
      console.error('Error loading Resend domains:', error);
    }
  };

  const handleSaveEnglishQuiz = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const response = await fetch(apiUrl('settings/admission/english-quiz'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ quizId: englishQuizId })
      });

      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        await loadSettings();
      } else {
        alert('Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEmailTemplate = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const response = await fetch(apiUrl('settings'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          admission: {
            ...settings?.admission,
            submissionEmailTemplateId,
            resendFromEmail
          }
        })
      });

      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        await loadSettings();
      } else {
        alert('Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleAddTechnicalQuiz = () => {
    setTechnicalQuizzes([...technicalQuizzes, { program: '', quizId: '' }]);
  };

  const handleUpdateTechnicalQuiz = (index, field, value) => {
    const updated = [...technicalQuizzes];
    updated[index][field] = value;
    setTechnicalQuizzes(updated);
  };

  const handleRemoveTechnicalQuiz = (index) => {
    setTechnicalQuizzes(technicalQuizzes.filter((_, i) => i !== index));
  };

  const handleSaveTechnicalQuiz = async (index) => {
    const quiz = technicalQuizzes[index];
    if (!quiz.program || !quiz.quizId) {
      alert('Veuillez sélectionner un programme et un quiz');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch(apiUrl('settings/admission/technical-quiz'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ program: quiz.program, quizId: quiz.quizId._id || quiz.quizId })
      });

      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        await loadSettings();
      } else {
        alert('Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePipelineTemplates = async () => {
    setSaving(true);
    try {
      // Sauvegarder tous les templates en une seule fois
      const promises = Object.entries(pipelineEmailTemplates).map(([stage, templateId]) =>
        fetch(apiUrl('settings/admission/pipeline-template'), {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ stage, templateId: templateId || null })
        })
      );

      const results = await Promise.all(promises);

      if (results.every(r => r.ok)) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
        await loadSettings();
      } else {
        alert('Erreur lors de la sauvegarde de certains templates');
      }
    } catch (error) {
      console.error('Error saving:', error);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const PIPELINE_STAGES = [
    { id: 'lead', label: 'Lead', description: 'Email de première prise de contact' },
    { id: 'preregistered', label: 'Pré-inscrit', description: 'Confirmation de pré-inscription' },
    { id: 'interview', label: 'Entretien', description: 'Confirmation de créneau d\'entretien' },
    { id: 'admitted', label: 'Admis', description: 'Annonce d\'admission' },
    { id: 'enrolled', label: 'Inscrit', description: 'Confirmation d\'inscription finale' },
    { id: 'rejected', label: 'Refusé', description: 'Annonce de refus' },
  ];

  const publishedQuizzes = quizzes.filter(q => q.status === 'published');

  return (
    <div className="space-y-6">
      {saveSuccess && (
        <div className="flex items-center gap-2 py-2 text-sm text-green-700">
          <CheckCircle size={14} strokeWidth={1.5} />
          <span>Configuration enregistree avec succes !</span>
        </div>
      )}

      {/* Quiz d'anglais */}
      <div className="py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <Globe size={14} strokeWidth={1.5} className="text-blue-600" />
          <div>
            <h3 className="text-sm font-medium text-gray-900">Quiz d'anglais</h3>
            <p className="text-sm text-gray-500">Quiz obligatoire pour tous les candidats</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1.5">
              Selectionner le quiz d'anglais
            </label>
            <select
              value={englishQuizId}
              onChange={(e) => setEnglishQuizId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Aucun quiz selectionne --</option>
              {publishedQuizzes.map(q => (
                <option key={q._id} value={q._id}>
                  {q.name} ({q.type}) - {q.questionCount || 0} questions
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleSaveEnglishQuiz}
            disabled={saving || !englishQuizId}
            className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? <LoadingSpinner size="sm" /> : <Save size={14} strokeWidth={1.5} />}
            Enregistrer le quiz d'anglais
          </button>
        </div>
      </div>

      {/* Email de confirmation de soumission */}
      <div className="py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <Mail size={14} strokeWidth={1.5} className="text-emerald-600" />
          <div>
            <h3 className="text-sm font-medium text-gray-900">Email de confirmation</h3>
            <p className="text-sm text-gray-500">Email envoye apres soumission du dossier</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1.5">
              Selectionner le template email
            </label>
            <select
              value={submissionEmailTemplateId}
              onChange={(e) => setSubmissionEmailTemplateId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Aucun template selectionne --</option>
              {emailTemplates.map(t => (
                <option key={t._id} value={t._id}>
                  {t.name} {t.subject ? `- ${t.subject}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1.5">
              Email d'expediteur (From)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={resendFromEmail?.split('@')[0] || ''}
                onChange={(e) => {
                  const localPart = e.target.value;
                  const domain = resendFromEmail?.split('@')[1] || resendDomains[0]?.name || '';
                  setResendFromEmail(localPart + '@' + domain);
                }}
                placeholder="admission"
                className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
              />
              <select
                value={resendFromEmail?.split('@')[1] || ''}
                onChange={(e) => {
                  const localPart = resendFromEmail?.split('@')[0] || 'admission';
                  setResendFromEmail(localPart + '@' + e.target.value);
                }}
                className="w-1/2 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500"
              >
                <option value="">-- Selectionner un domaine --</option>
                {resendDomains.map(domain => (
                  <option key={domain.id} value={domain.name}>
                    {domain.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Email d'expediteur pour les emails d'admission
            </p>
          </div>

          <button
            onClick={handleSaveEmailTemplate}
            disabled={saving || !submissionEmailTemplateId}
            className="flex items-center gap-1.5 text-sm text-emerald-600 hover:text-emerald-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? <LoadingSpinner size="sm" /> : <Save size={14} strokeWidth={1.5} />}
            Enregistrer la configuration email
          </button>
        </div>
      </div>

      {/* Quiz techniques */}
      <div className="py-4 border-b border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <SettingsIcon size={14} strokeWidth={1.5} className="text-violet-600" />
            <div>
              <h3 className="text-sm font-medium text-gray-900">Quiz techniques</h3>
              <p className="text-sm text-gray-500">Configuration des quiz par programme</p>
            </div>
          </div>
          <button
            onClick={handleAddTechnicalQuiz}
            className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            <Plus size={14} strokeWidth={1.5} />
            Ajouter
          </button>
        </div>

        <div className="space-y-2">
          {technicalQuizzes.map((tq, index) => (
            <div key={index} className="flex items-center gap-3 p-3 border border-gray-100 rounded-lg">
              <div className="flex-1 grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Programme</label>
                  <select
                    value={tq.program}
                    onChange={(e) => handleUpdateTechnicalQuiz(index, 'program', e.target.value)}
                    className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm"
                  >
                    <option value="">-- Selectionner --</option>
                    {cursus.map(c => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Quiz</label>
                  <select
                    value={tq.quizId._id || tq.quizId || ''}
                    onChange={(e) => handleUpdateTechnicalQuiz(index, 'quizId', e.target.value)}
                    className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm"
                  >
                    <option value="">-- Selectionner --</option>
                    {publishedQuizzes.map(q => (
                      <option key={q._id} value={q._id}>
                        {q.name} ({q.type})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleSaveTechnicalQuiz(index)}
                  disabled={saving}
                  className="text-sm text-green-600 hover:text-green-700"
                  title="Enregistrer"
                >
                  <Save size={14} strokeWidth={1.5} />
                </button>
                <button
                  onClick={() => handleRemoveTechnicalQuiz(index)}
                  className="text-sm text-red-500 hover:text-red-600"
                  title="Supprimer"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}

          {technicalQuizzes.length === 0 && (
            <div className="text-center py-6 text-gray-400">
              <p className="text-sm">Aucun quiz technique configure</p>
              <p className="text-xs mt-1">Cliquez sur "Ajouter" pour commencer</p>
            </div>
          )}
        </div>
      </div>

      {/* Templates email par etape du pipeline */}
      <div className="py-4">
        <div className="flex items-center gap-2 mb-3">
          <Mail size={14} strokeWidth={1.5} className="text-purple-600" />
          <div>
            <h3 className="text-sm font-medium text-gray-900">Templates email par etape</h3>
            <p className="text-sm text-gray-500">Associez un template email a chaque colonne du pipeline</p>
          </div>
        </div>

        <div className="space-y-2">
          {PIPELINE_STAGES.map(stage => (
            <div key={stage.id} className="flex items-center gap-3 py-2 border-b border-gray-100 last:border-0">
              <div className="flex-1">
                <div className="text-sm text-gray-900">{stage.label}</div>
                <div className="text-xs text-gray-500">{stage.description}</div>
              </div>
              <select
                value={pipelineEmailTemplates[stage.id] || ''}
                onChange={(e) => setPipelineEmailTemplates({...pipelineEmailTemplates, [stage.id]: e.target.value})}
                className="px-2 py-1.5 border border-gray-200 rounded text-sm min-w-[250px]"
              >
                <option value="">-- Aucun template --</option>
                {emailTemplates.map(t => (
                  <option key={t._id} value={t._id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <button
            onClick={handleSavePipelineTemplates}
            disabled={saving}
            className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
          >
            <Save size={14} strokeWidth={1.5} />
            {saving ? 'Sauvegarde...' : 'Enregistrer tous les templates'}
          </button>
        </div>
      </div>
    </div>
  );
}

function GeneralTab() {
  const [settings, setSettings] = useState({
    schoolName: 'Epitech Abidjan',
    email: 'contact@epitech-abidjan.com',
    phone: '+225 27 22 XX XX XX',
    address: 'Cocody, Abidjan, Cote d\'Ivoire',
    currency: 'FCFA',
    language: 'fr',
    timezone: 'Africa/Abidjan',
  });

  return (
    <div className="space-y-6">
      <div className="py-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          <Building size={14} strokeWidth={1.5} className="text-gray-500" />
          Informations de l'etablissement
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Nom de l'ecole</label>
            <input
              type="text"
              value={settings.schoolName}
              onChange={(e) => setSettings({...settings, schoolName: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Email de contact</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({...settings, email: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Telephone</label>
            <input
              type="tel"
              value={settings.phone}
              onChange={(e) => setSettings({...settings, phone: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Adresse</label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings({...settings, address: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="py-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          <Globe size={14} strokeWidth={1.5} className="text-gray-500" />
          Localisation
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Devise</label>
            <select
              value={settings.currency}
              onChange={(e) => setSettings({...settings, currency: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="FCFA">FCFA (XOF)</option>
              <option value="EUR">Euro (EUR)</option>
              <option value="USD">Dollar US (USD)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Langue</label>
            <select
              value={settings.language}
              onChange={(e) => setSettings({...settings, language: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="fr">Francais</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Fuseau horaire</label>
            <select
              value={settings.timezone}
              onChange={(e) => setSettings({...settings, timezone: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="Africa/Abidjan">Africa/Abidjan (GMT+0)</option>
              <option value="Europe/Paris">Europe/Paris (GMT+1)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="py-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
          <Database size={14} strokeWidth={1.5} className="text-gray-500" />
          Donnees
        </h3>
        <div className="flex flex-wrap gap-4">
          <button className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900">
            <RefreshCw size={14} strokeWidth={1.5} />
            Exporter les donnees
          </button>
          <button className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900">
            <Database size={14} strokeWidth={1.5} />
            Sauvegarder
          </button>
        </div>
      </div>

      <button className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium">
        <Save size={14} strokeWidth={1.5} />
        Enregistrer les parametres
      </button>
    </div>
  );
}

const ENROLLMENT_STEP_ORDER = [
  'personal_info', 'documents', 'legal_guardian', 'financial_guardian',
  'first_payment', 'contract', 'final_validation',
];

const STEP_LABELS = {
  personal_info: 'Informations personnelles',
  documents: 'Documents obligatoires',
  legal_guardian: 'Responsable légal',
  financial_guardian: 'Responsable financier',
  first_payment: 'Premier versement',
  contract: 'Signature du contrat',
  final_validation: 'Validation finale',
};

const STEP_DESCRIPTIONS = {
  personal_info: 'Compléter les informations personnelles du candidat',
  documents: 'Collecter les documents administratifs',
  legal_guardian: 'Informations du responsable légal (pédagogique)',
  financial_guardian: 'Informations du responsable financier',
  first_payment: 'Paiement de la première tranche',
  contract: 'Signature du contrat de scolarité via DocuSeal',
  final_validation: 'Validation administrative et création du dossier étudiant',
};

const REQUIRED_OPTIONS = [
  { value: true, label: 'Obligatoire' },
  { value: false, label: 'Désactivé' },
  { value: 'if_minor', label: 'Si mineur' },
];

function InscriptionsTab() {
  const { token } = useAuthStore();
  const [cursusList, setCursusList] = useState([]);
  const [selectedCursusId, setSelectedCursusId] = useState('');
  const [config, setConfig] = useState(null);
  const [isCustom, setIsCustom] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [jsonError, setJsonError] = useState('');
  const [expandedSteps, setExpandedSteps] = useState([]);

  useEffect(() => {
    loadCursus();
  }, []);

  useEffect(() => {
    if (selectedCursusId) {
      loadConfig(selectedCursusId);
    }
  }, [selectedCursusId]);

  const loadCursus = async () => {
    try {
      const res = await fetch(apiUrl('api/cursus'), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      setCursusList(data);
      if (data.length > 0 && !selectedCursusId) {
        setSelectedCursusId(data[0]._id);
      }
    } catch (err) {
      console.error('Error loading cursus:', err);
    }
  };

  const loadConfig = async (cursusId) => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl(`api/cursus/${cursusId}/enrollment-config`), {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const result = await res.json();
      setConfig(result.data.config);
      setIsCustom(result.data.isCustom);
      setJsonInput(JSON.stringify(result.data.config, null, 2));
    } catch (err) {
      console.error('Error loading config:', err);
    } finally {
      setLoading(false);
    }
  };

  const saveConfig = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const res = await fetch(apiUrl(`api/cursus/${selectedCursusId}/enrollment-config`), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config }),
      });
      if (res.ok) {
        setIsCustom(true);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Error saving config:', err);
    } finally {
      setSaving(false);
    }
  };

  const importJson = () => {
    setJsonError('');
    try {
      const parsed = JSON.parse(jsonInput);
      if (!parsed.steps || !parsed.version) {
        setJsonError('Le JSON doit contenir les clés "version" et "steps"');
        return;
      }
      setConfig(parsed);
      setShowJson(false);
    } catch {
      setJsonError('JSON invalide');
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const cursus = cursusList.find(c => c._id === selectedCursusId);
    a.href = url;
    a.download = `enrollment-config-${cursus?.name?.toLowerCase().replace(/\s+/g, '-') || 'config'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleStep = (stepKey) => {
    setExpandedSteps(prev =>
      prev.includes(stepKey) ? prev.filter(s => s !== stepKey) : [...prev, stepKey]
    );
  };

  const updateStepRequired = (stepKey, value) => {
    setConfig(prev => ({
      ...prev,
      steps: {
        ...prev.steps,
        [stepKey]: {
          ...prev.steps[stepKey],
          required: value,
          ...(value === false ? { skipReason: prev.steps[stepKey]?.skipReason || '' } : {}),
        },
      },
    }));
  };

  const updateStepField = (stepKey, field, value) => {
    setConfig(prev => ({
      ...prev,
      steps: {
        ...prev.steps,
        [stepKey]: {
          ...prev.steps[stepKey],
          [field]: value,
        },
      },
    }));
  };

  const updatePaymentField = (field, value) => {
    setConfig(prev => ({
      ...prev,
      payment: {
        ...(prev.payment || {}),
        [field]: value,
      },
    }));
  };

  const updateAuthField = (field, value) => {
    setConfig(prev => ({
      ...prev,
      auth: {
        ...(prev.auth || {}),
        [field]: value,
      },
    }));
  };

  const selectedCursus = cursusList.find(c => c._id === selectedCursusId);

  return (
    <div className="space-y-6">
      {saveSuccess && (
        <div className="flex items-center gap-2 py-2 text-sm text-green-700">
          <CheckCircle size={14} strokeWidth={1.5} />
          <span>Configuration d'inscription enregistree !</span>
        </div>
      )}

      {/* Cursus Selector */}
      <div className="py-4 border-b border-gray-100">
        <div className="flex items-center gap-2 mb-3">
          <ClipboardCheck size={14} strokeWidth={1.5} className="text-emerald-600" />
          <div>
            <h3 className="text-sm font-medium text-gray-900">Pipeline d'inscription par cursus</h3>
            <p className="text-sm text-gray-500">Configurer les etapes d'inscription pour chaque cursus</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedCursusId}
            onChange={(e) => setSelectedCursusId(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            {cursusList.map(c => (
              <option key={c._id} value={c._id}>{c.name} ({c.level})</option>
            ))}
          </select>
          {isCustom && (
            <span className="px-2 py-0.5 bg-amber-50 text-amber-700 text-xs rounded">
              Personnalise
            </span>
          )}
          {!isCustom && config && (
            <span className="px-2 py-0.5 bg-gray-50 text-gray-500 text-xs rounded">
              Par defaut
            </span>
          )}
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="sm" className="text-gray-400" />
        </div>
      )}

      {config && !loading && (
        <>
          {/* Steps Configuration */}
          <div className="py-4 border-b border-gray-100">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Etapes du pipeline</h3>
            <div className="space-y-2">
              {ENROLLMENT_STEP_ORDER.map((stepKey, idx) => {
                const stepConfig = config.steps?.[stepKey] || {};
                const isExpanded = expandedSteps.includes(stepKey);
                const reqValue = stepConfig.required;
                const reqLabel = reqValue === 'if_minor' ? 'Si mineur' : reqValue === false ? 'Desactive' : 'Obligatoire';
                const reqColor = reqValue === false ? 'text-gray-400' : reqValue === 'if_minor' ? 'text-amber-600' : 'text-emerald-600';

                return (
                  <div key={stepKey} className="border border-gray-100 rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleStep(stepKey)}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-50 transition-colors"
                    >
                      <span className="w-5 h-5 bg-gray-100 text-gray-600 rounded flex items-center justify-center text-xs">
                        {idx + 1}
                      </span>
                      <span className="flex-1 text-left text-sm text-gray-900">
                        {STEP_LABELS[stepKey]}
                      </span>
                      <span className={`text-xs ${reqColor}`}>
                        {reqLabel}
                      </span>
                      {isExpanded ? <ChevronDown size={14} strokeWidth={1.5} /> : <ChevronRight size={14} strokeWidth={1.5} />}
                    </button>

                    {isExpanded && (
                      <div className="px-3 pb-3 pt-2 border-t border-gray-100 space-y-3">
                        <p className="text-sm text-gray-500">{STEP_DESCRIPTIONS[stepKey]}</p>

                        {/* Required toggle */}
                        <div>
                          <label className="block text-xs text-gray-500 mb-1.5">Condition</label>
                          <div className="flex gap-2">
                            {REQUIRED_OPTIONS.filter(opt => {
                              if (stepKey === 'final_validation' || stepKey === 'personal_info') return opt.value === true;
                              if (stepKey !== 'legal_guardian') return opt.value !== 'if_minor';
                              return true;
                            }).map(opt => (
                              <button
                                key={String(opt.value)}
                                onClick={() => updateStepRequired(stepKey, opt.value)}
                                className={`px-2 py-1 rounded text-xs transition-colors ${
                                  String(reqValue) === String(opt.value)
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Skip reason when disabled */}
                        {reqValue === false && (
                          <div>
                            <label className="block text-xs text-gray-500 mb-1">Raison du skip</label>
                            <input
                              type="text"
                              value={stepConfig.skipReason || ''}
                              onChange={(e) => updateStepField(stepKey, 'skipReason', e.target.value)}
                              placeholder="Ex: Programme boursier - pas de frais"
                              className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm"
                            />
                          </div>
                        )}

                        {/* Documents config */}
                        {stepKey === 'documents' && (
                          <div>
                            <label className="block text-xs text-gray-500 mb-1.5">Documents requis</label>
                            <div className="flex flex-wrap gap-1.5">
                              {['id_card', 'birth_certificate', 'photo', 'diploma', 'transcript', 'medical_certificate', 'motivation_letter', 'cv'].map(doc => {
                                const isRequired = stepConfig.requiredDocs?.includes(doc);
                                const isOptional = stepConfig.optionalDocs?.includes(doc);
                                return (
                                  <button
                                    key={doc}
                                    onClick={() => {
                                      const reqDocs = [...(stepConfig.requiredDocs || [])];
                                      const optDocs = [...(stepConfig.optionalDocs || [])];
                                      if (isRequired) {
                                        updateStepField(stepKey, 'requiredDocs', reqDocs.filter(d => d !== doc));
                                        updateStepField(stepKey, 'optionalDocs', [...optDocs, doc]);
                                      } else if (isOptional) {
                                        updateStepField(stepKey, 'optionalDocs', optDocs.filter(d => d !== doc));
                                      } else {
                                        updateStepField(stepKey, 'requiredDocs', [...reqDocs, doc]);
                                      }
                                    }}
                                    className={`px-2 py-1 rounded text-xs transition-colors ${
                                      isRequired ? 'text-emerald-700' :
                                      isOptional ? 'text-amber-600' :
                                      'text-gray-400'
                                    }`}
                                  >
                                    {doc.replace(/_/g, ' ')}
                                    {isRequired && ' +'}
                                    {isOptional && ' ~'}
                                  </button>
                                );
                              })}
                            </div>
                            <p className="text-xs text-gray-400 mt-1">Cliquer pour alterner : requis (+) - optionnel (~) - desactive</p>
                          </div>
                        )}

                        {/* Payment config */}
                        {stepKey === 'first_payment' && reqValue !== false && (
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Montant (FCFA)</label>
                              <input
                                type="number"
                                value={stepConfig.amount || ''}
                                onChange={(e) => updateStepField(stepKey, 'amount', parseInt(e.target.value) || 0)}
                                className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm"
                              />
                            </div>
                            <div>
                              <label className="block text-xs text-gray-500 mb-1">Delai (jours)</label>
                              <input
                                type="number"
                                value={stepConfig.deadline_days || ''}
                                onChange={(e) => updateStepField(stepKey, 'deadline_days', parseInt(e.target.value) || 0)}
                                className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm"
                              />
                            </div>
                          </div>
                        )}

                        {/* Contract signers */}
                        {stepKey === 'contract' && reqValue !== false && (
                          <div>
                            <label className="block text-xs text-gray-500 mb-1.5">Signataires</label>
                            <div className="flex flex-wrap gap-1.5">
                              {['student', 'legal_guardian', 'financial_guardian', 'director'].map(signer => {
                                const isActive = stepConfig.signers?.includes(signer);
                                return (
                                  <button
                                    key={signer}
                                    onClick={() => {
                                      const signers = [...(stepConfig.signers || [])];
                                      if (isActive) {
                                        updateStepField(stepKey, 'signers', signers.filter(s => s !== signer));
                                      } else {
                                        updateStepField(stepKey, 'signers', [...signers, signer]);
                                      }
                                    }}
                                    className={`px-2 py-1 rounded text-xs transition-colors ${
                                      isActive ? 'text-primary-700' : 'text-gray-400'
                                    }`}
                                  >
                                    {signer.replace(/_/g, ' ')}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Schedule */}
          <div className="py-4 border-b border-gray-100">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Paiement et Scolarite</h3>
            {config.payment ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Frais de scolarite total (FCFA)</label>
                    <input
                      type="number"
                      value={config.payment.tuitionTotal || ''}
                      onChange={(e) => updatePaymentField('tuitionTotal', parseInt(e.target.value) || 0)}
                      className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Nombre de tranches</label>
                    <input
                      type="number"
                      value={config.payment.schedule?.length || 0}
                      readOnly
                      className="w-full px-2 py-1.5 border border-gray-200 rounded text-sm bg-gray-50"
                    />
                  </div>
                </div>
                {config.payment.schedule && (
                  <div>
                    <label className="block text-xs text-gray-500 mb-1.5">Echeancier</label>
                    <div className="space-y-1">
                      {config.payment.schedule.map((installment, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm">
                          <span className="w-5 h-5 bg-gray-100 rounded text-center leading-5 text-xs text-gray-600">{idx + 1}</span>
                          <span className="flex-1 text-gray-700">{installment.label}</span>
                          <span className="text-xs text-gray-500">{installment.percentage}%</span>
                          <span className="text-xs text-gray-400">J+{installment.deadline_offset_days}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-4 text-gray-400">
                <p className="text-sm">Pas de paiement configure</p>
                <p className="text-xs mt-1">Ce cursus est finance par un partenaire</p>
                <button
                  onClick={() => setConfig(prev => ({
                    ...prev,
                    payment: {
                      tuitionTotal: 0,
                      currency: 'FCFA',
                      schedule: [
                        { label: 'Inscription', percentage: 100, deadline_offset_days: 0 },
                      ],
                    },
                  }))}
                  className="mt-2 text-sm text-primary-600 hover:text-primary-700"
                >
                  + Ajouter une config de paiement
                </button>
              </div>
            )}
          </div>

          {/* Auth Config */}
          <div className="py-4 border-b border-gray-100">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Authentification etudiants</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1.5">Provider principal</label>
                <div className="flex gap-2">
                  {['microsoft', 'google'].map(provider => (
                    <button
                      key={provider}
                      onClick={() => updateAuthField('primaryProvider', provider)}
                      className={`px-2 py-1 rounded text-xs transition-colors ${
                        config.auth?.primaryProvider === provider
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {provider === 'microsoft' ? 'Microsoft' : 'Google'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateAuthField('disableGoogleOnMicrosoftLink', !config.auth?.disableGoogleOnMicrosoftLink)}
                  className="text-gray-400"
                >
                  {config.auth?.disableGoogleOnMicrosoftLink ?
                    <ToggleRight size={20} className="text-primary-600" /> :
                    <ToggleLeft size={20} />
                  }
                </button>
                <div>
                  <p className="text-sm text-gray-700">Desactiver Gmail apres liaison Microsoft</p>
                  <p className="text-xs text-gray-400">Quand un compte Microsoft est lie, l'acces Gmail est coupe</p>
                </div>
              </div>
            </div>
          </div>

          {/* JSON Import/Export */}
          <div className="py-4 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-900">Import / Export JSON</h3>
              <div className="flex gap-3">
                <button
                  onClick={exportJson}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
                >
                  <Download size={14} strokeWidth={1.5} />
                  Exporter
                </button>
                <button
                  onClick={() => setShowJson(!showJson)}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
                >
                  <Upload size={14} strokeWidth={1.5} />
                  {showJson ? 'Masquer' : 'Importer'}
                </button>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(config, null, 2));
                  }}
                  className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
                >
                  <Copy size={14} strokeWidth={1.5} />
                  Copier
                </button>
              </div>
            </div>

            {showJson && (
              <div className="space-y-2">
                <textarea
                  value={jsonInput}
                  onChange={(e) => {
                    setJsonInput(e.target.value);
                    setJsonError('');
                  }}
                  rows={10}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg font-mono text-xs leading-relaxed focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                {jsonError && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle size={12} strokeWidth={1.5} /> {jsonError}
                  </p>
                )}
                <button
                  onClick={importJson}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  Appliquer le JSON
                </button>
              </div>
            )}
          </div>

          {/* Save Button */}
          <div className="flex justify-end gap-4 pt-2">
            <button
              onClick={() => loadConfig(selectedCursusId)}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700"
            >
              <RefreshCw size={14} strokeWidth={1.5} />
              Reinitialiser
            </button>
            <button
              onClick={saveConfig}
              disabled={saving}
              className="flex items-center gap-1.5 text-sm text-primary-600 hover:text-primary-700 font-medium disabled:opacity-50"
            >
              <Save size={14} strokeWidth={1.5} />
              {saving ? 'Enregistrement...' : 'Enregistrer la configuration'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState('users');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'users':
        return <UsersTab />;
      case 'roles':
        return <RolesTab />;
      case 'admission':
        return <AdmissionTab />;
      case 'inscriptions':
        return <InscriptionsTab />;
      case 'integrations':
        return <IntegrationsSettings />;
      case 'migration':
        return <MigrationPanel />;
      case 'import-export':
        return <ImportExportTab />;
      case 'notifications':
        return <NotificationsTab />;
      case 'appearance':
        return <AppearanceTab />;
      case 'general':
        return <GeneralTab />;
      default:
        return <UsersTab />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="border-b border-gray-100">
        <div className="flex flex-wrap gap-6">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 pb-3 text-sm transition-all border-b-2 -mb-px ${
                activeTab === tab.id
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon size={14} strokeWidth={1.5} />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {renderTabContent()}
    </div>
  );
}
