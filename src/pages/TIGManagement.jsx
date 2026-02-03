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

const TABS = [
  { id: 'tracking', label: 'Suivi des TIG', icon: ClipboardCheck },
  { id: 'config', label: 'Configuration Types', icon: Settings },
];

const TIG_STATUS = {
  assigned: { label: 'Assigné', color: 'bg-blue-100 text-blue-700', dotColor: 'bg-blue-500' },
  in_progress: { label: 'En cours', color: 'bg-amber-100 text-amber-700', dotColor: 'bg-amber-500' },
  completed: { label: 'Terminé', color: 'bg-green-100 text-green-700', dotColor: 'bg-green-500' },
  cancelled: { label: 'Annulé', color: 'bg-gray-100 text-gray-700', dotColor: 'bg-gray-500' },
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
            <div className="p-2 bg-blue-100 rounded-lg">
              <ClipboardCheck size={24} className="text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Assigner un TIG</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Student Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Étudiant *</label>
            {selectedStudent ? (
              <div className="flex items-center justify-between bg-blue-50 rounded-xl p-3 border border-blue-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <User size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{selectedStudent.firstName} {selectedStudent.lastName}</p>
                    <p className="text-xs text-gray-500">{selectedStudent.matricule} • {selectedStudent.promotionName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, studentId: '' })}
                  className="p-1 text-gray-400 hover:text-red-500"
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
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
                    placeholder="Rechercher un étudiant..."
                  />
                </div>
                <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-xl">
                  {filteredStudents.length === 0 ? (
                    <p className="text-center text-gray-500 py-4">Aucun étudiant trouvé</p>
                  ) : (
                    filteredStudents.slice(0, 10).map(student => (
                      <button
                        key={student._id}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, studentId: student._id });
                          setStudentSearch('');
                        }}
                        className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 text-left"
                      >
                        <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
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
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
              placeholder="Ex: Retards répétés, comportement inapproprié..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type de TIG</label>
              <select
                value={formData.tigType}
                onChange={(e) => setFormData({ ...formData, tigType: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Sélectionner un type</option>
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
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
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
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
              rows="3"
              placeholder="Instructions ou détails supplémentaires..."
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting || !formData.studentId || !formData.reason}
              className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Création...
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
            <div className="p-2 bg-blue-100 rounded-lg">
              <ClipboardCheck size={24} className="text-blue-600" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900">Détails du TIG</h3>
              <p className="text-sm text-gray-500">{tig.studentName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        {/* Status & Info */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-600 mb-1">Statut</p>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${status.color}`}>
              {status.label}
            </span>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-600 mb-1">Type</p>
            <p className="font-medium text-gray-900">{tigType?.label || 'Non spécifié'}</p>
          </div>
        </div>

        {/* Progress */}
        <div className="bg-blue-50 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-800">Progression</span>
            <span className="text-lg font-bold text-blue-900">
              {tig.hoursCompleted || 0}h / {tig.hoursRequired}h
            </span>
          </div>
          <div className="h-3 bg-blue-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                progress >= 100 ? 'bg-green-500' : 'bg-blue-600'
              }`}
              style={{ width: `${Math.min(progress, 100)}%` }}
            />
          </div>
          <p className="text-xs text-blue-700 mt-1">{progress}% complété • {remainingHours}h restantes</p>
        </div>

        {/* Reason & Notes */}
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-2">Motif</h4>
          <p className="text-gray-700 bg-gray-50 rounded-lg p-3">{tig.reason}</p>
          {tig.notes && (
            <>
              <h4 className="font-semibold text-gray-900 mb-2 mt-4">Notes</h4>
              <p className="text-gray-700 bg-gray-50 rounded-lg p-3">{tig.notes}</p>
            </>
          )}
        </div>

        {/* Activities List */}
        <div className="mb-6">
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Timer size={18} />
            Activités enregistrées ({tig.activities?.length || 0})
          </h4>
          {tig.activities && tig.activities.length > 0 ? (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {tig.activities.map((activity, index) => (
                <div key={index} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                  <div className="flex items-center gap-3">
                    {activity.validated ? (
                      <CheckCircle size={18} className="text-green-600" />
                    ) : (
                      <Clock size={18} className="text-amber-600" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                      <p className="text-xs text-gray-500">
                        Par {activity.supervisor} • {new Date(activity.date).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-gray-900">{activity.hoursWorked}h</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-4">Aucune activité enregistrée</p>
          )}
        </div>

        {/* Add Activity Form */}
        {(tig.status === 'assigned' || tig.status === 'in_progress') && (
          <div className="border-t border-gray-200 pt-6">
            <h4 className="font-semibold text-gray-900 mb-3">Enregistrer une activité</h4>
            <form onSubmit={handleAddActivity} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={activityForm.date}
                    onChange={(e) => setActivityForm({ ...activityForm, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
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
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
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
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Tâches effectuées..."
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {submitting ? 'Enregistrement...' : 'Enregistrer l\'activité'}
              </button>
            </form>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
          {tig.status === 'assigned' && (
            <button
              onClick={handleStart}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Play size={18} />
              Démarrer le TIG
            </button>
          )}
          {tig.status === 'in_progress' && progress >= 100 && (
            <button
              onClick={handleComplete}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
            >
              <CheckCircle size={18} />
              Marquer comme terminé
            </button>
          )}
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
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

  const handleDeleteType = (id) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce type de TIG ?')) return;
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
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestion des TIG</h1>
          <p className="text-gray-500 mt-1">Travaux d'Intérêt Général - Suivi et validation</p>
        </div>
        {activeTab === 'tracking' && (
          <div className="flex gap-3">
            <button
              onClick={fetchTIGs}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              <RefreshCw size={18} />
              Actualiser
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
            >
              <Plus size={18} />
              Assigner un TIG
            </button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200">
        {TABS.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? 'text-blue-600 border-blue-600'
                  : 'text-gray-500 border-transparent hover:text-gray-700'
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
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <ClipboardCheck size={20} />
            <span className="text-sm font-medium opacity-90">Total TIG</span>
          </div>
          <p className="text-3xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            <span className="text-sm font-medium text-gray-600">Assignés</span>
          </div>
          <p className="text-3xl font-bold text-blue-600">{stats.assigned}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-amber-500"></div>
            <span className="text-sm font-medium text-gray-600">En cours</span>
          </div>
          <p className="text-3xl font-bold text-amber-600">{stats.inProgress}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-sm font-medium text-gray-600">Terminés</span>
          </div>
          <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <Timer size={16} className="text-purple-600" />
            <span className="text-sm font-medium text-gray-600">Heures effectuées</span>
          </div>
          <p className="text-3xl font-bold text-purple-600">{stats.totalHours}h</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher par étudiant ou motif..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500"
          >
            <option value="active">Actifs (assignés + en cours)</option>
            <option value="assigned">Assignés uniquement</option>
            <option value="in_progress">En cours uniquement</option>
            <option value="completed">Terminés</option>
            <option value="all">Tous</option>
          </select>
        </div>
      </div>

      {/* TIG List */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {filteredTigs.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardCheck size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">Aucun TIG trouvé</p>
            <p className="text-xs text-gray-400 mt-1">
              {statusFilter !== 'all' ? 'Essayez de modifier les filtres' : 'Aucun TIG n\'a été assigné'}
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Étudiant</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Motif</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Type</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Progression</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Statut</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Échéance</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredTigs.map((tig, index) => {
                const status = TIG_STATUS[tig.status] || TIG_STATUS.assigned;
                const progress = tig.hoursRequired ? Math.round((tig.hoursCompleted / tig.hoursRequired) * 100) : 0;
                const tigType = tigTypes.find(t => t.id === tig.tigType);
                const isOverdue = tig.deadline && new Date(tig.deadline) < new Date() && tig.status !== 'completed';

                return (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                          <User size={18} className="text-blue-600" />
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
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs">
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
                              progress >= 100 ? 'bg-green-500' : progress > 50 ? 'bg-blue-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${Math.min(progress, 100)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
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
                        className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 text-sm font-medium inline-flex items-center gap-1"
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
