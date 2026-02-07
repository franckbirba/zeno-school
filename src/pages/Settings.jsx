import React, { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { validateCurriculumData } from '../utils/importCurriculum';
import { importCurriculumToAPI, exportCurriculumFromAPI, fetchAllCursus } from '../utils/importCurriculumAPI';
import { exportAllData, importAllData, clearAllData } from '../utils/dataManager';
import IntegrationsSettings from '../components/IntegrationsSettings';
import MigrationPanel from '../components/MigrationPanel';
import { apiUrl } from '../config/api';
import { apiService } from '../services/apiService';
import {
  Page,
  PageHeader,
  SectionHeader,
  Tabs,
  Tab,
  TabPanel,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Stack,
  Flex,
  Grid,
  ContentGrid,
  LabelValue,
  ActionBar,
  Divider,
  Inline,
  InfoRow,
  Description,
  Title,
  Muted,
  FormField,
  Input,
  Select,
  Checkbox,
  SearchInput,
  Textarea,
  Button,
  IconButton,
  Badge,
  EmptyState,
  LoadingState,
  LoadingSpinner,
  Alert,
  Modal,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
  Avatar,
} from '../components/ui';
import {
  Settings as SettingsIcon,
  Users,
  Shield,
  Bell,
  Palette,
  Database,
  Mail,
  Plus,
  Edit,
  Trash2,
  X,
  Check,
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
  { id: 'admin', label: 'Administrateur', description: 'Acces systeme complet', color: 'bg-red-100 text-red-700' },
  { id: 'director', label: 'Directeur', description: 'Acces complet a toutes les fonctionnalites', color: 'bg-purple-100 text-purple-700' },
  { id: 'pedagogy', label: 'Responsable Pedagogique', description: 'Gestion des modules, notes et assiduite', color: 'bg-blue-100 text-blue-700' },
  { id: 'admissions', label: 'Responsable Admissions', description: 'Gestion du pipeline candidats', color: 'bg-green-100 text-green-700' },
  { id: 'daf', label: 'Responsable Finance (DAF)', description: 'Gestion des paiements et facturation', color: 'bg-orange-100 text-orange-700' },
  { id: 'staff', label: 'Personnel', description: 'Acces au personnel et equipe pedagogique', color: 'bg-gray-100 text-gray-700' },
  { id: 'student', label: 'Etudiant', description: 'Acces au portail etudiant uniquement', color: 'bg-indigo-100 text-indigo-700' },
];

const PERMISSION_MODULES = [
  {
    id: 'students',
    label: 'Etudiants',
    icon: Users,
    permissions: [
      { id: 'students.view', label: 'Consulter', description: 'Voir la liste des etudiants' },
      { id: 'students.create', label: 'Creer', description: 'Ajouter de nouveaux etudiants' },
      { id: 'students.edit', label: 'Modifier', description: 'Modifier les informations etudiants' },
      { id: 'students.delete', label: 'Supprimer', description: 'Supprimer des etudiants' },
    ]
  },
  {
    id: 'candidates',
    label: 'Candidats',
    icon: ClipboardCheck,
    permissions: [
      { id: 'candidates.view', label: 'Consulter', description: 'Voir les candidatures' },
      { id: 'candidates.create', label: 'Creer', description: 'Ajouter des candidats' },
      { id: 'candidates.edit', label: 'Modifier', description: 'Modifier les candidatures' },
      { id: 'candidates.delete', label: 'Supprimer', description: 'Supprimer des candidatures' },
      { id: 'candidates.pipeline', label: 'Pipeline', description: 'Gerer le pipeline admissions' },
    ]
  },
  {
    id: 'grades',
    label: 'Notes & Evaluations',
    icon: SettingsIcon,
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
    label: 'Assiduite',
    icon: Check,
    permissions: [
      { id: 'attendance.view', label: 'Consulter', description: 'Voir l\'assiduite' },
      { id: 'attendance.create', label: 'Saisir', description: 'Saisir les presences' },
      { id: 'attendance.edit', label: 'Modifier', description: 'Modifier les presences' },
      { id: 'attendance.perdiem', label: 'Per diem', description: 'Gerer les per diem' },
    ]
  },
  {
    id: 'modules',
    label: 'Modules & Cursus',
    icon: Database,
    permissions: [
      { id: 'modules.view', label: 'Consulter', description: 'Voir les modules' },
      { id: 'modules.create', label: 'Creer', description: 'Creer des modules' },
      { id: 'modules.edit', label: 'Modifier', description: 'Modifier les modules' },
      { id: 'modules.delete', label: 'Supprimer', description: 'Supprimer des modules' },
    ]
  },
  {
    id: 'planning',
    label: 'Planning',
    icon: SettingsIcon,
    permissions: [
      { id: 'planning.view', label: 'Consulter', description: 'Voir le planning' },
      { id: 'planning.create', label: 'Creer', description: 'Creer des sessions' },
      { id: 'planning.edit', label: 'Modifier', description: 'Modifier le planning' },
      { id: 'planning.delete', label: 'Supprimer', description: 'Supprimer des sessions' },
    ]
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: SettingsIcon,
    permissions: [
      { id: 'finance.view', label: 'Consulter', description: 'Voir les finances' },
      { id: 'finance.payments', label: 'Paiements', description: 'Gerer les paiements' },
      { id: 'finance.validate', label: 'Valider', description: 'Valider les paiements' },
      { id: 'finance.reports', label: 'Rapports', description: 'Generer des rapports' },
    ]
  },
  {
    id: 'events',
    label: 'Evenements',
    icon: SettingsIcon,
    permissions: [
      { id: 'events.view', label: 'Consulter', description: 'Voir les evenements' },
      { id: 'events.create', label: 'Creer', description: 'Creer des evenements' },
      { id: 'events.edit', label: 'Modifier', description: 'Modifier les evenements' },
      { id: 'events.delete', label: 'Supprimer', description: 'Supprimer des evenements' },
    ]
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: FileJson,
    permissions: [
      { id: 'documents.view', label: 'Consulter', description: 'Voir les documents' },
      { id: 'documents.upload', label: 'Uploader', description: 'Televerser des documents' },
      { id: 'documents.templates', label: 'Templates', description: 'Gerer les templates' },
      { id: 'documents.contracts', label: 'Contrats', description: 'Envoyer des contrats' },
    ]
  },
  {
    id: 'inventory',
    label: 'Inventaire',
    icon: Database,
    permissions: [
      { id: 'inventory.view', label: 'Consulter', description: 'Voir l\'inventaire' },
      { id: 'inventory.create', label: 'Creer', description: 'Ajouter des articles' },
      { id: 'inventory.edit', label: 'Modifier', description: 'Modifier l\'inventaire' },
      { id: 'inventory.delete', label: 'Supprimer', description: 'Supprimer des articles' },
    ]
  },
  {
    id: 'settings',
    label: 'Parametres',
    icon: SettingsIcon,
    permissions: [
      { id: 'settings.view', label: 'Consulter', description: 'Voir les parametres' },
      { id: 'settings.users', label: 'Utilisateurs', description: 'Gerer les utilisateurs' },
      { id: 'settings.roles', label: 'Roles', description: 'Gerer les roles' },
      { id: 'settings.integrations', label: 'Integrations', description: 'Gerer les integrations' },
    ]
  },
];

const DEFAULT_ROLE_PERMISSIONS = {
  admin: ['all'],
  director: ['all'],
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
  { id: 'roles', label: 'Roles & Permissions', icon: Shield },
  { id: 'admission', label: 'Admission', icon: User },
  { id: 'inscriptions', label: 'Inscriptions', icon: ClipboardCheck },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'migration', label: 'Migration MongoDB', icon: Database },
  { id: 'import-export', label: 'Import / Export', icon: FileJson },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Apparence', icon: Palette },
  { id: 'general', label: 'General', icon: SettingsIcon },
];

function UserCard({ user, onDelete }) {
  const role = ROLES.find(r => r.id === user.role);
  const fullName = `${user.firstName || ''} ${user.lastName || ''}`.trim();
  const initials = fullName
    ? fullName.split(' ').map(n => n[0]).join('').toUpperCase()
    : user.email[0].toUpperCase();

  return (
    <Card bordered hover>
      <Flex justify="between" align="start">
        <Flex gap={3}>
          <Avatar firstName={user.firstName} lastName={user.lastName} initials={initials} size="md" />
          <Stack gap={0}>
            <Title>{fullName || 'Sans nom'}</Title>
            <Muted>{user.email}</Muted>
          </Stack>
        </Flex>
        <IconButton
          icon={Trash2}
          variant="danger-ghost"
          size="sm"
          onClick={() => onDelete(user._id)}
        />
      </Flex>
      <Divider className="my-3" />
      <Flex justify="between">
        <Badge className={role?.color}>{role?.label || user.role}</Badge>
        <Badge variant={user.active !== false ? 'success' : 'default'} dot>
          {user.active !== false ? 'Actif' : 'Inactif'}
        </Badge>
      </Flex>
    </Card>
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
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Nouvel utilisateur"
      subtitle="L'utilisateur se connectera via Microsoft OAuth"
      footer={
        <ActionBar>
          <Button variant="ghost" onClick={onClose}>Annuler</Button>
          <Button
            variant="primary"
            icon={Save}
            loading={saving}
            onClick={handleSubmit}
          >
            Creer l'utilisateur
          </Button>
        </ActionBar>
      }
    >
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          <ContentGrid columns={2}>
            <FormField label="Prenom" required>
              <Input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                placeholder="Prenom"
              />
            </FormField>
            <FormField label="Nom" required>
              <Input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                placeholder="Nom"
              />
            </FormField>
          </ContentGrid>

          <FormField label="Email Microsoft" required>
            <Input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              placeholder="email@epitech.eu"
            />
            <Muted>Doit correspondre a l'email Microsoft de l'utilisateur</Muted>
          </FormField>

          <FormField label="Role" required>
            <Select
              fullWidth
              required
              value={formData.role}
              onChange={(e) => setFormData({...formData, role: e.target.value})}
            >
              {ROLES.map(r => (
                <option key={r.id} value={r.id}>{r.label}</option>
              ))}
            </Select>
          </FormField>

          <Checkbox
            label="Compte actif"
            checked={formData.active}
            onChange={(e) => setFormData({...formData, active: e.target.checked})}
          />
        </Stack>
      </form>
    </Modal>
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
    if (!confirm('Etes-vous sur de vouloir supprimer cet utilisateur ?')) return;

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
    <Stack gap={6}>
      <Flex justify="between" wrap className="gap-4">
        <Flex gap={3} className="flex-1 md:flex-none">
          <SearchInput
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un utilisateur..."
            className="w-full md:w-72"
          />
          <Select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
          >
            <option value="all">Tous les roles</option>
            {ROLES.map(r => (
              <option key={r.id} value={r.id}>{r.label}</option>
            ))}
          </Select>
        </Flex>
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => setShowAddModal(true)}
        >
          Nouvel utilisateur
        </Button>
      </Flex>

      {loading ? (
        <LoadingState message="Chargement des utilisateurs..." />
      ) : (
        <>
          <Grid columns={3} gap={3}>
            {filteredUsers.map(user => (
              <UserCard
                key={user._id}
                user={user}
                onDelete={handleDeleteUser}
              />
            ))}
          </Grid>

          {filteredUsers.length === 0 && (
            <EmptyState
              icon={Users}
              title="Aucun utilisateur trouve"
              description="Ajoutez votre premier utilisateur pour commencer."
            />
          )}
        </>
      )}

      {showAddModal && (
        <AddUserModal
          onClose={() => setShowAddModal(false)}
          onAdd={handleAddUser}
        />
      )}
    </Stack>
  );
}

function RolesTab() {
  const [selectedRole, setSelectedRole] = useState(null);
  const [rolePermissions, setRolePermissions] = useState(DEFAULT_ROLE_PERMISSIONS);
  const [viewMode, setViewMode] = useState('cards');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saveMessage, setSaveMessage] = useState(null);

  useEffect(() => {
    loadPermissions();
  }, []);

  const loadPermissions = async () => {
    setLoading(true);
    try {
      const response = await apiService.get('/permissions');
      if (response.data) {
        const permsMap = {};
        response.data.forEach(rp => {
          permsMap[rp.role] = rp.permissions || [];
        });
        setRolePermissions({ ...DEFAULT_ROLE_PERMISSIONS, ...permsMap });
      }
    } catch (error) {
      console.error('Error loading permissions:', error);
      setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
    } finally {
      setLoading(false);
    }
  };

  const hasPermission = (roleId, permissionId) => {
    const perms = rolePermissions[roleId] || [];
    return perms.includes('all') || perms.includes(permissionId);
  };

  const hasModuleAccess = (roleId, moduleId) => {
    const perms = rolePermissions[roleId] || [];
    if (perms.includes('all')) return true;
    return perms.some(p => p.startsWith(`${moduleId}.`));
  };

  const countModulePermissions = (roleId, moduleId) => {
    const perms = rolePermissions[roleId] || [];
    if (perms.includes('all')) {
      const module = PERMISSION_MODULES.find(m => m.id === moduleId);
      return module ? module.permissions.length : 0;
    }
    return perms.filter(p => p.startsWith(`${moduleId}.`)).length;
  };

  const togglePermission = (roleId, permissionId) => {
    if (roleId === 'admin' || roleId === 'director') return;

    setRolePermissions(prev => {
      const current = prev[roleId] || [];
      const newPerms = current.includes(permissionId)
        ? current.filter(p => p !== permissionId)
        : [...current, permissionId];
      return { ...prev, [roleId]: newPerms };
    });
  };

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
        newPerms = current.filter(p => !p.startsWith(`${moduleId}.`));
      } else {
        const withoutModule = current.filter(p => !p.startsWith(`${moduleId}.`));
        newPerms = [...withoutModule, ...allModulePerms];
      }
      return { ...prev, [roleId]: newPerms };
    });
  };

  const savePermissions = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const rolesToSave = ['pedagogy', 'daf', 'admissions', 'staff', 'student'];
      for (const role of rolesToSave) {
        await apiService.put(`/permissions/${role}`, {
          permissions: rolePermissions[role] || []
        });
      }
      setSaveMessage({ type: 'success', text: 'Permissions sauvegardees' });
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (error) {
      console.error('Error saving permissions:', error);
      setSaveMessage({ type: 'error', text: 'Erreur lors de la sauvegarde' });
    } finally {
      setSaving(false);
    }
  };

  const resetPermissions = () => {
    setRolePermissions(DEFAULT_ROLE_PERMISSIONS);
    setSelectedRole(null);
  };

  if (loading) {
    return <LoadingState message="Chargement des permissions..." />;
  }

  return (
    <Stack gap={6}>
      {saveMessage && (
        <Alert variant={saveMessage.type === 'success' ? 'success' : 'error'}>
          {saveMessage.text}
        </Alert>
      )}

      <SectionHeader
        title="Gestion des Roles et Permissions"
        subtitle="Configurez les acces pour chaque role"
        actions={
          <Flex gap={4}>
            <Flex gap={2}>
              <Button
                variant={viewMode === 'cards' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('cards')}
              >
                Cartes
              </Button>
              <Button
                variant={viewMode === 'matrix' ? 'primary' : 'ghost'}
                size="sm"
                onClick={() => setViewMode('matrix')}
              >
                Matrice
              </Button>
            </Flex>
            <IconButton
              icon={RefreshCw}
              variant="ghost"
              onClick={resetPermissions}
            />
            <Button
              variant="primary"
              icon={Save}
              loading={saving}
              onClick={savePermissions}
            >
              Sauvegarder
            </Button>
          </Flex>
        }
      />

      {viewMode === 'cards' ? (
        <>
          <Grid columns={3} gap={3}>
            {ROLES.map(role => {
              const isSystemRole = role.id === 'admin' || role.id === 'director';
              const permCount = rolePermissions[role.id]?.includes('all')
                ? 'Toutes'
                : rolePermissions[role.id]?.length || 0;

              return (
                <Card
                  key={role.id}
                  bordered
                  hover
                  onClick={() => setSelectedRole(selectedRole === role.id ? null : role.id)}
                  className={selectedRole === role.id ? 'ring-2 ring-primary-500' : ''}
                >
                  <Stack gap={3}>
                    <Flex justify="between" align="start">
                      <Stack gap={2}>
                        <Flex gap={2}>
                          <Badge className={role.color}>{role.label}</Badge>
                          {isSystemRole && (
                            <Badge variant="warning">Systeme</Badge>
                          )}
                        </Flex>
                        <Description>{role.description}</Description>
                      </Stack>
                    </Flex>

                    <Divider />

                    <Stack gap={2}>
                      <Flex justify="between">
                        <Muted>Permissions</Muted>
                        <Badge variant="info">{permCount}</Badge>
                      </Flex>
                      <Flex wrap gap={1}>
                        {PERMISSION_MODULES.map(module => (
                          hasModuleAccess(role.id, module.id) && (
                            <Badge key={module.id} variant="default">
                              {module.label}
                            </Badge>
                          )
                        ))}
                      </Flex>
                    </Stack>
                  </Stack>
                </Card>
              );
            })}
          </Grid>

          {selectedRole && (
            <Card bordered>
              <CardHeader className={ROLES.find(r => r.id === selectedRole)?.color}>
                <Flex justify="between">
                  <Stack gap={1}>
                    <CardTitle>{ROLES.find(r => r.id === selectedRole)?.label}</CardTitle>
                    <CardDescription>{ROLES.find(r => r.id === selectedRole)?.description}</CardDescription>
                  </Stack>
                  <IconButton
                    icon={X}
                    variant="ghost"
                    onClick={() => setSelectedRole(null)}
                  />
                </Flex>
              </CardHeader>

              <CardContent className="pt-4">
                {(selectedRole === 'admin' || selectedRole === 'director') ? (
                  <EmptyState
                    icon={Lock}
                    title="Role systeme"
                    description="Ce role systeme dispose de toutes les permissions. Les permissions ne peuvent pas etre modifiees."
                  />
                ) : (
                  <Stack gap={4}>
                    {PERMISSION_MODULES.map(module => {
                      const ModuleIcon = module.icon;
                      const modulePerms = module.permissions;
                      const grantedCount = modulePerms.filter(p => hasPermission(selectedRole, p.id)).length;
                      const allGranted = grantedCount === modulePerms.length;

                      return (
                        <Card key={module.id} bordered>
                          <Flex
                            justify="between"
                            className="p-3 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                            onClick={() => toggleModulePermissions(selectedRole, module.id)}
                          >
                            <Flex gap={2}>
                              <ModuleIcon size={16} className="text-gray-500" />
                              <Stack gap={0}>
                                <Title>{module.label}</Title>
                                <Muted>{grantedCount}/{modulePerms.length} permissions</Muted>
                              </Stack>
                            </Flex>
                            <Flex
                              align="center"
                              justify="center"
                              className={`w-5 h-5 rounded ${
                                allGranted ? 'bg-primary-600 text-white' : grantedCount > 0 ? 'bg-primary-200' : 'bg-gray-200'
                              }`}
                            >
                              {allGranted && <Check size={12} />}
                            </Flex>
                          </Flex>

                          <ContentGrid columns={4} className="p-3">
                            {modulePerms.map(perm => (
                              <Checkbox
                                key={perm.id}
                                label={
                                  <Stack gap={0}>
                                    <span className="text-sm text-gray-900">{perm.label}</span>
                                    <Muted>{perm.description}</Muted>
                                  </Stack>
                                }
                                checked={hasPermission(selectedRole, perm.id)}
                                onChange={() => togglePermission(selectedRole, perm.id)}
                              />
                            ))}
                          </ContentGrid>
                        </Card>
                      );
                    })}
                  </Stack>
                )}
              </CardContent>
            </Card>
          )}
        </>
      ) : (
        <Card bordered>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Module / Permission</TableHeader>
                {ROLES.filter(r => r.id !== 'student').map(role => (
                  <TableHeader key={role.id} align="center">
                    <Badge className={role.color}>{role.label}</Badge>
                  </TableHeader>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {PERMISSION_MODULES.map((module) => (
                <React.Fragment key={module.id}>
                  <TableRow className="bg-gray-50">
                    <TableCell>
                      <Flex gap={2}>
                        <module.icon size={14} className="text-gray-500" />
                        <Title>{module.label}</Title>
                      </Flex>
                    </TableCell>
                    {ROLES.filter(r => r.id !== 'student').map(role => {
                      const isSystemRole = role.id === 'admin' || role.id === 'director';
                      const grantedCount = countModulePermissions(role.id, module.id);
                      const totalCount = module.permissions.length;
                      const allGranted = grantedCount === totalCount;

                      return (
                        <TableCell key={role.id} align="center">
                          {isSystemRole ? (
                            <Check size={14} className="text-green-600 mx-auto" />
                          ) : (
                            <Button
                              variant={allGranted ? 'primary-solid' : grantedCount > 0 ? 'secondary' : 'ghost'}
                              size="sm"
                              onClick={() => toggleModulePermissions(role.id, module.id)}
                            >
                              {allGranted ? <Check size={12} /> : grantedCount > 0 ? grantedCount : ''}
                            </Button>
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                  {module.permissions.map(perm => (
                    <TableRow key={perm.id}>
                      <TableCell muted className="pl-8">{perm.label}</TableCell>
                      {ROLES.filter(r => r.id !== 'student').map(role => {
                        const isSystemRole = role.id === 'admin' || role.id === 'director';
                        const granted = hasPermission(role.id, perm.id);

                        return (
                          <TableCell key={role.id} align="center">
                            {isSystemRole ? (
                              <Check size={14} className="text-green-600 mx-auto" />
                            ) : (
                              <Checkbox
                                checked={granted}
                                onChange={() => togglePermission(role.id, perm.id)}
                              />
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))}
                </React.Fragment>
              ))}
            </TableBody>
          </Table>

          <Flex gap={4} className="p-3 bg-gray-50 border-t border-gray-100">
            <Muted>Legende:</Muted>
            <Flex gap={1}>
              <Badge variant="success-solid"><Check size={10} /></Badge>
              <Muted>Toutes permissions</Muted>
            </Flex>
            <Flex gap={1}>
              <Badge variant="warning-solid">2</Badge>
              <Muted>Permissions partielles</Muted>
            </Flex>
            <Flex gap={1}>
              <Badge variant="default">-</Badge>
              <Muted>Aucune permission</Muted>
            </Flex>
          </Flex>
        </Card>
      )}
    </Stack>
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

  const Toggle = ({ checked, onChange }) => (
    <button
      onClick={onChange}
      className={`relative w-10 h-5 rounded-full transition-colors ${
        checked ? 'bg-primary-600' : 'bg-gray-200'
      }`}
    >
      <span
        className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0.5'
        }`}
      />
    </button>
  );

  return (
    <Stack gap={6}>
      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Mail size={14} className="text-gray-500" />
            <CardTitle>Notifications par email</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            {[
              { key: 'emailNewStudent', label: 'Nouvel etudiant inscrit' },
              { key: 'emailPaymentReceived', label: 'Paiement recu' },
              { key: 'emailPaymentLate', label: 'Paiement en retard' },
              { key: 'emailNewCandidate', label: 'Nouvelle candidature' },
            ].map(item => (
              <Flex key={item.key} justify="between">
                <span className="text-sm text-gray-700">{item.label}</span>
                <Toggle
                  checked={settings[item.key]}
                  onChange={() => toggleSetting(item.key)}
                />
              </Flex>
            ))}
          </Stack>
        </CardContent>
      </Card>

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Bell size={14} className="text-gray-500" />
            <CardTitle>Notifications push</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            {[
              { key: 'pushAttendance', label: 'Alertes d\'assiduite' },
              { key: 'pushGrades', label: 'Nouvelles notes publiees' },
              { key: 'pushEvents', label: 'Rappels d\'evenements' },
              { key: 'pushDeadlines', label: 'Echeances a venir' },
            ].map(item => (
              <Flex key={item.key} justify="between">
                <span className="text-sm text-gray-700">{item.label}</span>
                <Toggle
                  checked={settings[item.key]}
                  onChange={() => toggleSetting(item.key)}
                />
              </Flex>
            ))}
          </Stack>
        </CardContent>
      </Card>

      <ActionBar align="left">
        <Button variant="primary" icon={Save}>
          Enregistrer les preferences
        </Button>
      </ActionBar>
    </Stack>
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
    <Stack gap={6}>
      <Card bordered>
        <CardHeader>
          <CardTitle>Theme</CardTitle>
        </CardHeader>
        <CardContent>
          <Flex gap={3}>
            <Card
              bordered
              hover
              onClick={() => setTheme('light')}
              className={`flex-1 p-3 text-center ${theme === 'light' ? 'ring-2 ring-primary-500' : ''}`}
            >
              <Sun className="mx-auto mb-1.5 text-yellow-500" size={18} />
              <Title>Clair</Title>
            </Card>
            <Card
              bordered
              hover
              onClick={() => setTheme('dark')}
              className={`flex-1 p-3 text-center ${theme === 'dark' ? 'ring-2 ring-primary-500' : ''}`}
            >
              <Moon className="mx-auto mb-1.5 text-gray-600" size={18} />
              <Title>Sombre</Title>
            </Card>
          </Flex>
        </CardContent>
      </Card>

      <Card bordered>
        <CardHeader>
          <CardTitle>Couleur principale</CardTitle>
        </CardHeader>
        <CardContent>
          <Flex gap={2}>
            {colors.map(c => (
              <button
                key={c.id}
                onClick={() => setPrimaryColor(c.id)}
                className={`w-8 h-8 rounded-full ${c.color} transition-transform ${
                  primaryColor === c.id ? 'ring-2 ring-offset-2 ring-primary-500 scale-110' : 'hover:scale-105'
                }`}
              />
            ))}
          </Flex>
        </CardContent>
      </Card>

      <ActionBar align="left">
        <Button variant="primary" icon={Save}>
          Appliquer les changements
        </Button>
      </ActionBar>
    </Stack>
  );
}

function ImportExportTab() {
  const fileInputRef = useRef(null);
  const dataImportRef = useRef(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [importError, setImportError] = useState(null);
  const [selectedCursusForExport, setSelectedCursusForExport] = useState('');
  const [dataImportSuccess, setDataImportSuccess] = useState(false);
  const [cursusList, setCursusList] = useState([]);

  useEffect(() => {
    const loadCursus = async () => {
      const cursus = await fetchAllCursus();
      setCursusList(cursus);
    };
    loadCursus();
  }, [importResult]);

  const handleDataImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await importAllData(file);
      setDataImportSuccess(true);
      setTimeout(() => {
        alert('Donnees importees avec succes ! La page va se recharger.');
        window.location.reload();
      }, 500);
    } catch (error) {
      alert(`Erreur d'import: ${error.message}`);
    }
  };

  const handleFileSelect = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setImportResult(null);
    setImportError(null);

    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const validatedData = validateCurriculumData(data);
      const result = await importCurriculumToAPI(validatedData);
      setImportResult(result);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('ERROR in handleFileSelect:', error);
      setImportError(error.message);
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async () => {
    if (!selectedCursusForExport) {
      console.warn('Veuillez selectionner un cursus a exporter');
      return;
    }

    try {
      const data = await exportCurriculumFromAPI(selectedCursusForExport);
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
    <Stack gap={6}>
      <SectionHeader
        title="Import / Export de Cursus"
        subtitle="Importez des cursus complets au format JSON ou exportez vos cursus existants"
      />

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Database size={14} className="text-violet-600" />
            <Stack gap={0}>
              <CardTitle>Sauvegarde Complete</CardTitle>
              <CardDescription>Exportez ou importez toutes les donnees de l'application</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={4}>
            <Alert variant="warning" title="Synchronisation entre navigateurs">
              Les donnees sont stockees localement dans votre navigateur.
            </Alert>

            <Flex gap={4} wrap>
              <Button variant="primary" icon={Download} onClick={exportAllData}>
                Exporter toutes les donnees
              </Button>

              <label>
                <Button variant="secondary" icon={Upload} as="span">
                  Importer les donnees
                </Button>
                <input
                  type="file"
                  ref={dataImportRef}
                  accept=".json"
                  onChange={handleDataImport}
                  className="hidden"
                />
              </label>

              <Button variant="danger" icon={Trash2} onClick={clearAllData}>
                Effacer toutes les donnees
              </Button>
            </Flex>

            {dataImportSuccess && (
              <Alert variant="success">
                Import reussi ! La page va se recharger...
              </Alert>
            )}
          </Stack>
        </CardContent>
      </Card>

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Upload size={14} className="text-green-600" />
            <Stack gap={0}>
              <CardTitle>Importer un cursus</CardTitle>
              <CardDescription>Importez un cursus complet avec ses modules et phases depuis un fichier JSON</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={4}>
            <Alert variant="info" title="Comment ca fonctionne ?">
              <ol className="list-decimal list-inside space-y-1 mt-2">
                <li>Telechargez le schema JSON exemple ci-dessous</li>
                <li>Creez votre fichier JSON en suivant le format documente</li>
                <li>Importez le fichier ici</li>
                <li>Assignez les pedagogues via la page Modules</li>
                <li>Creez une promotion et associez-la au cursus</li>
                <li>Lancez la planification automatique</li>
              </ol>
              <Button
                variant="primary"
                icon={Download}
                size="sm"
                onClick={handleDownloadSchema}
                className="mt-3"
              >
                Telecharger le schema JSON exemple
              </Button>
            </Alert>

            <FormField label="Fichier JSON">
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
                  <Flex gap={2}>
                    <LoadingSpinner size="sm" />
                    <Muted>Import en cours...</Muted>
                  </Flex>
                ) : (
                  <Flex gap={2}>
                    <FileJson size={14} className="text-gray-400" />
                    <Muted>Cliquez pour selectionner un fichier JSON</Muted>
                  </Flex>
                )}
              </label>
            </FormField>

            {importResult && (
              <Alert variant="success" title="Import reussi !">
                <Stack gap={2} className="mt-2">
                  <LabelValue label="Cursus" value={`${importResult.cursus.name} (${importResult.cursus.code})`} />
                  <LabelValue label="Modules importes" value={importResult.modulesCount} />
                  <Card bordered className="max-h-32 overflow-y-auto">
                    <Muted>Details des modules:</Muted>
                    <ul className="text-xs text-gray-500 space-y-0.5 mt-1">
                      {importResult.summary.modulesImported.map((m, idx) => (
                        <li key={idx}>- {m.code} - {m.name} ({m.phasesCount} phase{m.phasesCount > 1 ? 's' : ''})</li>
                      ))}
                    </ul>
                  </Card>
                  <Description>
                    Prochaine etape: Allez dans <strong>Modules</strong> pour assigner les pedagogues
                  </Description>
                </Stack>
              </Alert>
            )}

            {importError && (
              <Alert variant="error" title="Erreur d'import">
                <pre className="text-xs text-red-600 mt-2 overflow-x-auto whitespace-pre-wrap">
                  {importError}
                </pre>
              </Alert>
            )}
          </Stack>
        </CardContent>
      </Card>

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Download size={14} className="text-blue-600" />
            <Stack gap={0}>
              <CardTitle>Exporter un cursus</CardTitle>
              <CardDescription>Exportez un cursus existant au format JSON pour sauvegarde ou partage</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            <FormField label="Selectionner un cursus a exporter">
              <Select
                fullWidth
                value={selectedCursusForExport}
                onChange={(e) => setSelectedCursusForExport(e.target.value)}
              >
                <option value="">-- Choisir un cursus --</option>
                {cursusList.map(c => (
                  <option key={c._id} value={c._id}>
                    {c.name} ({c.level || 'N/A'})
                  </option>
                ))}
              </Select>
            </FormField>

            <Button
              variant="primary"
              icon={Download}
              onClick={handleExport}
              disabled={!selectedCursusForExport}
            >
              Exporter au format JSON
            </Button>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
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
        const templates = data.templates || data;
        const emailTemplates = Array.isArray(templates) ? templates.filter(t => t.type === 'email') : [];
        setEmailTemplates(emailTemplates);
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
      alert('Veuillez selectionner un programme et un quiz');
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
    { id: 'lead', label: 'Lead', description: 'Email de premiere prise de contact' },
    { id: 'preregistered', label: 'Pre-inscrit', description: 'Confirmation de pre-inscription' },
    { id: 'interview', label: 'Entretien', description: 'Confirmation de creneau d\'entretien' },
    { id: 'admitted', label: 'Admis', description: 'Annonce d\'admission' },
    { id: 'enrolled', label: 'Inscrit', description: 'Confirmation d\'inscription finale' },
    { id: 'rejected', label: 'Refuse', description: 'Annonce de refus' },
  ];

  const publishedQuizzes = quizzes.filter(q => q.status === 'published');

  return (
    <Stack gap={6}>
      {saveSuccess && (
        <Alert variant="success">Configuration enregistree avec succes !</Alert>
      )}

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Globe size={14} className="text-blue-600" />
            <Stack gap={0}>
              <CardTitle>Quiz d'anglais</CardTitle>
              <CardDescription>Quiz obligatoire pour tous les candidats</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            <FormField label="Selectionner le quiz d'anglais">
              <Select
                fullWidth
                value={englishQuizId}
                onChange={(e) => setEnglishQuizId(e.target.value)}
              >
                <option value="">-- Aucun quiz selectionne --</option>
                {publishedQuizzes.map(q => (
                  <option key={q._id} value={q._id}>
                    {q.name} ({q.type}) - {q.questionCount || 0} questions
                  </option>
                ))}
              </Select>
            </FormField>

            <Button
              variant="primary"
              icon={Save}
              loading={saving}
              disabled={!englishQuizId}
              onClick={handleSaveEnglishQuiz}
            >
              Enregistrer le quiz d'anglais
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Mail size={14} className="text-emerald-600" />
            <Stack gap={0}>
              <CardTitle>Email de confirmation</CardTitle>
              <CardDescription>Email envoye apres soumission du dossier</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={3}>
            <FormField label="Selectionner le template email">
              <Select
                fullWidth
                value={submissionEmailTemplateId}
                onChange={(e) => setSubmissionEmailTemplateId(e.target.value)}
              >
                <option value="">-- Aucun template selectionne --</option>
                {emailTemplates.map(t => (
                  <option key={t._id} value={t._id}>
                    {t.name} {t.subject ? `- ${t.subject}` : ''}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField label="Email d'expediteur (From)">
              <Flex gap={2}>
                <Input
                  type="text"
                  value={resendFromEmail?.split('@')[0] || ''}
                  onChange={(e) => {
                    const localPart = e.target.value;
                    const domain = resendFromEmail?.split('@')[1] || resendDomains[0]?.name || '';
                    setResendFromEmail(localPart + '@' + domain);
                  }}
                  placeholder="admission"
                  className="flex-1"
                />
                <Select
                  value={resendFromEmail?.split('@')[1] || ''}
                  onChange={(e) => {
                    const localPart = resendFromEmail?.split('@')[0] || 'admission';
                    setResendFromEmail(localPart + '@' + e.target.value);
                  }}
                  className="w-1/2"
                >
                  <option value="">-- Selectionner un domaine --</option>
                  {resendDomains.map(domain => (
                    <option key={domain.id} value={domain.name}>
                      {domain.name}
                    </option>
                  ))}
                </Select>
              </Flex>
              <Muted>Email d'expediteur pour les emails d'admission</Muted>
            </FormField>

            <Button
              variant="primary"
              icon={Save}
              loading={saving}
              disabled={!submissionEmailTemplateId}
              onClick={handleSaveEmailTemplate}
            >
              Enregistrer la configuration email
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Card bordered>
        <CardHeader>
          <Flex justify="between">
            <Flex gap={2}>
              <SettingsIcon size={14} className="text-violet-600" />
              <Stack gap={0}>
                <CardTitle>Quiz techniques</CardTitle>
                <CardDescription>Configuration des quiz par programme</CardDescription>
              </Stack>
            </Flex>
            <Button variant="primary" icon={Plus} size="sm" onClick={handleAddTechnicalQuiz}>
              Ajouter
            </Button>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={2}>
            {technicalQuizzes.map((tq, index) => (
              <Card key={index} bordered>
                <Flex gap={3}>
                  <ContentGrid columns={2} className="flex-1">
                    <FormField label="Programme">
                      <Select
                        fullWidth
                        value={tq.program}
                        onChange={(e) => handleUpdateTechnicalQuiz(index, 'program', e.target.value)}
                      >
                        <option value="">-- Selectionner --</option>
                        {cursus.map(c => (
                          <option key={c._id} value={c.name}>{c.name}</option>
                        ))}
                      </Select>
                    </FormField>
                    <FormField label="Quiz">
                      <Select
                        fullWidth
                        value={tq.quizId._id || tq.quizId || ''}
                        onChange={(e) => handleUpdateTechnicalQuiz(index, 'quizId', e.target.value)}
                      >
                        <option value="">-- Selectionner --</option>
                        {publishedQuizzes.map(q => (
                          <option key={q._id} value={q._id}>
                            {q.name} ({q.type})
                          </option>
                        ))}
                      </Select>
                    </FormField>
                  </ContentGrid>
                  <Flex gap={2}>
                    <IconButton
                      icon={Save}
                      variant="primary"
                      onClick={() => handleSaveTechnicalQuiz(index)}
                      disabled={saving}
                    />
                    <IconButton
                      icon={Trash2}
                      variant="danger-ghost"
                      onClick={() => handleRemoveTechnicalQuiz(index)}
                    />
                  </Flex>
                </Flex>
              </Card>
            ))}

            {technicalQuizzes.length === 0 && (
              <EmptyState
                title="Aucun quiz technique configure"
                description="Cliquez sur 'Ajouter' pour commencer"
              />
            )}
          </Stack>
        </CardContent>
      </Card>

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Mail size={14} className="text-purple-600" />
            <Stack gap={0}>
              <CardTitle>Templates email par etape</CardTitle>
              <CardDescription>Associez un template email a chaque colonne du pipeline</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Stack gap={2}>
            {PIPELINE_STAGES.map(stage => (
              <Flex key={stage.id} justify="between" className="py-2 border-b border-gray-100 last:border-0">
                <Stack gap={0}>
                  <Title>{stage.label}</Title>
                  <Muted>{stage.description}</Muted>
                </Stack>
                <Select
                  value={pipelineEmailTemplates[stage.id] || ''}
                  onChange={(e) => setPipelineEmailTemplates({...pipelineEmailTemplates, [stage.id]: e.target.value})}
                  className="min-w-[250px]"
                >
                  <option value="">-- Aucun template --</option>
                  {emailTemplates.map(t => (
                    <option key={t._id} value={t._id}>
                      {t.name}
                    </option>
                  ))}
                </Select>
              </Flex>
            ))}
          </Stack>

          <ActionBar align="left" className="mt-4">
            <Button
              variant="primary"
              icon={Save}
              loading={saving}
              onClick={handleSavePipelineTemplates}
            >
              Enregistrer tous les templates
            </Button>
          </ActionBar>
        </CardContent>
      </Card>
    </Stack>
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
    <Stack gap={6}>
      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Building size={14} className="text-gray-500" />
            <CardTitle>Informations de l'etablissement</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <ContentGrid columns={2}>
            <FormField label="Nom de l'ecole">
              <Input
                type="text"
                value={settings.schoolName}
                onChange={(e) => setSettings({...settings, schoolName: e.target.value})}
              />
            </FormField>
            <FormField label="Email de contact">
              <Input
                type="email"
                value={settings.email}
                onChange={(e) => setSettings({...settings, email: e.target.value})}
              />
            </FormField>
            <FormField label="Telephone">
              <Input
                type="tel"
                value={settings.phone}
                onChange={(e) => setSettings({...settings, phone: e.target.value})}
              />
            </FormField>
            <FormField label="Adresse">
              <Input
                type="text"
                value={settings.address}
                onChange={(e) => setSettings({...settings, address: e.target.value})}
              />
            </FormField>
          </ContentGrid>
        </CardContent>
      </Card>

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Globe size={14} className="text-gray-500" />
            <CardTitle>Localisation</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <ContentGrid columns={3}>
            <FormField label="Devise">
              <Select
                fullWidth
                value={settings.currency}
                onChange={(e) => setSettings({...settings, currency: e.target.value})}
              >
                <option value="FCFA">FCFA (XOF)</option>
                <option value="EUR">Euro (EUR)</option>
                <option value="USD">Dollar US (USD)</option>
              </Select>
            </FormField>
            <FormField label="Langue">
              <Select
                fullWidth
                value={settings.language}
                onChange={(e) => setSettings({...settings, language: e.target.value})}
              >
                <option value="fr">Francais</option>
                <option value="en">English</option>
              </Select>
            </FormField>
            <FormField label="Fuseau horaire">
              <Select
                fullWidth
                value={settings.timezone}
                onChange={(e) => setSettings({...settings, timezone: e.target.value})}
              >
                <option value="Africa/Abidjan">Africa/Abidjan (GMT+0)</option>
                <option value="Europe/Paris">Europe/Paris (GMT+1)</option>
              </Select>
            </FormField>
          </ContentGrid>
        </CardContent>
      </Card>

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <Database size={14} className="text-gray-500" />
            <CardTitle>Donnees</CardTitle>
          </Flex>
        </CardHeader>
        <CardContent>
          <Flex gap={4} wrap>
            <Button variant="secondary" icon={RefreshCw}>
              Exporter les donnees
            </Button>
            <Button variant="secondary" icon={Database}>
              Sauvegarder
            </Button>
          </Flex>
        </CardContent>
      </Card>

      <ActionBar align="left">
        <Button variant="primary" icon={Save}>
          Enregistrer les parametres
        </Button>
      </ActionBar>
    </Stack>
  );
}

const ENROLLMENT_STEP_ORDER = [
  'personal_info', 'documents', 'legal_guardian', 'financial_guardian',
  'first_payment', 'contract', 'final_validation',
];

const STEP_LABELS = {
  personal_info: 'Informations personnelles',
  documents: 'Documents obligatoires',
  legal_guardian: 'Responsable legal',
  financial_guardian: 'Responsable financier',
  first_payment: 'Premier versement',
  contract: 'Signature du contrat',
  final_validation: 'Validation finale',
};

const STEP_DESCRIPTIONS = {
  personal_info: 'Completer les informations personnelles du candidat',
  documents: 'Collecter les documents administratifs',
  legal_guardian: 'Informations du responsable legal (pedagogique)',
  financial_guardian: 'Informations du responsable financier',
  first_payment: 'Paiement de la premiere tranche',
  contract: 'Signature du contrat de scolarite via DocuSeal',
  final_validation: 'Validation administrative et creation du dossier etudiant',
};

const REQUIRED_OPTIONS = [
  { value: true, label: 'Obligatoire' },
  { value: false, label: 'Desactive' },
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
        setJsonError('Le JSON doit contenir les cles "version" et "steps"');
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
    const cursusItem = cursusList.find(c => c._id === selectedCursusId);
    a.href = url;
    a.download = `enrollment-config-${cursusItem?.name?.toLowerCase().replace(/\s+/g, '-') || 'config'}.json`;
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

  return (
    <Stack gap={6}>
      {saveSuccess && (
        <Alert variant="success">Configuration d'inscription enregistree !</Alert>
      )}

      <Card bordered>
        <CardHeader>
          <Flex gap={2}>
            <ClipboardCheck size={14} className="text-emerald-600" />
            <Stack gap={0}>
              <CardTitle>Pipeline d'inscription par cursus</CardTitle>
              <CardDescription>Configurer les etapes d'inscription pour chaque cursus</CardDescription>
            </Stack>
          </Flex>
        </CardHeader>
        <CardContent>
          <Flex gap={3}>
            <Select
              fullWidth
              value={selectedCursusId}
              onChange={(e) => setSelectedCursusId(e.target.value)}
              className="flex-1"
            >
              {cursusList.map(c => (
                <option key={c._id} value={c._id}>{c.name} ({c.level})</option>
              ))}
            </Select>
            {isCustom && <Badge variant="warning">Personnalise</Badge>}
            {!isCustom && config && <Badge variant="default">Par defaut</Badge>}
          </Flex>
        </CardContent>
      </Card>

      {loading && <LoadingState />}

      {config && !loading && (
        <>
          <Card bordered>
            <CardHeader>
              <CardTitle>Etapes du pipeline</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={2}>
                {ENROLLMENT_STEP_ORDER.map((stepKey, idx) => {
                  const stepConfig = config.steps?.[stepKey] || {};
                  const isExpanded = expandedSteps.includes(stepKey);
                  const reqValue = stepConfig.required;
                  const reqLabel = reqValue === 'if_minor' ? 'Si mineur' : reqValue === false ? 'Desactive' : 'Obligatoire';
                  const reqVariant = reqValue === false ? 'default' : reqValue === 'if_minor' ? 'warning' : 'success';

                  return (
                    <Card key={stepKey} bordered>
                      <Flex
                        justify="between"
                        className="p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                        onClick={() => toggleStep(stepKey)}
                      >
                        <Flex gap={2}>
                          <Badge variant="default">{idx + 1}</Badge>
                          <Title>{STEP_LABELS[stepKey]}</Title>
                        </Flex>
                        <Flex gap={2}>
                          <Badge variant={reqVariant}>{reqLabel}</Badge>
                          {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        </Flex>
                      </Flex>

                      {isExpanded && (
                        <CardContent className="border-t border-gray-100">
                          <Stack gap={3}>
                            <Description>{STEP_DESCRIPTIONS[stepKey]}</Description>

                            <FormField label="Condition">
                              <Flex gap={2}>
                                {REQUIRED_OPTIONS.filter(opt => {
                                  if (stepKey === 'final_validation' || stepKey === 'personal_info') return opt.value === true;
                                  if (stepKey !== 'legal_guardian') return opt.value !== 'if_minor';
                                  return true;
                                }).map(opt => (
                                  <Button
                                    key={String(opt.value)}
                                    variant={String(reqValue) === String(opt.value) ? 'primary-solid' : 'secondary'}
                                    size="sm"
                                    onClick={() => updateStepRequired(stepKey, opt.value)}
                                  >
                                    {opt.label}
                                  </Button>
                                ))}
                              </Flex>
                            </FormField>

                            {reqValue === false && (
                              <FormField label="Raison du skip">
                                <Input
                                  type="text"
                                  value={stepConfig.skipReason || ''}
                                  onChange={(e) => updateStepField(stepKey, 'skipReason', e.target.value)}
                                  placeholder="Ex: Programme boursier - pas de frais"
                                />
                              </FormField>
                            )}

                            {stepKey === 'documents' && (
                              <FormField label="Documents requis">
                                <Flex wrap gap={1}>
                                  {['id_card', 'birth_certificate', 'photo', 'diploma', 'transcript', 'medical_certificate', 'motivation_letter', 'cv'].map(doc => {
                                    const isRequired = stepConfig.requiredDocs?.includes(doc);
                                    const isOptional = stepConfig.optionalDocs?.includes(doc);
                                    return (
                                      <Button
                                        key={doc}
                                        variant={isRequired ? 'primary' : isOptional ? 'secondary' : 'ghost'}
                                        size="sm"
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
                                      >
                                        {doc.replace(/_/g, ' ')}
                                        {isRequired && ' +'}
                                        {isOptional && ' ~'}
                                      </Button>
                                    );
                                  })}
                                </Flex>
                                <Muted>Cliquer pour alterner : requis (+) - optionnel (~) - desactive</Muted>
                              </FormField>
                            )}

                            {stepKey === 'first_payment' && reqValue !== false && (
                              <ContentGrid columns={2}>
                                <FormField label="Montant (FCFA)">
                                  <Input
                                    type="number"
                                    value={stepConfig.amount || ''}
                                    onChange={(e) => updateStepField(stepKey, 'amount', parseInt(e.target.value) || 0)}
                                  />
                                </FormField>
                                <FormField label="Delai (jours)">
                                  <Input
                                    type="number"
                                    value={stepConfig.deadline_days || ''}
                                    onChange={(e) => updateStepField(stepKey, 'deadline_days', parseInt(e.target.value) || 0)}
                                  />
                                </FormField>
                              </ContentGrid>
                            )}

                            {stepKey === 'contract' && reqValue !== false && (
                              <FormField label="Signataires">
                                <Flex wrap gap={1}>
                                  {['student', 'legal_guardian', 'financial_guardian', 'director'].map(signer => {
                                    const isActive = stepConfig.signers?.includes(signer);
                                    return (
                                      <Button
                                        key={signer}
                                        variant={isActive ? 'primary' : 'ghost'}
                                        size="sm"
                                        onClick={() => {
                                          const signers = [...(stepConfig.signers || [])];
                                          if (isActive) {
                                            updateStepField(stepKey, 'signers', signers.filter(s => s !== signer));
                                          } else {
                                            updateStepField(stepKey, 'signers', [...signers, signer]);
                                          }
                                        }}
                                      >
                                        {signer.replace(/_/g, ' ')}
                                      </Button>
                                    );
                                  })}
                                </Flex>
                              </FormField>
                            )}
                          </Stack>
                        </CardContent>
                      )}
                    </Card>
                  );
                })}
              </Stack>
            </CardContent>
          </Card>

          <Card bordered>
            <CardHeader>
              <CardTitle>Paiement et Scolarite</CardTitle>
            </CardHeader>
            <CardContent>
              {config.payment ? (
                <Stack gap={3}>
                  <ContentGrid columns={2}>
                    <FormField label="Frais de scolarite total (FCFA)">
                      <Input
                        type="number"
                        value={config.payment.tuitionTotal || ''}
                        onChange={(e) => updatePaymentField('tuitionTotal', parseInt(e.target.value) || 0)}
                      />
                    </FormField>
                    <FormField label="Nombre de tranches">
                      <Input
                        type="number"
                        value={config.payment.schedule?.length || 0}
                        readOnly
                        className="bg-gray-50"
                      />
                    </FormField>
                  </ContentGrid>
                  {config.payment.schedule && (
                    <FormField label="Echeancier">
                      <Stack gap={1}>
                        {config.payment.schedule.map((installment, idx) => (
                          <Flex key={idx} gap={2}>
                            <Badge variant="default">{idx + 1}</Badge>
                            <span className="flex-1 text-sm text-gray-700">{installment.label}</span>
                            <Muted>{installment.percentage}%</Muted>
                            <Muted>J+{installment.deadline_offset_days}</Muted>
                          </Flex>
                        ))}
                      </Stack>
                    </FormField>
                  )}
                </Stack>
              ) : (
                <EmptyState
                  title="Pas de paiement configure"
                  description="Ce cursus est finance par un partenaire"
                  action={() => setConfig(prev => ({
                    ...prev,
                    payment: {
                      tuitionTotal: 0,
                      currency: 'FCFA',
                      schedule: [
                        { label: 'Inscription', percentage: 100, deadline_offset_days: 0 },
                      ],
                    },
                  }))}
                  actionLabel="+ Ajouter une config de paiement"
                />
              )}
            </CardContent>
          </Card>

          <Card bordered>
            <CardHeader>
              <CardTitle>Authentification etudiants</CardTitle>
            </CardHeader>
            <CardContent>
              <Stack gap={3}>
                <FormField label="Provider principal">
                  <Flex gap={2}>
                    {['microsoft', 'google'].map(provider => (
                      <Button
                        key={provider}
                        variant={config.auth?.primaryProvider === provider ? 'primary-solid' : 'secondary'}
                        size="sm"
                        onClick={() => updateAuthField('primaryProvider', provider)}
                      >
                        {provider === 'microsoft' ? 'Microsoft' : 'Google'}
                      </Button>
                    ))}
                  </Flex>
                </FormField>
                <Flex gap={2}>
                  <button
                    onClick={() => updateAuthField('disableGoogleOnMicrosoftLink', !config.auth?.disableGoogleOnMicrosoftLink)}
                    className="text-gray-400"
                  >
                    {config.auth?.disableGoogleOnMicrosoftLink ?
                      <ToggleRight size={20} className="text-primary-600" /> :
                      <ToggleLeft size={20} />
                    }
                  </button>
                  <Stack gap={0}>
                    <Title>Desactiver Gmail apres liaison Microsoft</Title>
                    <Muted>Quand un compte Microsoft est lie, l'acces Gmail est coupe</Muted>
                  </Stack>
                </Flex>
              </Stack>
            </CardContent>
          </Card>

          <Card bordered>
            <CardHeader>
              <Flex justify="between">
                <CardTitle>Import / Export JSON</CardTitle>
                <Flex gap={3}>
                  <Button variant="ghost" icon={Download} size="sm" onClick={exportJson}>
                    Exporter
                  </Button>
                  <Button variant="ghost" icon={Upload} size="sm" onClick={() => setShowJson(!showJson)}>
                    {showJson ? 'Masquer' : 'Importer'}
                  </Button>
                  <Button
                    variant="ghost"
                    icon={Copy}
                    size="sm"
                    onClick={() => navigator.clipboard.writeText(JSON.stringify(config, null, 2))}
                  >
                    Copier
                  </Button>
                </Flex>
              </Flex>
            </CardHeader>

            {showJson && (
              <CardContent>
                <Stack gap={2}>
                  <Textarea
                    value={jsonInput}
                    onChange={(e) => {
                      setJsonInput(e.target.value);
                      setJsonError('');
                    }}
                    rows={10}
                    className="font-mono text-xs"
                  />
                  {jsonError && (
                    <Alert variant="error" icon={AlertCircle}>
                      {jsonError}
                    </Alert>
                  )}
                  <Button variant="primary" size="sm" onClick={importJson}>
                    Appliquer le JSON
                  </Button>
                </Stack>
              </CardContent>
            )}
          </Card>

          <ActionBar align="right">
            <Button variant="ghost" icon={RefreshCw} onClick={() => loadConfig(selectedCursusId)}>
              Reinitialiser
            </Button>
            <Button variant="primary" icon={Save} loading={saving} onClick={saveConfig}>
              Enregistrer la configuration
            </Button>
          </ActionBar>
        </>
      )}
    </Stack>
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
    <Page>
      <PageHeader title="Parametres" subtitle="Configuration du systeme" />

      <Tabs value={activeTab} onChange={setActiveTab}>
        {TABS.map(tab => (
          <Tab key={tab.id} value={tab.id} icon={tab.icon}>
            {tab.label}
          </Tab>
        ))}
      </Tabs>

      <TabPanel value={activeTab} activeValue={activeTab}>
        {renderTabContent()}
      </TabPanel>
    </Page>
  );
}
