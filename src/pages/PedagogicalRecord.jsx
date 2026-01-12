import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  AlertTriangle,
  UserX,
  Calendar,
  Users,
  Plus,
  X,
  Save,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  Eye,
  Award,
  TrendingUp,
  BarChart3
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';

const COMMENT_CATEGORIES = [
  { id: 'general', label: 'Général', color: 'bg-gray-100 text-gray-700' },
  { id: 'academic', label: 'Académique', color: 'bg-blue-100 text-blue-700' },
  { id: 'behavior', label: 'Comportement', color: 'bg-purple-100 text-purple-700' },
  { id: 'progress', label: 'Progrès', color: 'bg-green-100 text-green-700' },
  { id: 'warning', label: 'Avertissement', color: 'bg-amber-100 text-amber-700' },
  { id: 'positive', label: 'Positif', color: 'bg-emerald-100 text-emerald-700' },
];

const SANCTION_TYPES = [
  { id: 'warning', label: 'Avertissement' },
  { id: 'exclusion_temporary', label: 'Exclusion temporaire' },
  { id: 'exclusion_definitive', label: 'Exclusion définitive' },
  { id: 'work_service', label: 'Travail d\'intérêt général' },
  { id: 'other', label: 'Autre' },
];

const CONVOCATION_TYPES = [
  { id: 'disciplinary', label: 'Disciplinaire' },
  { id: 'academic', label: 'Académique' },
  { id: 'administrative', label: 'Administratif' },
  { id: 'orientation', label: 'Orientation' },
  { id: 'other', label: 'Autre' },
];

const ALERT_TYPES = [
  { id: 'attendance', label: 'Assiduité', icon: Calendar },
  { id: 'grades', label: 'Notes', icon: FileText },
  { id: 'behavior', label: 'Comportement', icon: AlertCircle },
  { id: 'health', label: 'Santé', icon: AlertTriangle },
  { id: 'financial', label: 'Financier', icon: AlertCircle },
  { id: 'social', label: 'Social', icon: Users },
  { id: 'other', label: 'Autre', icon: AlertCircle },
];

const TRACKING_TYPES = [
  { id: 'meeting', label: 'Réunion' },
  { id: 'tutoring', label: 'Tutorat' },
  { id: 'counseling', label: 'Accompagnement' },
  { id: 'mentoring', label: 'Mentorat' },
  { id: 'workshop', label: 'Atelier' },
  { id: 'other', label: 'Autre' },
];

function AddCommentModal({ isOpen, onClose, onAdd, studentId }) {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    content: '',
    category: 'general',
    visibility: 'staff',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAdd({
      ...formData,
      author: user?.name || user?.email,
      authorId: user?.id,
    });
    setFormData({ content: '', category: 'general', visibility: 'staff' });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Ajouter un commentaire</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Catégorie</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
            >
              {COMMENT_CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Commentaire</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              rows="4"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Visibilité</label>
            <select
              value={formData.visibility}
              onChange={(e) => setFormData({ ...formData, visibility: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
            >
              <option value="staff">Personnel uniquement</option>
              <option value="teachers">Enseignants</option>
              <option value="all">Tous</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
            >
              Ajouter
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddSanctionModal({ isOpen, onClose, onAdd }) {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    type: 'warning',
    reason: '',
    description: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
    duration: '',
    notifiedStudent: false,
    notifiedParents: false,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAdd({
      ...formData,
      author: user?.name || user?.email,
      authorId: user?.id,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Ajouter une sanction</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                required
              >
                {SANCTION_TYPES.map(type => (
                  <option key={type.id} value={type.id}>{type.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date de début</label>
              <input
                type="date"
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Raison</label>
            <input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              rows="3"
            />
          </div>

          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.notifiedStudent}
                onChange={(e) => setFormData({ ...formData, notifiedStudent: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm text-gray-700">Notifier l'étudiant</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.notifiedParents}
                onChange={(e) => setFormData({ ...formData, notifiedParents: e.target.checked })}
                className="rounded"
              />
              <span className="text-sm text-gray-700">Notifier les parents</span>
            </label>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
            >
              Ajouter la sanction
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddConvocationModal({ isOpen, onClose, onAdd }) {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    type: 'disciplinary',
    reason: '',
    date: '',
    time: '',
    location: '',
    attendees: '',
    notes: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAdd({
      ...formData,
      scheduledBy: user?.name || user?.email,
      userId: user?.id,
    });
    setFormData({
      type: 'disciplinary',
      reason: '',
      date: '',
      time: '',
      location: '',
      attendees: '',
      notes: '',
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Planifier une convocation</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Type de convocation</label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              required
            >
              {CONVOCATION_TYPES.map(type => (
                <option key={type.id} value={type.id}>{type.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Motif</label>
            <input
              type="text"
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Heure</label>
              <input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lieu</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              placeholder="Bureau du directeur pédagogique"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Participants (optionnel)</label>
            <input
              type="text"
              value={formData.attendees}
              onChange={(e) => setFormData({ ...formData, attendees: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              placeholder="Ex: Directeur, Référent pédagogique"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Notes (optionnel)</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              rows="3"
              placeholder="Informations complémentaires..."
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
            >
              Planifier
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddAlertModal({ isOpen, onClose, onAdd }) {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    type: 'attendance',
    severity: 'medium',
    title: '',
    description: '',
    actionRequired: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAdd({
      ...formData,
      reportedBy: user?.name || user?.email,
      userId: user?.id,
    });
    setFormData({
      type: 'attendance',
      severity: 'medium',
      title: '',
      description: '',
      actionRequired: '',
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Créer une alerte</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type d'alerte</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                required
              >
                {ALERT_TYPES.map(type => (
                  <option key={type.id} value={type.id}>{type.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Gravité</label>
              <select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="low">Faible</option>
                <option value="medium">Moyenne</option>
                <option value="high">Élevée</option>
                <option value="critical">Critique</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Titre</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              placeholder="Ex: Absence répétée aux cours"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              rows="3"
              placeholder="Détails de la situation..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Action requise (optionnel)</label>
            <textarea
              value={formData.actionRequired}
              onChange={(e) => setFormData({ ...formData, actionRequired: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              rows="2"
              placeholder="Actions à entreprendre..."
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors"
            >
              Créer l'alerte
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddTrackingModal({ isOpen, onClose, onAdd }) {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    type: 'meeting',
    description: '',
    date: new Date().toISOString().split('T')[0],
    duration: '',
    participants: '',
    outcomes: '',
    nextSteps: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAdd({
      ...formData,
      recordedBy: user?.name || user?.email,
      userId: user?.id,
    });
    setFormData({
      type: 'meeting',
      description: '',
      date: new Date().toISOString().split('T')[0],
      duration: '',
      participants: '',
      outcomes: '',
      nextSteps: '',
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Ajouter un suivi</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                required
              >
                {TRACKING_TYPES.map(type => (
                  <option key={type.id} value={type.id}>{type.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              rows="3"
              placeholder="Objet et contexte de la séance..."
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Durée (optionnel)</label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                placeholder="Ex: 1h30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Participants (optionnel)</label>
              <input
                type="text"
                value={formData.participants}
                onChange={(e) => setFormData({ ...formData, participants: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                placeholder="Ex: Tuteur, Étudiant"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Résultats/Points clés (optionnel)</label>
            <textarea
              value={formData.outcomes}
              onChange={(e) => setFormData({ ...formData, outcomes: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              rows="2"
              placeholder="Points principaux discutés..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Prochaines étapes (optionnel)</label>
            <textarea
              value={formData.nextSteps}
              onChange={(e) => setFormData({ ...formData, nextSteps: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
              rows="2"
              placeholder="Actions à suivre..."
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function PedagogicalRecord({ studentId, studentName }) {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('comments');
  const [showAddComment, setShowAddComment] = useState(false);
  const [showAddSanction, setShowAddSanction] = useState(false);
  const [showAddConvocation, setShowAddConvocation] = useState(false);
  const [showAddAlert, setShowAddAlert] = useState(false);
  const [showAddTracking, setShowAddTracking] = useState(false);
  const [grades, setGrades] = useState([]);

  useEffect(() => {
    if (studentId) {
      fetchRecord();
      fetchGrades();
    }
  }, [studentId]);

  const fetchGrades = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/grades/student/${studentId}`);
      if (response.ok) {
        const data = await response.json();
        setGrades(data.grades || []);
      }
    } catch (error) {
      console.error('Error fetching grades:', error);
    }
  };

  const fetchRecord = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/pedagogical-records/${studentId}`);
      if (response.ok) {
        const data = await response.json();
        setRecord(data.record);
      }
    } catch (error) {
      console.error('Error fetching pedagogical record:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (commentData) => {
    try {
      const response = await fetch(`http://localhost:3001/api/pedagogical-records/${studentId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(commentData),
      });

      if (response.ok) {
        await fetchRecord();
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleAddSanction = async (sanctionData) => {
    try {
      const response = await fetch(`http://localhost:3001/api/pedagogical-records/${studentId}/sanctions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sanctionData),
      });

      if (response.ok) {
        await fetchRecord();
      }
    } catch (error) {
      console.error('Error adding sanction:', error);
    }
  };

  const handleAddConvocation = async (convocationData) => {
    try {
      const response = await fetch(`http://localhost:3001/api/pedagogical-records/${studentId}/convocations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(convocationData),
      });

      if (response.ok) {
        await fetchRecord();
      }
    } catch (error) {
      console.error('Error adding convocation:', error);
    }
  };

  const handleAddAlert = async (alertData) => {
    try {
      const response = await fetch(`http://localhost:3001/api/pedagogical-records/${studentId}/alerts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alertData),
      });

      if (response.ok) {
        await fetchRecord();
      }
    } catch (error) {
      console.error('Error adding alert:', error);
    }
  };

  const handleAddTracking = async (trackingData) => {
    try {
      const response = await fetch(`http://localhost:3001/api/pedagogical-records/${studentId}/tracking`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(trackingData),
      });

      if (response.ok) {
        await fetchRecord();
      }
    } catch (error) {
      console.error('Error adding tracking:', error);
    }
  };

  const handleUpdateConvocationStatus = async (convocationId, status) => {
    try {
      const response = await fetch(`http://localhost:3001/api/pedagogical-records/${studentId}/convocations/${convocationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        await fetchRecord();
      }
    } catch (error) {
      console.error('Error updating convocation:', error);
    }
  };

  const handleUpdateAlertStatus = async (alertId, status) => {
    try {
      const response = await fetch(`http://localhost:3001/api/pedagogical-records/${studentId}/alerts/${alertId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      if (response.ok) {
        await fetchRecord();
      }
    } catch (error) {
      console.error('Error updating alert:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
      </div>
    );
  }

  const tabs = [
    { id: 'grades', label: 'Notes', icon: Award },
    { id: 'comments', label: 'Commentaires', icon: MessageSquare, count: record?.comments?.length || 0 },
    { id: 'sanctions', label: 'Sanctions', icon: UserX, count: record?.sanctions?.length || 0 },
    { id: 'convocations', label: 'Convocations', icon: Calendar, count: record?.convocations?.length || 0 },
    { id: 'alerts', label: 'Alertes', icon: AlertTriangle, count: record?.alerts?.filter(a => a.status !== 'resolved').length || 0 },
    { id: 'tracking', label: 'Suivi', icon: Users, count: record?.tracking?.length || 0 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-500 to-violet-600 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-bold mb-2">Carnet Pédagogique</h2>
        <p className="text-primary-100">{studentName}</p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-gray-200 p-2">
        <div className="flex gap-2 overflow-x-auto">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-primary-500 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Icon size={18} />
                {tab.label}
                {tab.count > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                    activeTab === tab.id ? 'bg-white text-primary-600' : 'bg-gray-200 text-gray-700'
                  }`}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        {/* Grades Tab */}
        {activeTab === 'grades' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Bulletin de notes</h3>
            </div>

            {grades.length === 0 ? (
              <div className="text-center py-12">
                <Award size={48} className="mx-auto mb-4 text-gray-300" />
                <p className="text-gray-500">Aucune note enregistrée</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Statistiques globales */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 border border-blue-200">
                    <div className="flex items-center gap-2 mb-2">
                      <Award className="text-blue-600" size={20} />
                      <span className="text-sm font-medium text-blue-900">Moyenne générale</span>
                    </div>
                    <p className="text-3xl font-bold text-blue-600">
                      {(grades.reduce((acc, g) => acc + (parseFloat(g.finalGrade) || 0), 0) / grades.length).toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 border border-green-200">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle className="text-green-600" size={20} />
                      <span className="text-sm font-medium text-green-900">Modules validés</span>
                    </div>
                    <p className="text-3xl font-bold text-green-600">
                      {grades.filter(g => ['A', 'B', 'C'].includes(g.letterGrade)).length} / {grades.length}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 border border-purple-200">
                    <div className="flex items-center gap-2 mb-2">
                      <TrendingUp className="text-purple-600" size={20} />
                      <span className="text-sm font-medium text-purple-900">Compétences validées</span>
                    </div>
                    <p className="text-3xl font-bold text-purple-600">
                      {grades.reduce((acc, g) => acc + (g.skillsValidated || 0), 0)}
                    </p>
                  </div>
                </div>

                {/* Liste des modules */}
                <div className="space-y-4">
                  {grades.map((grade, index) => {
                    const gradeColors = {
                      'A': 'bg-green-100 text-green-800 border-green-300',
                      'B': 'bg-blue-100 text-blue-800 border-blue-300',
                      'C': 'bg-amber-100 text-amber-800 border-amber-300',
                      'D': 'bg-orange-100 text-orange-800 border-orange-300',
                      'Echec': 'bg-red-100 text-red-800 border-red-300',
                    };

                    return (
                      <div key={index} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="font-bold text-gray-900 text-lg">{grade.moduleName || grade.moduleCode}</h4>
                              <span className={`px-3 py-1 rounded-lg text-sm font-bold border-2 ${gradeColors[grade.letterGrade] || gradeColors['Echec']}`}>
                                {grade.letterGrade}
                              </span>
                              {grade.finalGrade && (
                                <span className="text-sm text-gray-600">
                                  {parseFloat(grade.finalGrade).toFixed(2)}/20
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{grade.moduleCode} • {grade.instance}</p>
                          </div>
                        </div>

                        {/* Compétences validées */}
                        {grade.skills && Object.keys(grade.skills).length > 0 && (
                          <div className="bg-gray-50 rounded-lg p-3 mb-3">
                            <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1">
                              <BarChart3 size={14} />
                              Compétences validées ({grade.skillsValidated || 0})
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                              {Object.entries(grade.skills).map(([skillName, skillData]) => (
                                <div key={skillName} className="flex items-center gap-2">
                                  {skillData.validated ? (
                                    <CheckCircle size={14} className="text-green-600" />
                                  ) : (
                                    <X size={14} className="text-red-400" />
                                  )}
                                  <span className="text-xs text-gray-700">{skillName}</span>
                                  {skillData.value !== undefined && (
                                    <span className="text-xs text-gray-500 ml-auto">{skillData.value}</span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Détails de notation */}
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          {grade.delivery && (
                            <span>Rendu: {grade.delivery}</span>
                          )}
                          {grade.uploaded && (
                            <span>Uploadé: {grade.uploaded}</span>
                          )}
                          {grade.nbProjectDelivered && (
                            <span>Projets rendus: {grade.nbProjectDelivered}</span>
                          )}
                        </div>

                        {/* Médailles et remarques */}
                        {(grade.medal > 0 || grade.remarkable > 0) && (
                          <div className="mt-2 flex items-center gap-2">
                            {grade.medal > 0 && (
                              <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-medium">
                                🏅 Médaille
                              </span>
                            )}
                            {grade.remarkable > 0 && (
                              <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs font-medium">
                                ⭐ Remarquable
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Comments Tab */}
        {activeTab === 'comments' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Commentaires pédagogiques</h3>
              <button
                onClick={() => setShowAddComment(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
              >
                <Plus size={18} />
                Ajouter
              </button>
            </div>

            {record?.comments?.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Aucun commentaire</p>
            ) : (
              <div className="space-y-4">
                {record?.comments?.map((comment, index) => {
                  const category = COMMENT_CATEGORIES.find(c => c.id === comment.category);
                  return (
                    <div key={index} className="border border-gray-200 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${category?.color}`}>
                            {category?.label}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(comment.createdAt).toLocaleDateString('fr-FR')}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-gray-700">{comment.author}</span>
                      </div>
                      <p className="text-gray-900">{comment.content}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Sanctions Tab */}
        {activeTab === 'sanctions' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Sanctions disciplinaires</h3>
              <button
                onClick={() => setShowAddSanction(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
              >
                <Plus size={18} />
                Ajouter
              </button>
            </div>

            {record?.sanctions?.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Aucune sanction</p>
            ) : (
              <div className="space-y-4">
                {record?.sanctions?.map((sanction, index) => {
                  const type = SANCTION_TYPES.find(t => t.id === sanction.type);
                  return (
                    <div key={index} className="border border-red-200 bg-red-50 rounded-xl p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-bold text-red-900">{type?.label}</h4>
                          <p className="text-sm text-red-700">{sanction.reason}</p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          sanction.status === 'active' ? 'bg-red-200 text-red-800' : 'bg-gray-200 text-gray-700'
                        }`}>
                          {sanction.status === 'active' ? 'Active' : 'Terminée'}
                        </span>
                      </div>
                      {sanction.description && (
                        <p className="text-sm text-gray-700 mb-2">{sanction.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-gray-600">
                        <span>📅 {new Date(sanction.startDate).toLocaleDateString('fr-FR')}</span>
                        <span>Par {sanction.author}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Convocations Tab */}
        {activeTab === 'convocations' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Convocations</h3>
              <button
                onClick={() => setShowAddConvocation(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
              >
                <Plus size={18} />
                Planifier
              </button>
            </div>

            {record?.convocations?.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Aucune convocation</p>
            ) : (
              <div className="space-y-4">
                {record?.convocations?.map((convocation, index) => {
                  const type = CONVOCATION_TYPES.find(t => t.id === convocation.type);
                  const statusColors = {
                    scheduled: 'bg-blue-100 text-blue-700',
                    completed: 'bg-green-100 text-green-700',
                    cancelled: 'bg-gray-100 text-gray-700',
                    absent: 'bg-red-100 text-red-700',
                  };
                  return (
                    <div key={index} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-gray-900">{type?.label}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[convocation.status] || statusColors.scheduled}`}>
                              {convocation.status === 'scheduled' && 'Programmée'}
                              {convocation.status === 'completed' && 'Effectuée'}
                              {convocation.status === 'cancelled' && 'Annulée'}
                              {convocation.status === 'absent' && 'Absent'}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700 mb-2">{convocation.reason}</p>
                          <div className="flex items-center gap-4 text-xs text-gray-600">
                            <span className="flex items-center gap-1">
                              <Calendar size={14} />
                              {new Date(convocation.date).toLocaleDateString('fr-FR')}
                              {convocation.time && ` à ${convocation.time}`}
                            </span>
                            {convocation.location && (
                              <span>📍 {convocation.location}</span>
                            )}
                          </div>
                          {convocation.attendees && (
                            <p className="text-xs text-gray-500 mt-2">Participants: {convocation.attendees}</p>
                          )}
                          {convocation.notes && (
                            <p className="text-sm text-gray-600 mt-2 italic">{convocation.notes}</p>
                          )}
                        </div>
                        {convocation.status === 'scheduled' && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleUpdateConvocationStatus(convocation._id, 'completed')}
                              className="px-3 py-1 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 text-xs font-medium"
                            >
                              Effectuée
                            </button>
                            <button
                              onClick={() => handleUpdateConvocationStatus(convocation._id, 'cancelled')}
                              className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-xs font-medium"
                            >
                              Annuler
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Alertes et signalements</h3>
              <button
                onClick={() => setShowAddAlert(true)}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors"
              >
                <Plus size={18} />
                Créer une alerte
              </button>
            </div>

            {record?.alerts?.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Aucune alerte</p>
            ) : (
              <div className="space-y-4">
                {record?.alerts?.map((alert, index) => {
                  const type = ALERT_TYPES.find(t => t.id === alert.type);
                  const Icon = type?.icon || AlertCircle;
                  const severityColors = {
                    low: 'bg-blue-100 text-blue-700 border-blue-200',
                    medium: 'bg-amber-100 text-amber-700 border-amber-200',
                    high: 'bg-orange-100 text-orange-700 border-orange-200',
                    critical: 'bg-red-100 text-red-700 border-red-200',
                  };
                  const statusColors = {
                    open: 'bg-red-100 text-red-700',
                    in_progress: 'bg-amber-100 text-amber-700',
                    resolved: 'bg-green-100 text-green-700',
                    archived: 'bg-gray-100 text-gray-700',
                  };
                  return (
                    <div key={index} className={`border rounded-xl p-4 ${severityColors[alert.severity] || severityColors.medium}`}>
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-3 flex-1">
                          <Icon size={20} className="mt-0.5" />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-bold text-gray-900">{alert.title}</h4>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[alert.status] || statusColors.open}`}>
                                {alert.status === 'open' && 'Ouvert'}
                                {alert.status === 'in_progress' && 'En cours'}
                                {alert.status === 'resolved' && 'Résolu'}
                                {alert.status === 'archived' && 'Archivé'}
                              </span>
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-white/50">
                                {type?.label}
                              </span>
                            </div>
                            <p className="text-sm text-gray-800 mb-2">{alert.description}</p>
                            {alert.actionRequired && (
                              <div className="bg-white/50 rounded-lg p-2 mb-2">
                                <p className="text-xs font-medium text-gray-700">Action requise:</p>
                                <p className="text-xs text-gray-700">{alert.actionRequired}</p>
                              </div>
                            )}
                            <div className="flex items-center gap-3 text-xs text-gray-600 mt-2">
                              <span>Signalé par {alert.reportedBy}</span>
                              <span>•</span>
                              <span>{new Date(alert.createdAt).toLocaleDateString('fr-FR')}</span>
                            </div>
                          </div>
                        </div>
                        {alert.status !== 'resolved' && alert.status !== 'archived' && (
                          <div className="flex flex-col gap-1">
                            {alert.status === 'open' && (
                              <button
                                onClick={() => handleUpdateAlertStatus(alert._id, 'in_progress')}
                                className="px-3 py-1 bg-amber-600 text-white rounded-lg hover:bg-amber-700 text-xs font-medium whitespace-nowrap"
                              >
                                En cours
                              </button>
                            )}
                            <button
                              onClick={() => handleUpdateAlertStatus(alert._id, 'resolved')}
                              className="px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700 text-xs font-medium whitespace-nowrap"
                            >
                              Résoudre
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tracking Tab */}
        {activeTab === 'tracking' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Suivi individualisé</h3>
              <button
                onClick={() => setShowAddTracking(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
              >
                <Plus size={18} />
                Ajouter
              </button>
            </div>

            {record?.tracking?.length === 0 ? (
              <p className="text-center text-gray-500 py-8">Aucun suivi enregistré</p>
            ) : (
              <div className="space-y-4">
                {record?.tracking?.map((track, index) => {
                  const type = TRACKING_TYPES.find(t => t.id === track.type);
                  return (
                    <div key={index} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all bg-gradient-to-r from-blue-50 to-purple-50">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="px-2 py-1 bg-primary-100 text-primary-700 rounded-lg text-xs font-medium">
                              {type?.label}
                            </span>
                            <span className="text-xs text-gray-500">
                              {new Date(track.date).toLocaleDateString('fr-FR')}
                            </span>
                            {track.duration && (
                              <span className="text-xs text-gray-500">• {track.duration}</span>
                            )}
                          </div>
                          <p className="text-sm text-gray-800 mb-2">{track.description}</p>

                          {track.participants && (
                            <div className="flex items-center gap-2 mb-2">
                              <Users size={14} className="text-gray-500" />
                              <span className="text-xs text-gray-600">{track.participants}</span>
                            </div>
                          )}

                          {track.outcomes && (
                            <div className="bg-white/70 rounded-lg p-3 mb-2">
                              <p className="text-xs font-medium text-gray-700 mb-1">Points clés:</p>
                              <p className="text-xs text-gray-700">{track.outcomes}</p>
                            </div>
                          )}

                          {track.nextSteps && (
                            <div className="bg-emerald-50 rounded-lg p-3">
                              <p className="text-xs font-medium text-emerald-800 mb-1 flex items-center gap-1">
                                <CheckCircle size={14} />
                                Prochaines étapes:
                              </p>
                              <p className="text-xs text-emerald-700">{track.nextSteps}</p>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-xs text-gray-500 mt-3">
                            <span>Par {track.recordedBy}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      <AddCommentModal
        isOpen={showAddComment}
        onClose={() => setShowAddComment(false)}
        onAdd={handleAddComment}
        studentId={studentId}
      />
      <AddSanctionModal
        isOpen={showAddSanction}
        onClose={() => setShowAddSanction(false)}
        onAdd={handleAddSanction}
      />
      <AddConvocationModal
        isOpen={showAddConvocation}
        onClose={() => setShowAddConvocation(false)}
        onAdd={handleAddConvocation}
      />
      <AddAlertModal
        isOpen={showAddAlert}
        onClose={() => setShowAddAlert(false)}
        onAdd={handleAddAlert}
      />
      <AddTrackingModal
        isOpen={showAddTracking}
        onClose={() => setShowAddTracking(false)}
        onAdd={handleAddTracking}
      />
    </div>
  );
}
