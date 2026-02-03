import React, { useState, useEffect } from 'react';
import {
  Gavel,
  Calendar,
  Plus,
  X,
  Search,
  Eye,
  User,
  MapPin,
  AlertTriangle,
  AlertOctagon,
  FileText,
  RefreshCw,
  Clock,
  CheckCircle,
  Send,
  Users,
  MessageSquare,
  Scale,
  Play,
  ChevronRight,
  Mail,
  Phone,
  History,
  XCircle,
  ClipboardCheck
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import apiService from '../services/apiService';

const COUNCIL_STATUS = {
  incident_reported: { label: 'Incident signalé', color: 'bg-red-100 text-red-700', step: 1 },
  scheduled: { label: 'Planifié', color: 'bg-blue-100 text-blue-700', step: 2 },
  convocations_sent: { label: 'Convocations envoyées', color: 'bg-purple-100 text-purple-700', step: 3 },
  in_progress: { label: 'En cours', color: 'bg-amber-100 text-amber-700', step: 4 },
  deliberation: { label: 'Délibération', color: 'bg-orange-100 text-orange-700', step: 5 },
  decided: { label: 'Décision prise', color: 'bg-green-100 text-green-700', step: 6 },
  appealed: { label: 'Appel en cours', color: 'bg-violet-100 text-violet-700', step: 7 },
  closed: { label: 'Clôturé', color: 'bg-gray-100 text-gray-700', step: 8 },
};

const INCIDENT_CATEGORIES = [
  { id: 'violence', label: 'Violence', color: 'text-red-600' },
  { id: 'cheating', label: 'Fraude/Tricherie', color: 'text-orange-600' },
  { id: 'harassment', label: 'Harcèlement', color: 'text-red-600' },
  { id: 'theft', label: 'Vol', color: 'text-amber-600' },
  { id: 'insubordination', label: 'Insubordination', color: 'text-purple-600' },
  { id: 'absence', label: 'Absences répétées', color: 'text-blue-600' },
  { id: 'misconduct', label: 'Mauvaise conduite', color: 'text-gray-600' },
  { id: 'other', label: 'Autre', color: 'text-gray-600' },
];

const DECISION_TYPES = [
  { id: 'no_action', label: 'Sans suite', color: 'bg-gray-100 text-gray-700' },
  { id: 'warning', label: 'Avertissement', color: 'bg-amber-100 text-amber-700' },
  { id: 'blame', label: 'Blâme', color: 'bg-orange-100 text-orange-700' },
  { id: 'temporary_exclusion', label: 'Exclusion temporaire', color: 'bg-red-100 text-red-700' },
  { id: 'definitive_exclusion', label: 'Exclusion définitive', color: 'bg-red-200 text-red-800' },
  { id: 'tig', label: 'TIG', color: 'bg-blue-100 text-blue-700' },
  { id: 'other', label: 'Autre sanction', color: 'bg-gray-100 text-gray-700' },
];

function CreateIncidentModal({ isOpen, onClose, onCreate, students }) {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    studentId: '',
    category: 'misconduct',
    date: new Date().toISOString().split('T')[0],
    description: '',
    location: '',
    witnesses: '',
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
      incident: {
        date: formData.date,
        description: formData.description,
        location: formData.location,
        witnesses: formData.witnesses.split(',').map(w => w.trim()).filter(Boolean),
        category: formData.category,
        reportedBy: user?.name || user?.email,
        reportedById: user?.id,
      },
      student: selectedStudent ? {
        studentId: selectedStudent._id,
        matricule: selectedStudent.matricule,
        name: `${selectedStudent.firstName} ${selectedStudent.lastName}`,
        email: selectedStudent.email,
        phone: selectedStudent.phone,
        program: selectedStudent.program,
        promotion: selectedStudent.promotionName,
      } : null,
    });

    setFormData({
      studentId: '',
      category: 'misconduct',
      date: new Date().toISOString().split('T')[0],
      description: '',
      location: '',
      witnesses: '',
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
          <h3 className="text-xl font-bold text-gray-900">Signaler un incident</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Student Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Étudiant concerné *</label>
            {selectedStudent ? (
              <div className="flex items-center justify-between bg-red-50 rounded-xl p-3 border border-red-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                    <User size={18} className="text-red-600" />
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
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Catégorie *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
                required
              >
                {INCIDENT_CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date de l'incident *</label>
              <input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description de l'incident *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
              rows="4"
              placeholder="Décrivez les faits en détail..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lieu</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
              placeholder="Ex: Salle de cours B102"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Témoins (séparés par des virgules)</label>
            <input
              type="text"
              value={formData.witnesses}
              onChange={(e) => setFormData({ ...formData, witnesses: e.target.value })}
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
              placeholder="Ex: Jean Dupont, Marie Martin"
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
              disabled={submitting}
              className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Création...' : 'Signaler l\'incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CouncilDetailModal({ isOpen, onClose, council, onUpdate }) {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('incident');
  const [scheduleForm, setScheduleForm] = useState({
    scheduledDate: '',
    startTime: '14:00',
    location: '',
  });
  const [deliberationForm, setDeliberationForm] = useState({
    studentStatement: '',
    parentStatement: '',
    discussionSummary: '',
    mitigatingFactors: [],
    aggravatingFactors: [],
  });
  const [decisionForm, setDecisionForm] = useState({
    type: '',
    details: '',
    duration: '',
    tigHours: '',
    conditions: [],
    effectiveDate: new Date().toISOString().split('T')[0],
  });
  const [newFactor, setNewFactor] = useState({ type: 'mitigating', value: '' });
  const [newCondition, setNewCondition] = useState('');

  if (!isOpen || !council) return null;

  const status = COUNCIL_STATUS[council.status] || COUNCIL_STATUS.incident_reported;
  const category = INCIDENT_CATEGORIES.find(c => c.id === council.incident?.category);

  const handleSchedule = async () => {
    try {
      await apiService.scheduleDisciplinaryCouncil(council._id, scheduleForm);
      onUpdate();
    } catch (error) {
      console.error('Error scheduling council:', error);
    }
  };

  const handleStart = async () => {
    try {
      await apiService.startDisciplinaryCouncil(council._id);
      onUpdate();
    } catch (error) {
      console.error('Error starting council:', error);
    }
  };

  const handleSaveDeliberation = async () => {
    try {
      await apiService.recordDisciplinaryDeliberation(council._id, deliberationForm);
      onUpdate();
    } catch (error) {
      console.error('Error saving deliberation:', error);
    }
  };

  const handleRecordDecision = async () => {
    if (!decisionForm.type) return;
    try {
      await apiService.recordDisciplinaryDecision(council._id, decisionForm);
      onUpdate();
    } catch (error) {
      console.error('Error recording decision:', error);
    }
  };

  const addFactor = () => {
    if (newFactor.value.trim()) {
      const key = newFactor.type === 'mitigating' ? 'mitigatingFactors' : 'aggravatingFactors';
      setDeliberationForm({
        ...deliberationForm,
        [key]: [...deliberationForm[key], newFactor.value.trim()],
      });
      setNewFactor({ ...newFactor, value: '' });
    }
  };

  const addCondition = () => {
    if (newCondition.trim()) {
      setDecisionForm({
        ...decisionForm,
        conditions: [...decisionForm.conditions, newCondition.trim()],
      });
      setNewCondition('');
    }
  };

  // Workflow steps
  const steps = [
    { id: 'incident_reported', label: 'Incident' },
    { id: 'scheduled', label: 'Planifié' },
    { id: 'convocations_sent', label: 'Convocations' },
    { id: 'in_progress', label: 'Session' },
    { id: 'deliberation', label: 'Délibération' },
    { id: 'decided', label: 'Décision' },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === council.status);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl max-w-5xl w-full mx-4 max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-red-100 rounded-xl">
                <Gavel size={28} className="text-red-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Conseil de Discipline</h3>
                <p className="text-gray-500">{council.sessionCode}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${status.color}`}>
                {status.label}
              </span>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X size={20} />
            </button>
          </div>

          {/* Workflow Progress */}
          <div className="flex items-center gap-2 mt-6">
            {steps.map((step, index) => {
              const isCompleted = index < currentStepIndex;
              const isCurrent = index === currentStepIndex;
              return (
                <React.Fragment key={step.id}>
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                    isCompleted ? 'bg-green-100 text-green-700' :
                    isCurrent ? 'bg-amber-100 text-amber-700' :
                    'bg-gray-100 text-gray-500'
                  }`}>
                    {isCompleted ? <CheckCircle size={14} /> : <Clock size={14} />}
                    {step.label}
                  </div>
                  {index < steps.length - 1 && (
                    <ChevronRight size={16} className="text-gray-300" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-6">
          {['incident', 'student', 'deliberation', 'decision'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-red-500 text-red-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'incident' ? 'Incident' :
               tab === 'student' ? 'Étudiant' :
               tab === 'deliberation' ? 'Délibération' : 'Décision'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* Incident Tab */}
          {activeTab === 'incident' && council.incident && (
            <div className="space-y-6">
              <div className="bg-red-50 rounded-xl p-4 border border-red-200">
                <div className="flex items-center gap-2 mb-2">
                  <AlertOctagon size={20} className="text-red-600" />
                  <span className={`font-semibold ${category?.color || 'text-gray-600'}`}>
                    {category?.label || 'Incident'}
                  </span>
                </div>
                <p className="text-gray-800">{council.incident.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-600 mb-1">Date de l'incident</p>
                  <p className="font-medium text-gray-900">
                    {new Date(council.incident.date).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-600 mb-1">Lieu</p>
                  <p className="font-medium text-gray-900">{council.incident.location || '-'}</p>
                </div>
              </div>

              {council.incident.witnesses && council.incident.witnesses.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Témoins</h4>
                  <div className="flex flex-wrap gap-2">
                    {council.incident.witnesses.map((witness, i) => (
                      <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                        {witness}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-sm text-gray-500">
                Signalé par {council.incident.reportedBy} le {new Date(council.createdAt).toLocaleDateString('fr-FR')}
              </div>

              {/* Schedule Form */}
              {council.status === 'incident_reported' && (
                <div className="border-t border-gray-200 pt-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Planifier le conseil</h4>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                      <input
                        type="date"
                        value={scheduleForm.scheduledDate}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, scheduledDate: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Heure</label>
                      <input
                        type="time"
                        value={scheduleForm.startTime}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Lieu</label>
                      <input
                        type="text"
                        value={scheduleForm.location}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500"
                        placeholder="Salle du conseil"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleSchedule}
                    disabled={!scheduleForm.scheduledDate}
                    className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    Planifier le conseil
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Student Tab */}
          {activeTab === 'student' && council.student && (
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
                  <User size={32} className="text-red-600" />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-900">{council.student.name}</h4>
                  <p className="text-gray-500">{council.student.matricule}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-600 mb-1">Programme</p>
                  <p className="font-medium text-gray-900">{council.student.program || '-'}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-600 mb-1">Promotion</p>
                  <p className="font-medium text-gray-900">{council.student.promotion || '-'}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                    <Mail size={14} /> Email
                  </p>
                  <p className="font-medium text-gray-900">{council.student.email || '-'}</p>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                    <Phone size={14} /> Téléphone
                  </p>
                  <p className="font-medium text-gray-900">{council.student.phone || '-'}</p>
                </div>
              </div>

              {/* Convocations */}
              {council.convocations && council.convocations.length > 0 && (
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Convocations</h4>
                  <div className="space-y-2">
                    {council.convocations.map((conv, i) => (
                      <div key={i} className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
                        <div>
                          <p className="font-medium text-gray-900">{conv.name}</p>
                          <p className="text-xs text-gray-500">{conv.type} • {conv.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {conv.attended !== undefined && (
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              conv.attended ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                            }`}>
                              {conv.attended ? 'Présent' : 'Absent'}
                            </span>
                          )}
                          {conv.confirmed && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                              Confirmé
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Deliberation Tab */}
          {activeTab === 'deliberation' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Déclaration de l'étudiant</label>
                <textarea
                  value={deliberationForm.studentStatement || council.deliberation?.studentStatement || ''}
                  onChange={(e) => setDeliberationForm({ ...deliberationForm, studentStatement: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
                  rows="3"
                  placeholder="Ce que l'étudiant a déclaré..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Déclaration des parents (si présents)</label>
                <textarea
                  value={deliberationForm.parentStatement || council.deliberation?.parentStatement || ''}
                  onChange={(e) => setDeliberationForm({ ...deliberationForm, parentStatement: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
                  rows="3"
                  placeholder="Ce que les parents ont déclaré..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Résumé des discussions</label>
                <textarea
                  value={deliberationForm.discussionSummary || council.deliberation?.discussionSummary || ''}
                  onChange={(e) => setDeliberationForm({ ...deliberationForm, discussionSummary: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
                  rows="4"
                  placeholder="Points principaux de la discussion..."
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                {/* Mitigating Factors */}
                <div>
                  <label className="block text-sm font-medium text-green-700 mb-2">Circonstances atténuantes</label>
                  <div className="space-y-2 mb-2">
                    {(deliberationForm.mitigatingFactors.length > 0 ? deliberationForm.mitigatingFactors : council.deliberation?.mitigatingFactors || []).map((factor, i) => (
                      <div key={i} className="flex items-center justify-between bg-green-50 rounded-lg p-2 text-sm">
                        <span className="text-green-800">{factor}</span>
                        <button
                          onClick={() => setDeliberationForm({
                            ...deliberationForm,
                            mitigatingFactors: deliberationForm.mitigatingFactors.filter((_, idx) => idx !== i)
                          })}
                          className="text-green-600 hover:text-green-800"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Aggravating Factors */}
                <div>
                  <label className="block text-sm font-medium text-red-700 mb-2">Circonstances aggravantes</label>
                  <div className="space-y-2 mb-2">
                    {(deliberationForm.aggravatingFactors.length > 0 ? deliberationForm.aggravatingFactors : council.deliberation?.aggravatingFactors || []).map((factor, i) => (
                      <div key={i} className="flex items-center justify-between bg-red-50 rounded-lg p-2 text-sm">
                        <span className="text-red-800">{factor}</span>
                        <button
                          onClick={() => setDeliberationForm({
                            ...deliberationForm,
                            aggravatingFactors: deliberationForm.aggravatingFactors.filter((_, idx) => idx !== i)
                          })}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Add factor */}
              <div className="flex gap-2">
                <select
                  value={newFactor.type}
                  onChange={(e) => setNewFactor({ ...newFactor, type: e.target.value })}
                  className="px-3 py-2 border border-gray-200 rounded-lg"
                >
                  <option value="mitigating">Atténuante</option>
                  <option value="aggravating">Aggravante</option>
                </select>
                <input
                  type="text"
                  value={newFactor.value}
                  onChange={(e) => setNewFactor({ ...newFactor, value: e.target.value })}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500"
                  placeholder="Ajouter une circonstance..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFactor())}
                />
                <button
                  onClick={addFactor}
                  className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                >
                  <Plus size={18} />
                </button>
              </div>

              {(council.status === 'in_progress' || council.status === 'deliberation') && (
                <button
                  onClick={handleSaveDeliberation}
                  className="px-4 py-2 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-colors"
                >
                  Enregistrer la délibération
                </button>
              )}
            </div>
          )}

          {/* Decision Tab */}
          {activeTab === 'decision' && (
            <div className="space-y-6">
              {council.decision?.type ? (
                // Show existing decision
                <div className="bg-gray-50 rounded-xl p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Décision rendue</h4>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Sanction</p>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        DECISION_TYPES.find(d => d.id === council.decision.type)?.color || 'bg-gray-100 text-gray-700'
                      }`}>
                        {DECISION_TYPES.find(d => d.id === council.decision.type)?.label || council.decision.type}
                      </span>
                    </div>
                    {council.decision.details && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Détails</p>
                        <p className="text-gray-900">{council.decision.details}</p>
                      </div>
                    )}
                    {council.decision.duration && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Durée</p>
                        <p className="text-gray-900">{council.decision.duration}</p>
                      </div>
                    )}
                    {council.decision.tigHours && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Heures de TIG</p>
                        <p className="text-gray-900">{council.decision.tigHours}h</p>
                      </div>
                    )}
                    {council.decision.conditions && council.decision.conditions.length > 0 && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Conditions</p>
                        <ul className="list-disc list-inside text-gray-900">
                          {council.decision.conditions.map((cond, i) => (
                            <li key={i}>{cond}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {council.decision.votingResult && (
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-green-700">Pour: {council.decision.votingResult.for}</span>
                        <span className="text-red-700">Contre: {council.decision.votingResult.against}</span>
                        <span className="text-gray-500">Abstentions: {council.decision.votingResult.abstain}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // Decision form
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Type de décision *</label>
                    <div className="grid grid-cols-3 gap-2">
                      {DECISION_TYPES.map(decision => (
                        <button
                          key={decision.id}
                          type="button"
                          onClick={() => setDecisionForm({ ...decisionForm, type: decision.id })}
                          className={`p-3 rounded-xl border text-left transition-all ${
                            decisionForm.type === decision.id
                              ? 'border-red-500 bg-red-50'
                              : 'border-gray-200 hover:border-gray-300 bg-white'
                          }`}
                        >
                          <span className={`text-sm font-medium ${
                            decisionForm.type === decision.id ? 'text-red-700' : 'text-gray-700'
                          }`}>
                            {decision.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Détails de la décision</label>
                    <textarea
                      value={decisionForm.details}
                      onChange={(e) => setDecisionForm({ ...decisionForm, details: e.target.value })}
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
                      rows="3"
                      placeholder="Motivation de la décision..."
                    />
                  </div>

                  {decisionForm.type === 'temporary_exclusion' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Durée de l'exclusion</label>
                      <input
                        type="text"
                        value={decisionForm.duration}
                        onChange={(e) => setDecisionForm({ ...decisionForm, duration: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
                        placeholder="Ex: 3 jours, 1 semaine"
                      />
                    </div>
                  )}

                  {decisionForm.type === 'tig' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Heures de TIG</label>
                      <input
                        type="number"
                        min="1"
                        value={decisionForm.tigHours}
                        onChange={(e) => setDecisionForm({ ...decisionForm, tigHours: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
                        placeholder="Nombre d'heures"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Conditions (optionnel)</label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={newCondition}
                        onChange={(e) => setNewCondition(e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500"
                        placeholder="Ajouter une condition..."
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCondition())}
                      />
                      <button
                        type="button"
                        onClick={addCondition}
                        className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                      >
                        <Plus size={18} />
                      </button>
                    </div>
                    {decisionForm.conditions.length > 0 && (
                      <ul className="space-y-1">
                        {decisionForm.conditions.map((cond, i) => (
                          <li key={i} className="flex items-center justify-between bg-gray-50 rounded-lg p-2 text-sm">
                            <span>{cond}</span>
                            <button
                              onClick={() => setDecisionForm({
                                ...decisionForm,
                                conditions: decisionForm.conditions.filter((_, idx) => idx !== i)
                              })}
                              className="text-gray-400 hover:text-red-500"
                            >
                              <X size={14} />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date d'effet</label>
                    <input
                      type="date"
                      value={decisionForm.effectiveDate}
                      onChange={(e) => setDecisionForm({ ...decisionForm, effectiveDate: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
                    />
                  </div>

                  {council.status === 'deliberation' && (
                    <button
                      onClick={handleRecordDecision}
                      disabled={!decisionForm.type}
                      className="w-full px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors disabled:opacity-50"
                    >
                      Enregistrer la décision
                    </button>
                  )}
                </>
              )}

              {/* Appeal section */}
              {council.appeal?.requested && (
                <div className="border-t border-gray-200 pt-6">
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <History size={18} />
                    Appel
                  </h4>
                  <div className="bg-violet-50 rounded-xl p-4 border border-violet-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-violet-800">
                        Statut: {council.appeal.outcome === 'pending' ? 'En attente' :
                                council.appeal.outcome === 'upheld' ? 'Maintenue' :
                                council.appeal.outcome === 'modified' ? 'Modifiée' : 'Annulée'}
                      </span>
                      <span className="text-xs text-violet-600">
                        {new Date(council.appeal.requestDate).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    {council.appeal.reason && (
                      <p className="text-sm text-violet-700">{council.appeal.reason}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-200 flex justify-between">
          <div>
            {(council.status === 'scheduled' || council.status === 'convocations_sent') && (
              <button
                onClick={handleStart}
                className="px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors flex items-center gap-2"
              >
                <Play size={18} />
                Démarrer la session
              </button>
            )}
          </div>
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

export default function DisciplinaryCouncils() {
  const [councils, setCouncils] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCouncil, setSelectedCouncil] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchCouncils();
    fetchStudents();
  }, []);

  const fetchCouncils = async () => {
    setLoading(true);
    try {
      const data = await apiService.getDisciplinaryCouncils();
      setCouncils(data.councils || []);
    } catch (error) {
      console.error('Error fetching councils:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStudents = async () => {
    try {
      const data = await apiService.getStudents();
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleCreateIncident = async (data) => {
    try {
      await apiService.createDisciplinaryCouncil(data);
      fetchCouncils();
    } catch (error) {
      console.error('Error creating incident:', error);
    }
  };

  const filteredCouncils = councils.filter(council => {
    const matchesSearch = !searchQuery ||
      council.sessionCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      council.student?.name?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || council.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500 border-t-transparent"></div>
      </div>
    );
  }

  const stats = {
    total: councils.length,
    pending: councils.filter(c => ['incident_reported', 'scheduled', 'convocations_sent'].includes(c.status)).length,
    inProgress: councils.filter(c => ['in_progress', 'deliberation'].includes(c.status)).length,
    decided: councils.filter(c => ['decided', 'closed'].includes(c.status)).length,
    appealed: councils.filter(c => c.status === 'appealed').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Conseils de Discipline</h1>
          <p className="text-gray-500 mt-1">Gestion des incidents et procédures disciplinaires</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchCouncils}
            className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <RefreshCw size={18} />
            Actualiser
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
          >
            <Plus size={18} />
            Signaler un incident
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4">
        <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Gavel size={20} />
            <span className="text-sm font-medium opacity-90">Total Dossiers</span>
          </div>
          <p className="text-3xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <AlertOctagon size={18} className="text-orange-500" />
            <span className="text-sm font-medium text-gray-600">En attente</span>
          </div>
          <p className="text-3xl font-bold text-orange-600">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <Play size={18} className="text-amber-500" />
            <span className="text-sm font-medium text-gray-600">En cours</span>
          </div>
          <p className="text-3xl font-bold text-amber-600">{stats.inProgress}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle size={18} className="text-green-500" />
            <span className="text-sm font-medium text-gray-600">Décidés</span>
          </div>
          <p className="text-3xl font-bold text-green-600">{stats.decided}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <History size={18} className="text-violet-500" />
            <span className="text-sm font-medium text-gray-600">En appel</span>
          </div>
          <p className="text-3xl font-bold text-violet-600">{stats.appealed}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher par code ou étudiant..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-500"
          >
            <option value="all">Tous les statuts</option>
            <option value="incident_reported">Incident signalé</option>
            <option value="scheduled">Planifié</option>
            <option value="convocations_sent">Convocations envoyées</option>
            <option value="in_progress">En cours</option>
            <option value="deliberation">Délibération</option>
            <option value="decided">Décision prise</option>
            <option value="appealed">En appel</option>
            <option value="closed">Clôturé</option>
          </select>
        </div>
      </div>

      {/* Councils List */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {filteredCouncils.length === 0 ? (
          <div className="text-center py-12">
            <Gavel size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">Aucun conseil de discipline</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
            >
              Signaler un incident
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Dossier</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Étudiant</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Incident</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Date conseil</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Statut</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCouncils.map((council, index) => {
                const status = COUNCIL_STATUS[council.status] || COUNCIL_STATUS.incident_reported;
                const category = INCIDENT_CATEGORIES.find(c => c.id === council.incident?.category);
                return (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-medium text-gray-900">{council.sessionCode}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(council.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                          <User size={16} className="text-red-600" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{council.student?.name}</p>
                          <p className="text-xs text-gray-500">{council.student?.matricule}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`font-medium ${category?.color || 'text-gray-600'}`}>
                        {category?.label || 'Incident'}
                      </span>
                      <p className="text-xs text-gray-500 truncate max-w-xs">
                        {council.incident?.description}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      {council.scheduledDate ? (
                        <p className="text-sm text-gray-900">
                          {new Date(council.scheduledDate).toLocaleDateString('fr-FR')}
                        </p>
                      ) : (
                        <span className="text-gray-400 text-xs">Non planifié</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedCouncil(council)}
                        className="px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm font-medium inline-flex items-center gap-1"
                      >
                        <Eye size={14} />
                        Gérer
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      <CreateIncidentModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateIncident}
        students={students}
      />

      <CouncilDetailModal
        isOpen={!!selectedCouncil}
        onClose={() => setSelectedCouncil(null)}
        council={selectedCouncil}
        onUpdate={() => {
          fetchCouncils();
          if (selectedCouncil) {
            const updated = councils.find(c => c._id === selectedCouncil._id);
            if (updated) setSelectedCouncil(updated);
          }
        }}
      />
    </div>
  );
}
