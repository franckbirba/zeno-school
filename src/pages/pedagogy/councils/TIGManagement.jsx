import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Search,
  Clock,
  CheckCircle,
  AlertCircle,
  Timer,
  Play,
  Eye,
  RefreshCw,
  User,
  X,
  Plus,
  Settings,
  Save,
  Trash2,
  Check
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import apiService from '../../../services/apiService';
import {
  LoadingSpinner,
  StatCard,
  StatsGrid,
  PageHeader,
  Tabs,
  Tab,
  FilterBar,
  FilterSelect,
  EmptyState,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
  Label,
  Stack,
  Flex,
  Inline,
  Grid,
  Card,
  Modal
} from '../../../components/ui';

const TABS = [
  { id: 'tracking', label: 'Suivi des TIG', icon: ClipboardCheck },
  { id: 'config', label: 'Configuration Types', icon: Settings },
];

const TIG_STATUS = {
  assigned: { label: 'Assigne', color: 'bg-blue-500/10 text-blue-600', dotColor: 'bg-blue-500' },
  in_progress: { label: 'En cours', color: 'bg-amber-500/10 text-amber-600', dotColor: 'bg-amber-500' },
  completed: { label: 'Termine', color: 'bg-green-500/10 text-green-600', dotColor: 'bg-green-500' },
  cancelled: { label: 'Annule', color: 'bg-gray-500/10 text-gray-600', dotColor: 'bg-gray-500' },
};

function CreateTIGModal({ isOpen, onClose, onCreate, students, tigTypes }) {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    studentId: '',
    reason: '',
    hoursRequired: 2,
    tigType: '',
    deadline: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

  const filteredStudents = students.filter(s =>
    !studentSearch ||
    `${s.firstName} ${s.lastName}`.toLowerCase().includes(studentSearch.toLowerCase()) ||
    s.matricule?.toLowerCase().includes(studentSearch.toLowerCase())
  );

  const selectedStudent = students.find(s => s._id === formData.studentId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.studentId) return;

    setSubmitting(true);
    await onCreate({
      studentId: formData.studentId,
      tigData: {
        reason: formData.reason,
        hoursRequired: parseInt(formData.hoursRequired),
        tigType: formData.tigType,
        deadline: formData.deadline || undefined,
        notes: formData.notes,
        assignedBy: user?.name || user?.email,
        assignedById: user?.id,
      }
    });

    setFormData({
      studentId: '',
      reason: '',
      hoursRequired: 2,
      tigType: '',
      deadline: '',
      notes: '',
    });
    setStudentSearch('');
    setSubmitting(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assigner un TIG" size="lg">
      <form onSubmit={handleSubmit}>
        <Stack gap={4}>
          {/* Student Selection */}
          <div>
            <Label className="block mb-2">Etudiant *</Label>
            {selectedStudent ? (
              <Flex justify="between" className="py-4 border-b border-gray-100">
                <Inline gap={3}>
                  <User size={14} strokeWidth={1.5} className="text-primary-500" />
                  <Stack gap={0}>
                    <Text variant="value">{selectedStudent.firstName} {selectedStudent.lastName}</Text>
                    <Small muted>{selectedStudent.matricule} - {selectedStudent.promotionName}</Small>
                  </Stack>
                </Inline>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, studentId: '' })}
                  className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              </Flex>
            ) : (
              <Stack gap={2}>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="input w-full pl-10"
                    placeholder="Rechercher un etudiant..."
                  />
                </div>
                <div className="max-h-48 overflow-y-auto border border-gray-100 rounded-lg">
                  {filteredStudents.length === 0 ? (
                    <Text variant="body" muted as="p" className="text-center py-4">Aucun etudiant trouve</Text>
                  ) : (
                    filteredStudents.slice(0, 10).map(student => (
                      <button
                        key={student._id}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, studentId: student._id });
                          setStudentSearch('');
                        }}
                        className="w-full py-4 px-3 border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors text-left"
                      >
                        <Inline gap={3}>
                          <User size={14} strokeWidth={1.5} className="text-gray-600" />
                          <Stack gap={0}>
                            <Text variant="value">{student.firstName} {student.lastName}</Text>
                            <Small muted>{student.matricule}</Small>
                          </Stack>
                        </Inline>
                      </button>
                    ))
                  )}
                </div>
              </Stack>
            )}
          </div>

          <div>
            <Label className="block mb-2">Motif *</Label>
            <input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="input w-full"
              placeholder="Ex: Retards repetes, comportement inapproprie..."
              required
            />
          </div>

          <Grid columns={2} gap={4}>
            <div>
              <Label className="block mb-2">Type de TIG</Label>
              <select
                value={formData.tigType}
                onChange={(e) => setFormData({ ...formData, tigType: e.target.value })}
                className="input w-full"
              >
                <option value="">Selectionner un type</option>
                {tigTypes?.map(type => (
                  <option key={type.id} value={type.id}>{type.label}</option>
                ))}
              </select>
            </div>
            <div>
              <Label className="block mb-2">Heures requises *</Label>
              <input
                type="number"
                min="1"
                max="100"
                value={formData.hoursRequired}
                onChange={(e) => setFormData({ ...formData, hoursRequired: e.target.value })}
                className="input w-full"
                required
              />
            </div>
          </Grid>

          <div>
            <Label className="block mb-2">Date limite</Label>
            <input
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="input w-full"
            />
          </div>

          <div>
            <Label className="block mb-2">Notes</Label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input w-full"
              rows="3"
              placeholder="Instructions ou details supplementaires..."
            />
          </div>

          <Flex gap={3} justify="end" className="pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting || !formData.studentId || !formData.reason}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2 transition-colors disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoadingSpinner size="sm" />
                  <Text variant="body">Creation...</Text>
                </>
              ) : (
                <>
                  <Plus size={14} strokeWidth={1.5} />
                  <Text variant="body">Assigner le TIG</Text>
                </>
              )}
            </button>
          </Flex>
        </Stack>
      </form>
    </Modal>
  );
}

function TIGDetailModal({ isOpen, onClose, tig, tigTypes, onUpdate }) {
  const { user } = useAuthStore();
  const [activityForm, setActivityForm] = useState({
    date: new Date().toISOString().split('T')[0],
    hoursWorked: 1,
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !tig) return null;

  const status = TIG_STATUS[tig.status] || TIG_STATUS.assigned;
  const progress = tig.hoursRequired ? Math.round((tig.hoursCompleted / tig.hoursRequired) * 100) : 0;
  const tigType = tigTypes?.find(t => t.id === tig.tigType);
  const remainingHours = (tig.hoursRequired || 0) - (tig.hoursCompleted || 0);

  const handleAddActivity = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await apiService.addTIGActivity(tig.studentId, tig._id, {
        ...activityForm,
        hoursWorked: parseFloat(activityForm.hoursWorked),
        supervisor: user?.name || user?.email,
        supervisorId: user?.id,
      });

      setActivityForm({
        date: new Date().toISOString().split('T')[0],
        hoursWorked: 1,
        description: '',
      });
      onUpdate();
    } catch (error) {
      console.error('Error adding activity:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleComplete = async () => {
    try {
      await apiService.completeTIG(tig.studentId, tig._id);
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error completing TIG:', error);
    }
  };

  const handleStart = async () => {
    try {
      await apiService.updateTIG(tig.studentId, tig._id, { status: 'in_progress' });
      onUpdate();
    } catch (error) {
      console.error('Error starting TIG:', error);
    }
  };

  const footer = (
    <Flex gap={3}>
      {tig.status === 'assigned' && (
        <button
          onClick={handleStart}
          className="flex-1 text-sm text-primary-600 hover:text-primary-700 flex items-center justify-center gap-2 transition-colors"
        >
          <Play size={14} strokeWidth={1.5} />
          <Text variant="body">Demarrer le TIG</Text>
        </button>
      )}
      {tig.status === 'in_progress' && progress >= 100 && (
        <button
          onClick={handleComplete}
          className="flex-1 text-sm text-green-600 hover:text-green-700 flex items-center justify-center gap-2 transition-colors"
        >
          <CheckCircle size={14} strokeWidth={1.5} />
          <Text variant="body">Marquer comme termine</Text>
        </button>
      )}
      <button
        onClick={onClose}
        className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
      >
        Fermer
      </button>
    </Flex>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Details du TIG"
      subtitle={tig.studentName}
      size="lg"
      footer={footer}
    >
      <Stack gap={6}>
        {/* Status & Info */}
        <Grid columns={2} gap={4}>
          <Card className="py-4 border-b border-gray-100">
            <Small className="mb-2">Statut</Small>
            <span className={`px-2 py-1 rounded text-xs font-medium ${status.color}`}>
              {status.label}
            </span>
          </Card>
          <Card className="py-4 border-b border-gray-100">
            <Small className="mb-2">Type</Small>
            <Text variant="value">{tigType?.label || 'Non specifie'}</Text>
          </Card>
        </Grid>

        {/* Progress */}
        <Card className="py-4 border-b border-gray-100">
          <Flex justify="between" className="mb-2">
            <Small className="font-medium">Progression</Small>
            <Text variant="value">
              {tig.hoursCompleted || 0}h / {tig.hoursRequired}h
            </Text>
          </Flex>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                progress >= 100 ? 'bg-green-500' : 'bg-primary-500'
              }`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <Small muted className="mt-2">{progress}% complete - {remainingHours}h restantes</Small>
        </Card>

        {/* Reason & Notes */}
        <Stack gap={4}>
          <div>
            <Heading level={4} className="mb-2">Motif</Heading>
            <Text variant="body" as="p" className="py-4 border-b border-gray-100">{tig.reason}</Text>
          </div>
          {tig.notes && (
            <div>
              <Heading level={4} className="mb-2">Notes</Heading>
              <Text variant="body" as="p" className="py-4 border-b border-gray-100">{tig.notes}</Text>
            </div>
          )}
        </Stack>

        {/* Activities List */}
        <div>
          <Heading level={4} className="mb-3">
            <Inline gap={2}>
              <Timer size={14} strokeWidth={1.5} className="text-gray-500" />
              <Text variant="value">Activites enregistrees ({tig.activities?.length || 0})</Text>
            </Inline>
          </Heading>
          {tig.activities && tig.activities.length > 0 ? (
            <div className="max-h-48 overflow-y-auto border border-gray-100 rounded-lg">
              {tig.activities.map((activity, index) => (
                <Flex key={index} justify="between" className="py-4 px-3 border-b border-gray-100 last:border-b-0">
                  <Inline gap={3}>
                    {activity.validated ? (
                      <CheckCircle size={14} strokeWidth={1.5} className="text-green-600" />
                    ) : (
                      <Clock size={14} strokeWidth={1.5} className="text-amber-600" />
                    )}
                    <Stack gap={0}>
                      <Text variant="value">{activity.description}</Text>
                      <Small muted>
                        Par {activity.supervisor} - {new Date(activity.date).toLocaleDateString('fr-FR')}
                      </Small>
                    </Stack>
                  </Inline>
                  <Text variant="value">{activity.hoursWorked}h</Text>
                </Flex>
              ))}
            </div>
          ) : (
            <Text variant="body" muted as="p" className="text-center py-4 border border-gray-100 rounded-lg">Aucune activite enregistree</Text>
          )}
        </div>

        {/* Add Activity Form */}
        {(tig.status === 'assigned' || tig.status === 'in_progress') && (
          <div>
            <Heading level={4} className="mb-3">Enregistrer une activite</Heading>
            <form onSubmit={handleAddActivity}>
              <Stack gap={4}>
                <Grid columns={2} gap={4}>
                  <div>
                    <Label className="block mb-1">Date</Label>
                    <input
                      type="date"
                      value={activityForm.date}
                      onChange={(e) => setActivityForm({ ...activityForm, date: e.target.value })}
                      className="input w-full"
                      required
                    />
                  </div>
                  <div>
                    <Label className="block mb-1">Heures</Label>
                    <input
                      type="number"
                      min="0.5"
                      max={remainingHours}
                      step="0.5"
                      value={activityForm.hoursWorked}
                      onChange={(e) => setActivityForm({ ...activityForm, hoursWorked: e.target.value })}
                      className="input w-full"
                      required
                    />
                  </div>
                </Grid>
                <div>
                  <Label className="block mb-1">Description</Label>
                  <input
                    type="text"
                    value={activityForm.description}
                    onChange={(e) => setActivityForm({ ...activityForm, description: e.target.value })}
                    className="input w-full"
                    placeholder="Taches effectuees..."
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full text-sm text-green-600 hover:text-green-700 py-2 border border-gray-100 rounded-lg transition-colors"
                >
                  {submitting ? 'Enregistrement...' : 'Enregistrer l\'activite'}
                </button>
              </Stack>
            </form>
          </div>
        )}
      </Stack>
    </Modal>
  );
}

// Component for TIG Types Configuration
function TIGTypesConfig({ tigTypes, setTigTypes, onSave }) {
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [newType, setNewType] = useState({ id: '', label: '', description: '', defaultHours: 2, active: true });

  const handleSave = async () => {
    setSaving(true);
    setSaveSuccess(false);
    try {
      await apiService.updateSettings({ tigTypes });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      if (onSave) onSave();
    } catch (error) {
      console.error('Error saving TIG types:', error);
      alert('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleAddType = () => {
    if (!newType.id || !newType.label) {
      alert('L\'identifiant et le libelle sont requis');
      return;
    }

    if (tigTypes.some(t => t.id === newType.id)) {
      alert('Cet identifiant existe deja');
      return;
    }

    setTigTypes([...tigTypes, { ...newType }]);
    setNewType({ id: '', label: '', description: '', defaultHours: 2, active: true });
  };

  const handleDeleteType = (id) => {
    if (!confirm('Etes-vous sur de vouloir supprimer ce type de TIG ?')) return;
    setTigTypes(tigTypes.filter(t => t.id !== id));
  };

  const handleToggleActive = (id) => {
    setTigTypes(tigTypes.map(t =>
      t.id === id ? { ...t, active: !t.active } : t
    ));
  };

  return (
    <Stack gap={6}>
      {saveSuccess && (
        <Card className="py-4 border-b border-gray-100">
          <Inline gap={2} className="text-green-600">
            <CheckCircle size={14} strokeWidth={1.5} />
            <Text variant="value" color="success">Types de TIG enregistres avec succes !</Text>
          </Inline>
        </Card>
      )}

      {/* Header */}
      <Card className="py-4 border-b border-gray-100">
        <Inline gap={3} className="mb-2">
          <ClipboardCheck size={14} strokeWidth={1.5} className="text-primary-500" />
          <Heading level={3}>Types de TIG</Heading>
        </Inline>
        <Small muted>
          Configurez les types de Travaux d'Interet General disponibles pour l'assignation
        </Small>
      </Card>

      {/* Existing types */}
      <Card bordered className="p-5">
        <Heading level={4} className="mb-4">Types configures ({tigTypes.length})</Heading>

        {tigTypes.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="Aucun type de TIG configure"
            description="Ajoutez des types ci-dessous pour pouvoir assigner des TIG"
          />
        ) : (
          <Stack gap={0}>
            {tigTypes.map((type) => (
              <Flex
                key={type.id}
                gap={4}
                className="py-4 border-b border-gray-100 last:border-b-0"
              >
                <div className="flex-1">
                  <Inline gap={2}>
                    <Text variant="value">{type.label}</Text>
                    <Caption className="font-mono px-2 py-0.5">
                      {type.id}
                    </Caption>
                    {!type.active && (
                      <Small className="px-2 py-0.5">Inactif</Small>
                    )}
                  </Inline>
                  {type.description && (
                    <Small muted className="mt-1">{type.description}</Small>
                  )}
                  <Caption className="mt-1">Heures par defaut: {type.defaultHours}h</Caption>
                </div>
                <Inline gap={2}>
                  <button
                    onClick={() => handleToggleActive(type.id)}
                    className={`text-sm transition-colors ${
                      type.active
                        ? 'text-green-600 hover:text-green-700'
                        : 'text-gray-400 hover:text-gray-500'
                    }`}
                    title={type.active ? 'Desactiver' : 'Activer'}
                  >
                    {type.active ? <Check size={14} strokeWidth={1.5} /> : <X size={14} strokeWidth={1.5} />}
                  </button>
                  <button
                    onClick={() => handleDeleteType(type.id)}
                    className="text-sm text-red-500 hover:text-red-600 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 size={14} strokeWidth={1.5} />
                  </button>
                </Inline>
              </Flex>
            ))}
          </Stack>
        )}
      </Card>

      {/* Add new type */}
      <Card bordered className="p-5">
        <Heading level={4} className="mb-4">
          <Inline gap={2}>
            <Plus size={14} strokeWidth={1.5} className="text-primary-500" />
            <Text variant="value">Ajouter un type de TIG</Text>
          </Inline>
        </Heading>

        <Grid columns={2} gap={4}>
          <div>
            <Label className="block mb-1">Identifiant *</Label>
            <input
              type="text"
              value={newType.id}
              onChange={(e) => setNewType({ ...newType, id: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
              placeholder="ex: cleaning, organization..."
              className="input w-full"
            />
            <Caption className="mt-1">Identifiant unique sans espaces</Caption>
          </div>
          <div>
            <Label className="block mb-1">Libelle *</Label>
            <input
              type="text"
              value={newType.label}
              onChange={(e) => setNewType({ ...newType, label: e.target.value })}
              placeholder="ex: Nettoyage, Rangement..."
              className="input w-full"
            />
          </div>
          <div>
            <Label className="block mb-1">Description</Label>
            <input
              type="text"
              value={newType.description}
              onChange={(e) => setNewType({ ...newType, description: e.target.value })}
              placeholder="Description optionnelle..."
              className="input w-full"
            />
          </div>
          <div>
            <Label className="block mb-1">Heures par defaut</Label>
            <input
              type="number"
              min="1"
              max="100"
              value={newType.defaultHours}
              onChange={(e) => setNewType({ ...newType, defaultHours: parseInt(e.target.value) || 2 })}
              className="input w-full"
            />
          </div>
        </Grid>

        <button
          onClick={handleAddType}
          disabled={!newType.id || !newType.label}
          className="mt-4 text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          <Plus size={14} strokeWidth={1.5} />
          <Text variant="body">Ajouter ce type</Text>
        </button>
      </Card>

      {/* Save button */}
      <Flex justify="end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="text-sm text-green-600 hover:text-green-700 flex items-center gap-2 transition-colors disabled:opacity-50"
        >
          {saving ? <LoadingSpinner size="sm" /> : <Save size={14} strokeWidth={1.5} />}
          <Text variant="body">{saving ? 'Enregistrement...' : 'Enregistrer les types de TIG'}</Text>
        </button>
      </Flex>

      {/* Suggested types */}
      <Card className="py-4 border-b border-gray-100">
        <Flex align="start" gap={3}>
          <AlertCircle size={14} strokeWidth={1.5} className="text-primary-500 flex-shrink-0 mt-0.5" />
          <Stack gap={2}>
            <Heading level={4}>Types de TIG suggeres</Heading>
            <Inline gap={2} wrap>
              {[
                { id: 'cleaning', label: 'Nettoyage' },
                { id: 'organization', label: 'Rangement' },
                { id: 'administrative', label: 'Taches administratives' },
                { id: 'event_support', label: 'Support evenementiel' },
                { id: 'tutoring', label: 'Tutorat' },
                { id: 'maintenance', label: 'Maintenance' },
              ].filter(s => !tigTypes.some(t => t.id === s.id)).map(suggestion => (
                <button
                  key={suggestion.id}
                  onClick={() => setNewType({ ...newType, id: suggestion.id, label: suggestion.label })}
                  className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
                >
                  + {suggestion.label}
                </button>
              ))}
            </Inline>
          </Stack>
        </Flex>
      </Card>
    </Stack>
  );
}

export default function TIGManagement() {
  const [activeTab, setActiveTab] = useState('tracking');
  const [tigs, setTigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');
  const [tigTypes, setTigTypes] = useState([]);
  const [selectedTIG, setSelectedTIG] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({ total: 0, assigned: 0, inProgress: 0, completed: 0, totalHours: 0 });

  useEffect(() => {
    fetchTIGs();
    fetchTigTypes();
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const data = await apiService.getStudents();
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchTigTypes = async () => {
    try {
      const data = await apiService.getSettings();
      // tigTypes is at the top level of settings, not nested
      setTigTypes(data.tigTypes || []);
    } catch (error) {
      console.error('Error fetching TIG types:', error);
    }
  };

  const fetchTIGs = async () => {
    setLoading(true);
    try {
      const data = await apiService.getPendingTIGs();
      setTigs(data.tigs || []);

      // Calculate stats
      const allTigs = data.tigs || [];
      setStats({
        total: allTigs.length,
        assigned: allTigs.filter(t => t.status === 'assigned').length,
        inProgress: allTigs.filter(t => t.status === 'in_progress').length,
        completed: allTigs.filter(t => t.status === 'completed').length,
        totalHours: allTigs.reduce((acc, t) => acc + (t.hoursCompleted || 0), 0),
      });
    } catch (error) {
      console.error('Error fetching TIGs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTIG = async ({ studentId, tigData }) => {
    try {
      await apiService.createTIG(studentId, tigData);
      fetchTIGs();
    } catch (error) {
      console.error('Error creating TIG:', error);
    }
  };

  const filteredTigs = tigs.filter(tig => {
    const matchesSearch = !searchQuery ||
      tig.studentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tig.reason?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'active' && (tig.status === 'assigned' || tig.status === 'in_progress')) ||
      (statusFilter === tig.status);

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <Flex align="center" justify="center" className="h-96">
        <LoadingSpinner size="lg" />
      </Flex>
    );
  }

  return (
    <Stack gap={6}>
      {/* Header */}
      <PageHeader
        title="Gestion des TIG"
        subtitle="Travaux d'Interet General - Suivi et validation"
        actions={activeTab === 'tracking' && (
          <>
            <button
              onClick={fetchTIGs}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5"
            >
              <RefreshCw size={14} strokeWidth={1.5} />
              Actualiser
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5"
            >
              <Plus size={14} strokeWidth={1.5} />
              Assigner un TIG
            </button>
          </>
        )}
      />

      {/* Tabs */}
      <Tabs value={activeTab} onChange={setActiveTab}>
        {TABS.map(tab => (
          <Tab key={tab.id} value={tab.id} icon={tab.icon}>
            {tab.label}
          </Tab>
        ))}
      </Tabs>

      {/* Config Tab */}
      {activeTab === 'config' && (
        <TIGTypesConfig
          tigTypes={tigTypes}
          setTigTypes={setTigTypes}
          onSave={fetchTigTypes}
        />
      )}

      {/* Tracking Tab */}
      {activeTab === 'tracking' && (
        <>

      {/* Stats Cards */}
      <StatsGrid columns={5}>
        <StatCard icon={ClipboardCheck} label="Total TIG" value={stats.total} color="primary" />
        <StatCard icon={Clock} label="Assignes" value={stats.assigned} color="blue" />
        <StatCard icon={Clock} label="En cours" value={stats.inProgress} color="orange" />
        <StatCard icon={CheckCircle} label="Termines" value={stats.completed} color="green" />
        <StatCard icon={Timer} label="Heures effectuees" value={`${stats.totalHours}h`} color="purple" />
      </StatsGrid>

      {/* Filters */}
      <FilterBar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Rechercher par etudiant ou motif..."
      >
        <FilterSelect
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'active', label: 'Actifs (assignes + en cours)' },
            { value: 'assigned', label: 'Assignes uniquement' },
            { value: 'in_progress', label: 'En cours uniquement' },
            { value: 'completed', label: 'Termines' },
            { value: 'all', label: 'Tous' },
          ]}
        />
      </FilterBar>

      {/* TIG List */}
      <Card bordered className="overflow-hidden">
        {filteredTigs.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="Aucun TIG trouve"
            description={statusFilter !== 'all' ? 'Essayez de modifier les filtres' : 'Aucun TIG n\'a ete assigne'}
          />
        ) : (
          <table className="w-full">
            <thead className="border-b border-gray-100">
              <tr>
                <th className="px-5 py-4 text-left text-xs font-medium text-gray-600">Etudiant</th>
                <th className="px-5 py-4 text-left text-xs font-medium text-gray-600">Motif</th>
                <th className="px-5 py-4 text-left text-xs font-medium text-gray-600">Type</th>
                <th className="px-5 py-4 text-left text-xs font-medium text-gray-600">Progression</th>
                <th className="px-5 py-4 text-left text-xs font-medium text-gray-600">Statut</th>
                <th className="px-5 py-4 text-left text-xs font-medium text-gray-600">Echeance</th>
                <th className="px-5 py-4 text-right text-xs font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTigs.map((tig, index) => {
                const status = TIG_STATUS[tig.status] || TIG_STATUS.assigned;
                const progress = tig.hoursRequired ? Math.round((tig.hoursCompleted / tig.hoursRequired) * 100) : 0;
                const tigType = tigTypes.find(t => t.id === tig.tigType);
                const isOverdue = tig.deadline && new Date(tig.deadline) < new Date() && tig.status !== 'completed';

                return (
                  <tr key={index} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <Inline gap={3}>
                        <User size={14} strokeWidth={1.5} className="text-primary-500" />
                        <Stack gap={0}>
                          <Text variant="value">{tig.studentName}</Text>
                          <Small muted>{tig.studentMatricule}</Small>
                        </Stack>
                      </Inline>
                    </td>
                    <td className="px-5 py-4">
                      <Text variant="body" className="max-w-xs truncate">{tig.reason}</Text>
                    </td>
                    <td className="px-5 py-4">
                      {tigType ? (
                        <Small>
                          {tigType.label}
                        </Small>
                      ) : (
                        <Caption>-</Caption>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <Stack gap={1} className="w-32">
                        <Flex justify="between" className="text-xs">
                          <Small>{tig.hoursCompleted || 0}h / {tig.hoursRequired}h</Small>
                          <Small className="font-medium">{progress}%</Small>
                        </Flex>
                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              progress >= 100 ? 'bg-green-500' : progress > 50 ? 'bg-primary-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          />
                        </div>
                      </Stack>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {tig.deadline ? (
                        <Small className={isOverdue ? 'text-red-600 font-medium' : ''}>
                          {isOverdue && <AlertCircle size={14} strokeWidth={1.5} className="inline mr-1" />}
                          {new Date(tig.deadline).toLocaleDateString('fr-FR')}
                        </Small>
                      ) : (
                        <Caption>-</Caption>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedTIG(tig)}
                        className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-1 transition-colors"
                      >
                        <Eye size={14} strokeWidth={1.5} />
                        Voir
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>

      {/* Detail Modal */}
      <TIGDetailModal
        isOpen={!!selectedTIG}
        onClose={() => setSelectedTIG(null)}
        tig={selectedTIG}
        tigTypes={tigTypes}
        onUpdate={() => {
          fetchTIGs();
          if (selectedTIG) {
            // Refresh the selected TIG data
            const updatedTig = tigs.find(t => t._id === selectedTIG._id);
            if (updatedTig) setSelectedTIG(updatedTig);
          }
        }}
      />

      {/* Create TIG Modal */}
      <CreateTIGModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateTIG}
        students={students}
        tigTypes={tigTypes}
      />
        </>
      )}
    </Stack>
  );
}
