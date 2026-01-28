import React, { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { useAppStore } from '../store/appStore';
import { validateCurriculumData } from '../utils/importCurriculum';
import { importCurriculumToAPI, exportCurriculumFromAPI, fetchAllCursus } from '../utils/importCurriculumAPI';
import { exportAllData, importAllData, clearAllData } from '../utils/dataManager';
import IntegrationsSettings from '../components/IntegrationsSettings';
import MigrationPanel from '../components/MigrationPanel';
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
  ClipboardCheck
} from 'lucide-react';

const ROLES = [
  { id: 'admin', label: 'Administrateur', description: 'Accès système complet', color: 'bg-red-100 text-red-700' },
  { id: 'director', label: 'Directeur', description: 'Accès complet à toutes les fonctionnalités', color: 'bg-purple-100 text-purple-700' },
  { id: 'pedagogical_manager', label: 'Responsable Pédagogique', description: 'Gestion des modules, notes et assiduité', color: 'bg-blue-100 text-blue-700' },
  { id: 'academic_advisor', label: 'Conseiller Académique', description: 'Suivi pédagogique des étudiants', color: 'bg-cyan-100 text-cyan-700' },
  { id: 'admissions_manager', label: 'Responsable Admissions', description: 'Gestion du pipeline candidats', color: 'bg-green-100 text-green-700' },
  { id: 'finance_manager', label: 'Responsable Finance', description: 'Gestion des paiements et facturation', color: 'bg-orange-100 text-orange-700' },
  { id: 'hr_manager', label: 'Responsable RH', description: 'Gestion des ressources humaines', color: 'bg-pink-100 text-pink-700' },
  { id: 'operations_manager', label: 'Responsable Opérations', description: 'Gestion des opérations quotidiennes', color: 'bg-amber-100 text-amber-700' },
  { id: 'staff', label: 'Personnel', description: 'Accès limité au personnel', color: 'bg-gray-100 text-gray-700' },
  { id: 'student', label: 'Étudiant', description: 'Accès au portail étudiant uniquement', color: 'bg-indigo-100 text-indigo-700' },
];

const TABS = [
  { id: 'users', label: 'Utilisateurs', icon: Users },
  { id: 'roles', label: 'Rôles & Permissions', icon: Shield },
  { id: 'admission', label: 'Admission', icon: User },
  { id: 'tig', label: 'Types de TIG', icon: ClipboardCheck },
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
    <div className="bg-white rounded-xl border border-gray-100 p-4 hover:shadow-md transition-all">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-semibold">
            {initials}
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{fullName || 'Sans nom'}</h4>
            <p className="text-sm text-gray-500">{user.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onDelete(user._id)}
            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 size={16} className="text-red-500" />
          </button>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${role?.color}`}>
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
      <div className="bg-white rounded-2xl w-full max-w-lg">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Nouvel utilisateur</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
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
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50"
            >
              {saving ? 'Création...' : 'Créer l\'utilisateur'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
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
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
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
          className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium w-full md:w-auto justify-center"
        >
          <Plus size={18} />
          Nouvel utilisateur
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <RefreshCw className="mx-auto text-gray-300 mb-4 animate-spin" size={48} />
          <p className="text-gray-500">Chargement des utilisateurs...</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
              <Users className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun utilisateur trouvé</h3>
              <p className="text-gray-500">Ajoutez votre premier utilisateur pour commencer.</p>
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
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ROLES.map(role => (
          <div key={role.id} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${role.color}`}>
                  {role.label}
                </span>
                <p className="text-sm text-gray-600 mt-2">{role.description}</p>
              </div>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Edit size={16} className="text-gray-500" />
              </button>
            </div>
            <div className="pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-2">Permissions</p>
              <div className="flex flex-wrap gap-1">
                {role.id === 'director' && (
                  <>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Toutes</span>
                  </>
                )}
                {role.id === 'pedagogy_manager' && (
                  <>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Étudiants</span>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Modules</span>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Notes</span>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Assiduité</span>
                  </>
                )}
                {role.id === 'admission_manager' && (
                  <>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Admissions</span>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Candidats</span>
                  </>
                )}
                {role.id === 'finance_manager' && (
                  <>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Finance</span>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Paiements</span>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Rapports</span>
                  </>
                )}
                {role.id === 'campus_life' && (
                  <>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Événements</span>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Inventaire</span>
                  </>
                )}
                {role.id === 'student' && (
                  <>
                    <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">Portail étudiant</span>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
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
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Mail size={20} className="text-gray-500" />
          Notifications par email
        </h3>
        <div className="space-y-4">
          {[
            { key: 'emailNewStudent', label: 'Nouvel étudiant inscrit' },
            { key: 'emailPaymentReceived', label: 'Paiement reçu' },
            { key: 'emailPaymentLate', label: 'Paiement en retard' },
            { key: 'emailNewCandidate', label: 'Nouvelle candidature' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-2">
              <span className="text-gray-700">{item.label}</span>
              <button
                onClick={() => toggleSetting(item.key)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  settings[item.key] ? 'bg-primary-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings[item.key] ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Bell size={20} className="text-gray-500" />
          Notifications push
        </h3>
        <div className="space-y-4">
          {[
            { key: 'pushAttendance', label: 'Alertes d\'assiduité' },
            { key: 'pushGrades', label: 'Nouvelles notes publiées' },
            { key: 'pushEvents', label: 'Rappels d\'événements' },
            { key: 'pushDeadlines', label: 'Échéances à venir' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between py-2">
              <span className="text-gray-700">{item.label}</span>
              <button
                onClick={() => toggleSetting(item.key)}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  settings[item.key] ? 'bg-primary-600' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    settings[item.key] ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>

      <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium">
        <Save size={18} />
        Enregistrer les préférences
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
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Thème</h3>
        <div className="flex gap-4">
          <button
            onClick={() => setTheme('light')}
            className={`flex-1 p-4 rounded-xl border-2 transition-all ${
              theme === 'light' ? 'border-primary-500 bg-primary-50' : 'border-gray-100 hover:border-gray-200'
            }`}
          >
            <Sun className="mx-auto mb-2 text-yellow-500" size={24} />
            <p className="text-sm font-medium text-gray-900">Clair</p>
          </button>
          <button
            onClick={() => setTheme('dark')}
            className={`flex-1 p-4 rounded-xl border-2 transition-all ${
              theme === 'dark' ? 'border-primary-500 bg-primary-50' : 'border-gray-100 hover:border-gray-200'
            }`}
          >
            <Moon className="mx-auto mb-2 text-gray-600" size={24} />
            <p className="text-sm font-medium text-gray-900">Sombre</p>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Couleur principale</h3>
        <div className="flex gap-3">
          {colors.map(c => (
            <button
              key={c.id}
              onClick={() => setPrimaryColor(c.id)}
              className={`w-10 h-10 rounded-full ${c.color} transition-transform ${
                primaryColor === c.id ? 'ring-2 ring-offset-2 ring-primary-500 scale-110' : 'hover:scale-105'
              }`}
            />
          ))}
        </div>
      </div>

      <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium">
        <Save size={18} />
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
      <div className="bg-gradient-to-r from-primary-600 to-violet-600 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Import / Export de Cursus</h2>
        <p className="text-primary-100">
          Importez des cursus complets au format JSON ou exportez vos cursus existants
        </p>
      </div>

      {/* Sauvegarde Complète des Données */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
            <Database size={20} className="text-violet-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Sauvegarde Complète</h3>
            <p className="text-sm text-gray-500">Exportez ou importez toutes les données de l'application (comptes, configs, formulaires)</p>
          </div>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-800">
              <p className="font-semibold mb-1">Synchronisation entre navigateurs</p>
              <p>Les données sont stockées localement dans votre navigateur. Utilisez cette fonction pour synchroniser vos configurations entre Chrome, Safari, etc.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={exportAllData}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-xl font-medium transition-colors"
          >
            <Download size={18} />
            Exporter toutes les données
          </button>

          <label className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-medium transition-colors cursor-pointer">
            <Upload size={18} />
            Importer les données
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
            className="flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors"
          >
            <Trash2 size={18} />
            Effacer toutes les données
          </button>
        </div>

        {dataImportSuccess && (
          <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4">
            <div className="flex items-center gap-2 text-green-800">
              <CheckCircle size={20} />
              <span className="font-medium">Import réussi ! La page va se recharger...</span>
            </div>
          </div>
        )}
      </div>

      {/* Import Section */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
            <Upload size={20} className="text-green-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Importer un cursus</h3>
            <p className="text-sm text-gray-500">Importez un cursus complet avec ses modules et phases depuis un fichier JSON (persisté dans MongoDB)</p>
          </div>
        </div>

        <div className="space-y-4">
          {/* Documentation et schema */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertCircle size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-blue-900 mb-2">Comment ça fonctionne ?</p>
                <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                  <li>Téléchargez le schéma JSON exemple ci-dessous</li>
                  <li>Créez votre fichier JSON en suivant le format documenté</li>
                  <li>Importez le fichier ici</li>
                  <li>Assignez les pédagogues via la page Modules</li>
                  <li>Créez une promotion et associez-la au cursus</li>
                  <li>Lancez la planification automatique</li>
                </ol>
                <button
                  onClick={handleDownloadSchema}
                  className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                >
                  <Download size={16} />
                  Télécharger le schéma JSON exemple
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
              className={`flex items-center justify-center gap-3 px-6 py-4 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
                importing
                  ? 'border-gray-300 bg-gray-50'
                  : 'border-gray-300 hover:border-primary-500 hover:bg-primary-50'
              }`}
            >
              {importing ? (
                <>
                  <RefreshCw size={20} className="animate-spin text-gray-400" />
                  <span className="text-gray-600 font-medium">Import en cours...</span>
                </>
              ) : (
                <>
                  <FileJson size={20} className="text-gray-400" />
                  <span className="text-gray-600 font-medium">
                    Cliquez pour sélectionner un fichier JSON
                  </span>
                </>
              )}
            </label>
          </div>

          {/* Import success */}
          {importResult && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-green-900 mb-2">
                    Import réussi ! 🎉
                  </p>
                  <div className="text-sm text-green-800 space-y-1">
                    <p><strong>Cursus:</strong> {importResult.cursus.name} ({importResult.cursus.code})</p>
                    <p><strong>Modules importés:</strong> {importResult.modulesCount}</p>
                    <div className="mt-2 bg-white rounded-lg p-3 max-h-32 overflow-y-auto">
                      <p className="text-xs font-semibold text-gray-700 mb-1">Détails des modules:</p>
                      <ul className="text-xs text-gray-600 space-y-0.5">
                        {importResult.summary.modulesImported.map((m, idx) => (
                          <li key={idx}>
                            • {m.code} - {m.name} ({m.phasesCount} phase{m.phasesCount > 1 ? 's' : ''})
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <p className="text-sm text-green-700 mt-3">
                    ➜ Prochaine étape: Allez dans <strong>Modules</strong> pour assigner les pédagogues
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Import error */}
          {importError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle size={20} className="text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-red-900 mb-2">Erreur d'import</p>
                  <pre className="text-xs text-red-800 bg-white rounded-lg p-3 overflow-x-auto whitespace-pre-wrap">
                    {importError}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Export Section */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <Download size={20} className="text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Exporter un cursus</h3>
            <p className="text-sm text-gray-500">Exportez un cursus existant depuis MongoDB au format JSON pour sauvegarde ou partage</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sélectionner un cursus à exporter
            </label>
            <select
              value={selectedCursusForExport}
              onChange={(e) => setSelectedCursusForExport(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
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
            className="w-full px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download size={20} />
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
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-green-800">
            <CheckCircle size={20} />
            <span className="font-medium">Configuration enregistrée avec succès !</span>
          </div>
        </div>
      )}

      {/* Quiz d'anglais */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
            <Globe size={20} className="text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Quiz d'anglais</h3>
            <p className="text-sm text-gray-500">Quiz obligatoire pour tous les candidats</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sélectionner le quiz d'anglais
            </label>
            <select
              value={englishQuizId}
              onChange={(e) => setEnglishQuizId(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Aucun quiz sélectionné --</option>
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
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
            Enregistrer le quiz d'anglais
          </button>
        </div>
      </div>

      {/* Email de confirmation de soumission */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
            <Mail size={20} className="text-emerald-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Email de confirmation</h3>
            <p className="text-sm text-gray-500">Email envoyé après soumission du dossier</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sélectionner le template email
            </label>
            <select
              value={submissionEmailTemplateId}
              onChange={(e) => setSubmissionEmailTemplateId(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Aucun template sélectionné --</option>
              {emailTemplates.map(t => (
                <option key={t._id} value={t._id}>
                  {t.name} {t.subject ? `- ${t.subject}` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email d'expéditeur (From)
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
                className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              />
              <select
                value={resendFromEmail?.split('@')[1] || ''}
                onChange={(e) => {
                  const localPart = resendFromEmail?.split('@')[0] || 'admission';
                  setResendFromEmail(localPart + '@' + e.target.value);
                }}
                className="w-1/2 px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              >
                <option value="">-- Sélectionner un domaine --</option>
                {resendDomains.map(domain => (
                  <option key={domain.id} value={domain.name}>
                    {domain.name}
                  </option>
                ))}
              </select>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Email d'expéditeur pour les emails d'admission
            </p>
          </div>

          <button
            onClick={handleSaveEmailTemplate}
            disabled={saving || !submissionEmailTemplateId}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
            Enregistrer la configuration email
          </button>
        </div>
      </div>

      {/* Quiz techniques */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
              <SettingsIcon size={20} className="text-violet-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">Quiz techniques</h3>
              <p className="text-sm text-gray-500">Configuration des quiz par programme</p>
            </div>
          </div>
          <button
            onClick={handleAddTechnicalQuiz}
            className="flex items-center gap-2 px-3 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors text-sm font-medium"
          >
            <Plus size={16} />
            Ajouter
          </button>
        </div>

        <div className="space-y-3">
          {technicalQuizzes.map((tq, index) => (
            <div key={index} className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
              <div className="flex-1 grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Programme</label>
                  <select
                    value={tq.program}
                    onChange={(e) => handleUpdateTechnicalQuiz(index, 'program', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  >
                    <option value="">-- Sélectionner --</option>
                    {cursus.map(c => (
                      <option key={c._id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Quiz</label>
                  <select
                    value={tq.quizId._id || tq.quizId || ''}
                    onChange={(e) => handleUpdateTechnicalQuiz(index, 'quizId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm"
                  >
                    <option value="">-- Sélectionner --</option>
                    {publishedQuizzes.map(q => (
                      <option key={q._id} value={q._id}>
                        {q.name} ({q.type})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => handleSaveTechnicalQuiz(index)}
                  disabled={saving}
                  className="p-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  title="Enregistrer"
                >
                  <Save size={16} />
                </button>
                <button
                  onClick={() => handleRemoveTechnicalQuiz(index)}
                  className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  title="Supprimer"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}

          {technicalQuizzes.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <p className="text-sm">Aucun quiz technique configuré</p>
              <p className="text-xs mt-1">Cliquez sur "Ajouter" pour commencer</p>
            </div>
          )}
        </div>
      </div>

      {/* Templates email par étape du pipeline */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
            <Mail size={20} className="text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Templates email par étape</h3>
            <p className="text-sm text-gray-500">Associez un template email à chaque colonne du pipeline</p>
          </div>
        </div>

        <div className="space-y-3">
          {PIPELINE_STAGES.map(stage => (
            <div key={stage.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="font-medium text-gray-900 text-sm">{stage.label}</div>
                <div className="text-xs text-gray-500">{stage.description}</div>
              </div>
              <select
                value={pipelineEmailTemplates[stage.id] || ''}
                onChange={(e) => setPipelineEmailTemplates({...pipelineEmailTemplates, [stage.id]: e.target.value})}
                className="px-3 py-2 border border-gray-200 rounded-lg text-sm min-w-[300px]"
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

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSavePipelineTemplates}
            disabled={saving}
            className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <Save size={18} />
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
    address: 'Cocody, Abidjan, Côte d\'Ivoire',
    currency: 'FCFA',
    language: 'fr',
    timezone: 'Africa/Abidjan',
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Building size={20} className="text-gray-500" />
          Informations de l'établissement
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom de l'école</label>
            <input
              type="text"
              value={settings.schoolName}
              onChange={(e) => setSettings({...settings, schoolName: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email de contact</label>
            <input
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({...settings, email: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone</label>
            <input
              type="tel"
              value={settings.phone}
              onChange={(e) => setSettings({...settings, phone: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Adresse</label>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => setSettings({...settings, address: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Globe size={20} className="text-gray-500" />
          Localisation
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Devise</label>
            <select
              value={settings.currency}
              onChange={(e) => setSettings({...settings, currency: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="FCFA">FCFA (XOF)</option>
              <option value="EUR">Euro (EUR)</option>
              <option value="USD">Dollar US (USD)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Langue</label>
            <select
              value={settings.language}
              onChange={(e) => setSettings({...settings, language: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="fr">Français</option>
              <option value="en">English</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fuseau horaire</label>
            <select
              value={settings.timezone}
              onChange={(e) => setSettings({...settings, timezone: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="Africa/Abidjan">Africa/Abidjan (GMT+0)</option>
              <option value="Europe/Paris">Europe/Paris (GMT+1)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Database size={20} className="text-gray-500" />
          Données
        </h3>
        <div className="flex flex-wrap gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
            <RefreshCw size={16} />
            Exporter les données
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
            <Database size={16} />
            Sauvegarder
          </button>
        </div>
      </div>

      <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium">
        <Save size={18} />
        Enregistrer les paramètres
      </button>
    </div>
  );
}

function TIGTypesTab() {
  const [tigTypes, setTigTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [newType, setNewType] = useState({ id: '', label: '', description: '', defaultHours: 2, active: true });
  const [editingId, setEditingId] = useState(null);
  const { token } = useAuthStore();

  useEffect(() => {
    loadTigTypes();
  }, []);

  const loadTigTypes = async () => {
    setLoading(true);
    try {
      const response = await fetch(apiUrl('settings'));
      if (response.ok) {
        const data = await response.json();
        setTigTypes(data.tigTypes || []);
      }
    } catch (error) {
      console.error('Error loading TIG types:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      const response = await fetch(apiUrl('settings'), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ tigTypes })
      });

      if (response.ok) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      } else {
        alert('Erreur lors de la sauvegarde');
      }
    } catch (error) {
      console.error('Error saving TIG types:', error);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleAddType = () => {
    if (!newType.id || !newType.label) {
      alert('L\'identifiant et le libellé sont requis');
      return;
    }

    if (tigTypes.some(t => t.id === newType.id)) {
      alert('Cet identifiant existe déjà');
      return;
    }

    setTigTypes([...tigTypes, { ...newType }]);
    setNewType({ id: '', label: '', description: '', defaultHours: 2, active: true });
  };

  const handleUpdateType = (id, field, value) => {
    setTigTypes(tigTypes.map(t =>
      t.id === id ? { ...t, [field]: value } : t
    ));
  };

  const handleDeleteType = (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce type de TIG ?')) return;
    setTigTypes(tigTypes.filter(t => t.id !== id));
  };

  const handleToggleActive = (id) => {
    setTigTypes(tigTypes.map(t =>
      t.id === id ? { ...t, active: !t.active } : t
    ));
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <RefreshCw className="mx-auto text-gray-300 mb-4 animate-spin" size={48} />
        <p className="text-gray-500">Chargement des types de TIG...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {saveSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-green-800">
            <CheckCircle size={20} />
            <span className="font-medium">Types de TIG enregistrés avec succès !</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <ClipboardCheck size={28} />
          <h2 className="text-2xl font-bold">Types de TIG</h2>
        </div>
        <p className="text-blue-100">
          Configurez les types de Travaux d'Intérêt Général disponibles pour l'assignation
        </p>
      </div>

      {/* Existing types */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Types configurés ({tigTypes.length})</h3>

        {tigTypes.length === 0 ? (
          <div className="text-center py-8">
            <ClipboardCheck size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">Aucun type de TIG configuré</p>
            <p className="text-sm text-gray-400">Ajoutez des types ci-dessous pour pouvoir assigner des TIG</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tigTypes.map((type) => (
              <div
                key={type.id}
                className={`flex items-center gap-4 p-4 rounded-xl border ${
                  type.active ? 'bg-white border-gray-200' : 'bg-gray-50 border-gray-100'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{type.label}</span>
                    <span className="text-xs text-gray-400 font-mono bg-gray-100 px-2 py-0.5 rounded">
                      {type.id}
                    </span>
                    {!type.active && (
                      <span className="text-xs text-gray-500 bg-gray-200 px-2 py-0.5 rounded">Inactif</span>
                    )}
                  </div>
                  {type.description && (
                    <p className="text-sm text-gray-500 mt-1">{type.description}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">Heures par défaut: {type.defaultHours}h</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(type.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      type.active
                        ? 'text-green-600 hover:bg-green-50'
                        : 'text-gray-400 hover:bg-gray-100'
                    }`}
                    title={type.active ? 'Désactiver' : 'Activer'}
                  >
                    {type.active ? <Check size={18} /> : <X size={18} />}
                  </button>
                  <button
                    onClick={() => handleDeleteType(type.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add new type */}
      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Plus size={20} className="text-blue-600" />
          Ajouter un type de TIG
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Identifiant *</label>
            <input
              type="text"
              value={newType.id}
              onChange={(e) => setNewType({ ...newType, id: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
              placeholder="ex: cleaning, organization..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-400 mt-1">Identifiant unique sans espaces</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Libellé *</label>
            <input
              type="text"
              value={newType.label}
              onChange={(e) => setNewType({ ...newType, label: e.target.value })}
              placeholder="ex: Nettoyage, Rangement..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input
              type="text"
              value={newType.description}
              onChange={(e) => setNewType({ ...newType, description: e.target.value })}
              placeholder="Description optionnelle..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Heures par défaut</label>
            <input
              type="number"
              min="1"
              max="100"
              value={newType.defaultHours}
              onChange={(e) => setNewType({ ...newType, defaultHours: parseInt(e.target.value) || 2 })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <button
          onClick={handleAddType}
          disabled={!newType.id || !newType.label}
          className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Plus size={18} />
          Ajouter ce type
        </button>
      </div>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-medium disabled:opacity-50"
        >
          {saving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
          {saving ? 'Enregistrement...' : 'Enregistrer les types de TIG'}
        </button>
      </div>

      {/* Suggested types */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start gap-3">
          <AlertCircle size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-blue-900 mb-2">Types de TIG suggérés</p>
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'cleaning', label: 'Nettoyage' },
                { id: 'organization', label: 'Rangement' },
                { id: 'administrative', label: 'Tâches administratives' },
                { id: 'event_support', label: 'Support événementiel' },
                { id: 'tutoring', label: 'Tutorat' },
                { id: 'maintenance', label: 'Maintenance' },
              ].filter(s => !tigTypes.some(t => t.id === s.id)).map(suggestion => (
                <button
                  key={suggestion.id}
                  onClick={() => setNewType({ ...newType, id: suggestion.id, label: suggestion.label })}
                  className="px-3 py-1 bg-white border border-blue-200 text-blue-700 rounded-lg text-sm hover:bg-blue-100 transition-colors"
                >
                  + {suggestion.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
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
      case 'tig':
        return <TIGTypesTab />;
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
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2">
        <div className="flex flex-wrap gap-1">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <tab.icon size={18} />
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
