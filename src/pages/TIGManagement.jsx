import React, { useState, useEffect } from 'react';
import {
  ClipboardCheck,
  Search,
  Filter,
  Clock,
  CheckCircle,
  AlertCircle,
  Users,
  Timer,
  Play,
  Eye,
  RefreshCw,
  BarChart3,
  Calendar,
  User,
  X,
  Plus,
  TrendingUp,
  Settings,
  Save,
  Trash2,
  Check
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import apiService from '../services/apiService';
import { LoadingSpinner } from '../components/ui';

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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-500/10 rounded-xl">
              <ClipboardCheck size={24} className="text-primary-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Assigner un TIG</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Student Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Etudiant *</label>
            {selectedStudent ? (
              <div className="flex items-center justify-between bg-primary-500/5 rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary-500/10 flex items-center justify-center">
                    <User size={18} className="text-primary-500" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{selectedStudent.firstName} {selectedStudent.lastName}</p>
                    <p className="text-xs text-gray-500">{selectedStudent.matricule} - {selectedStudent.promotionName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, studentId: '' })}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X size={18} />
                </button>
              </div>
            ) : (
              <div>
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="input w-full pl-10"
                    placeholder="Rechercher un etudiant..."
                  />
                </div>
                <div className="max-h-48 overflow-y-auto bg-gray-50 rounded-xl">
                  {filteredStudents.length === 0 ? (
                    <p className="text-center text-gray-500 py-4">Aucun etudiant trouve</p>
                  ) : (
                    filteredStudents.slice(0, 10).map(student => (
                      <button
                        key={student._id}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, studentId: student._id });
                          setStudentSearch('');
                        }}
                        className="w-full flex items-center gap-3 p-3 hover:bg-gray-100 transition-colors text-left"
                      >
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                          <User size={16} className="text-gray-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{student.firstName} {student.lastName}</p>
                          <p className="text-xs text-gray-500">{student.matricule}</p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Motif *</label>
            <input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="input w-full"
              placeholder="Ex: Retards repetes, comportement inapproprie..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type de TIG</label>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Heures requises *</label>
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
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date limite</label>
            <input
              type="date"
              value={formData.deadline}
              onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
              className="input w-full"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="input w-full"
              rows="3"
              placeholder="Instructions ou details supplementaires..."
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting || !formData.studentId || !formData.reason}
              className="btn-primary flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <LoadingSpinner size="sm" className="text-white" />
                  Creation...
                </>
              ) : (
                <>
                  <Plus size={18} />
                  Assigner le TIG
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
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

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary-500/10 rounded-xl">
              <ClipboardCheck size={24} className="text-primary-500" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Details du TIG</h3>
              <p className="text-sm text-gray-500">{tig.studentName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* Status & Info */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-sm text-gray-600 mb-2">Statut</p>
            <span className={`px-3 py-1.5 rounded-xl text-sm font-medium ${status.color}`}>
              {status.label}
            </span>
          </div>
          <div className="bg-gray-50 rounded-2xl p-4">
            <p className="text-sm text-gray-600 mb-2">Type</p>
            <p className="font-medium text-gray-900">{tigType?.label || 'Non specifie'}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="bg-primary-500/5 rounded-2xl p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Progression</span>
            <span className="text-lg font-bold text-gray-900">
              {tig.hoursCompleted || 0}h / {tig.hoursRequired}h
            </span>
          </div>
          <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                progress >= 100 ? 'bg-green-500' : 'bg-primary-500'
              }`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">{progress}% complete - {remainingHours}h restantes</p>
        </div>

        {/* Reason & Notes */}
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-2">Motif</h4>
          <p className="text-gray-700 bg-gray-50 rounded-2xl p-4">{tig.reason}</p>
          {tig.notes && (
            <>
              <h4 className="font-semibold text-gray-900 mb-2 mt-4">Notes</h4>
              <p className="text-gray-700 bg-gray-50 rounded-2xl p-4">{tig.notes}</p>
            </>
          )}
        </div>

        {/* Activities List */}
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Timer size={18} className="text-gray-500" />
            Activites enregistrees ({tig.activities?.length || 0})
          </h4>
          {tig.activities && tig.activities.length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {tig.activities.map((activity, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 rounded-2xl p-4">
                  <div className="flex items-center gap-3">
                    {activity.validated ? (
                      <CheckCircle size={18} className="text-green-600" />
                    ) : (
                      <Clock size={18} className="text-amber-600" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                      <p className="text-xs text-gray-500">
                        Par {activity.supervisor} - {new Date(activity.date).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-gray-900">{activity.hoursWorked}h</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-4 bg-gray-50 rounded-2xl">Aucune activite enregistree</p>
          )}
        </div>

        {/* Add Activity Form */}
        {(tig.status === 'assigned' || tig.status === 'in_progress') && (
          <div className="pt-6">
            <h4 className="font-semibold text-gray-900 mb-3">Enregistrer une activite</h4>
            <form onSubmit={handleAddActivity} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={activityForm.date}
                    onChange={(e) => setActivityForm({ ...activityForm, date: e.target.value })}
                    className="input w-full"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Heures</label>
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
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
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
                className="w-full btn-primary bg-green-500 hover:bg-green-600"
              >
                {submitting ? 'Enregistrement...' : 'Enregistrer l\'activite'}
              </button>
            </form>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 mt-6 pt-6">
          {tig.status === 'assigned' && (
            <button
              onClick={handleStart}
              className="flex-1 btn-primary flex items-center justify-center gap-2"
            >
              <Play size={18} />
              Demarrer le TIG
            </button>
          )}
          {tig.status === 'in_progress' && progress >= 100 && (
            <button
              onClick={handleComplete}
              className="flex-1 btn-primary bg-green-500 hover:bg-green-600 flex items-center justify-center gap-2"
            >
              <CheckCircle size={18} />
              Marquer comme termine
            </button>
          )}
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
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
    <div className="space-y-6">
      {saveSuccess && (
        <div className="bg-green-500/10 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle size={20} />
            <span className="font-medium">Types de TIG enregistres avec succes !</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="bg-primary-500 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-2">
          <ClipboardCheck size={28} />
          <h2 className="text-2xl font-bold">Types de TIG</h2>
        </div>
        <p className="text-white/80">
          Configurez les types de Travaux d'Interet General disponibles pour l'assignation
        </p>
      </div>

      {/* Existing types */}
      <div className="bg-gray-50 rounded-2xl p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Types configures ({tigTypes.length})</h3>

        {tigTypes.length === 0 ? (
          <div className="text-center py-8">
            <ClipboardCheck size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">Aucun type de TIG configure</p>
            <p className="text-sm text-gray-400">Ajoutez des types ci-dessous pour pouvoir assigner des TIG</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tigTypes.map((type) => (
              <div
                key={type.id}
                className={`flex items-center gap-4 p-4 rounded-2xl ${
                  type.active ? 'bg-white' : 'bg-gray-100'
                }`}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{type.label}</span>
                    <span className="text-xs text-gray-400 font-mono bg-gray-100 px-2 py-0.5 rounded-lg">
                      {type.id}
                    </span>
                    {!type.active && (
                      <span className="text-xs bg-gray-500/10 text-gray-600 px-2 py-0.5 rounded-lg">Inactif</span>
                    )}
                  </div>
                  {type.description && (
                    <p className="text-sm text-gray-500 mt-1">{type.description}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">Heures par defaut: {type.defaultHours}h</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleToggleActive(type.id)}
                    className={`p-2 rounded-xl transition-colors ${
                      type.active
                        ? 'text-green-600 hover:bg-green-500/10'
                        : 'text-gray-400 hover:bg-gray-200'
                    }`}
                    title={type.active ? 'Desactiver' : 'Activer'}
                  >
                    {type.active ? <Check size={18} /> : <X size={18} />}
                  </button>
                  <button
                    onClick={() => handleDeleteType(type.id)}
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-colors"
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
      <div className="bg-gray-50 rounded-2xl p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Plus size={20} className="text-primary-500" />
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
              className="input w-full"
            />
            <p className="text-xs text-gray-400 mt-1">Identifiant unique sans espaces</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Libelle *</label>
            <input
              type="text"
              value={newType.label}
              onChange={(e) => setNewType({ ...newType, label: e.target.value })}
              placeholder="ex: Nettoyage, Rangement..."
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input
              type="text"
              value={newType.description}
              onChange={(e) => setNewType({ ...newType, description: e.target.value })}
              placeholder="Description optionnelle..."
              className="input w-full"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Heures par defaut</label>
            <input
              type="number"
              min="1"
              max="100"
              value={newType.defaultHours}
              onChange={(e) => setNewType({ ...newType, defaultHours: parseInt(e.target.value) || 2 })}
              className="input w-full"
            />
          </div>
        </div>

        <button
          onClick={handleAddType}
          disabled={!newType.id || !newType.label}
          className="mt-4 btn-primary flex items-center gap-2"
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
          className="btn-primary bg-green-500 hover:bg-green-600 flex items-center gap-2 px-6 py-3"
        >
          {saving ? <LoadingSpinner size="sm" className="text-white" /> : <Save size={18} />}
          {saving ? 'Enregistrement...' : 'Enregistrer les types de TIG'}
        </button>
      </div>

      {/* Suggested types */}
      <div className="bg-primary-500/5 rounded-2xl p-4">
        <div className="flex items-start gap-3">
          <AlertCircle size={20} className="text-primary-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-gray-900 mb-2">Types de TIG suggeres</p>
            <div className="flex flex-wrap gap-2">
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
                  className="px-3 py-1.5 bg-white text-primary-500 rounded-xl text-sm hover:bg-primary-500/10 transition-colors font-medium"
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
      <div className="flex items-center justify-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des TIG</h1>
          <p className="text-gray-500 mt-1">Travaux d'Interet General - Suivi et validation</p>
        </div>
        {activeTab === 'tracking' && (
          <div className="flex gap-3">
            <button
              onClick={fetchTIGs}
              className="btn-secondary flex items-center gap-2"
            >
              <RefreshCw size={18} />
              Actualiser
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus size={18} />
              Assigner un TIG
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 bg-gray-100 p-1 rounded-xl w-fit">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 font-medium transition-colors rounded-xl ${
                activeTab === tab.id
                  ? 'bg-white text-primary-500 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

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
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-primary-500 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <ClipboardCheck size={20} />
            <span className="text-sm font-medium opacity-90">Total TIG</span>
          </div>
          <p className="text-3xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-gray-50 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <span className="text-sm font-medium text-gray-600">Assignes</span>
          </div>
          <p className="text-3xl font-bold text-blue-600">{stats.assigned}</p>
        </div>
        <div className="bg-gray-50 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
            <span className="text-sm font-medium text-gray-600">En cours</span>
          </div>
          <p className="text-3xl font-bold text-amber-600">{stats.inProgress}</p>
        </div>
        <div className="bg-gray-50 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-sm font-medium text-gray-600">Termines</span>
          </div>
          <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
        </div>
        <div className="bg-gray-50 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Timer size={16} className="text-purple-600" />
            <span className="text-sm font-medium text-gray-600">Heures effectuees</span>
          </div>
          <p className="text-3xl font-bold text-purple-600">{stats.totalHours}h</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-gray-50 rounded-2xl p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher par etudiant ou motif..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input w-full pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input"
          >
            <option value="active">Actifs (assignes + en cours)</option>
            <option value="assigned">Assignes uniquement</option>
            <option value="in_progress">En cours uniquement</option>
            <option value="completed">Termines</option>
            <option value="all">Tous</option>
          </select>
        </div>
      </div>

      {/* TIG List */}
      <div className="bg-gray-50 rounded-2xl overflow-hidden">
        {filteredTigs.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardCheck size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">Aucun TIG trouve</p>
            <p className="text-xs text-gray-400 mt-1">
              {statusFilter !== 'all' ? 'Essayez de modifier les filtres' : 'Aucun TIG n\'a ete assigne'}
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Etudiant</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Motif</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Progression</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Statut</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Echeance</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTigs.map((tig, index) => {
                const status = TIG_STATUS[tig.status] || TIG_STATUS.assigned;
                const progress = tig.hoursRequired ? Math.round((tig.hoursCompleted / tig.hoursRequired) * 100) : 0;
                const tigType = tigTypes.find(t => t.id === tig.tigType);
                const isOverdue = tig.deadline && new Date(tig.deadline) < new Date() && tig.status !== 'completed';

                return (
                  <tr key={index} className="bg-white hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-500/10 flex items-center justify-center">
                          <User size={18} className="text-primary-500" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{tig.studentName}</p>
                          <p className="text-xs text-gray-500">{tig.studentMatricule}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-900 max-w-xs truncate">{tig.reason}</p>
                    </td>
                    <td className="px-6 py-4">
                      {tigType ? (
                        <span className="px-2 py-1 bg-gray-500/10 text-gray-600 rounded-xl text-xs font-medium">
                          {tigType.label}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="w-32">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-gray-600">{tig.hoursCompleted || 0}h / {tig.hoursRequired}h</span>
                          <span className="font-medium">{progress}%</span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              progress >= 100 ? 'bg-green-500' : progress > 50 ? 'bg-primary-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-xl text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {tig.deadline ? (
                        <span className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-600'}`}>
                          {isOverdue && <AlertCircle size={14} className="inline mr-1" />}
                          {new Date(tig.deadline).toLocaleDateString('fr-FR')}
                        </span>
                      ) : (
                        <span className="text-gray-400 text-xs">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedTIG(tig)}
                        className="px-3 py-1.5 bg-primary-500/10 text-primary-500 rounded-xl hover:bg-primary-500/20 text-sm font-medium inline-flex items-center gap-1 transition-colors"
                      >
                        <Eye size={14} />
                        Voir
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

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
    </div>
  );
}
