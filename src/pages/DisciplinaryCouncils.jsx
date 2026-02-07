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
import { LoadingSpinner } from '../components/ui';

const COUNCIL_STATUS = {
  incident_reported: { label: 'Incident signale', color: 'bg-red-500/10 text-red-600', step: 1 },
  scheduled: { label: 'Planifie', color: 'bg-primary-500/10 text-primary-600', step: 2 },
  convocations_sent: { label: 'Convocations envoyees', color: 'bg-purple-500/10 text-purple-600', step: 3 },
  in_progress: { label: 'En cours', color: 'bg-amber-500/10 text-amber-600', step: 4 },
  deliberation: { label: 'Deliberation', color: 'bg-orange-500/10 text-orange-600', step: 5 },
  decided: { label: 'Decision prise', color: 'bg-green-500/10 text-green-600', step: 6 },
  appealed: { label: 'Appel en cours', color: 'bg-violet-500/10 text-violet-600', step: 7 },
  closed: { label: 'Cloture', color: 'bg-gray-500/10 text-gray-600', step: 8 },
};

const INCIDENT_CATEGORIES = [
  { id: 'violence', label: 'Violence', color: 'text-red-600' },
  { id: 'cheating', label: 'Fraude/Tricherie', color: 'text-orange-600' },
  { id: 'harassment', label: 'Harcelement', color: 'text-red-600' },
  { id: 'theft', label: 'Vol', color: 'text-amber-600' },
  { id: 'insubordination', label: 'Insubordination', color: 'text-purple-600' },
  { id: 'absence', label: 'Absences repetees', color: 'text-primary-600' },
  { id: 'misconduct', label: 'Mauvaise conduite', color: 'text-gray-600' },
  { id: 'other', label: 'Autre', color: 'text-gray-600' },
];

const DECISION_TYPES = [
  { id: 'no_action', label: 'Sans suite', color: 'bg-gray-500/10 text-gray-600' },
  { id: 'warning', label: 'Avertissement', color: 'bg-amber-500/10 text-amber-600' },
  { id: 'blame', label: 'Blame', color: 'bg-orange-500/10 text-orange-600' },
  { id: 'temporary_exclusion', label: 'Exclusion temporaire', color: 'bg-red-500/10 text-red-600' },
  { id: 'definitive_exclusion', label: 'Exclusion definitive', color: 'bg-red-500/20 text-red-700' },
  { id: 'tig', label: 'TIG', color: 'bg-primary-500/10 text-primary-600' },
  { id: 'other', label: 'Autre sanction', color: 'bg-gray-500/10 text-gray-600' },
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
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50">
      <div className="bg-white border border-gray-100 rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Signaler un incident</h3>
          <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700">
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>
        <div className="p-5">

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Student Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Etudiant concerne *</label>
            {selectedStudent ? (
              <div className="flex items-center justify-between py-3 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <User size={14} strokeWidth={1.5} className="text-red-600" />
                  <div>
                    <p className="font-medium text-gray-900">{selectedStudent.firstName} {selectedStudent.lastName}</p>
                    <p className="text-xs text-gray-500">{selectedStudent.matricule} - {selectedStudent.promotionName}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, studentId: '' })}
                  className="text-sm text-gray-500 hover:text-red-500"
                >
                  <X size={14} strokeWidth={1.5} />
                </button>
              </div>
            ) : (
              <div>
                <div className="relative mb-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="input w-full pl-10"
                    placeholder="Rechercher un etudiant..."
                  />
                </div>
                <div className="max-h-48 overflow-y-auto">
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
                        className="w-full flex items-center gap-3 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left"
                      >
                        <User size={14} strokeWidth={1.5} className="text-gray-600" />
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
              <label className="block text-sm font-medium text-gray-700 mb-2">Categorie *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="input w-full"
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
                className="input w-full"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description de l'incident *</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="input w-full"
              rows="4"
              placeholder="Decrivez les faits en detail..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Lieu</label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="input w-full"
              placeholder="Ex: Salle de cours B102"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Temoins (separes par des virgules)</label>
            <input
              type="text"
              value={formData.witnesses}
              onChange={(e) => setFormData({ ...formData, witnesses: e.target.value })}
              className="input w-full"
              placeholder="Ex: Jean Dupont, Marie Martin"
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <button
              type="button"
              onClick={onClose}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="text-sm text-primary-600 hover:text-primary-700 disabled:opacity-50"
            >
              {submitting ? 'Creation...' : 'Signaler l\'incident'}
            </button>
          </div>
        </form>
        </div>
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
    { id: 'scheduled', label: 'Planifie' },
    { id: 'convocations_sent', label: 'Convocations' },
    { id: 'in_progress', label: 'Session' },
    { id: 'deliberation', label: 'Deliberation' },
    { id: 'decided', label: 'Decision' },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === council.status);

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50">
      <div className="bg-white border border-gray-100 rounded-lg max-w-5xl w-full mx-4 max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Gavel size={14} strokeWidth={1.5} className="text-primary-600" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Conseil de Discipline</h3>
                <p className="text-sm text-gray-500">{council.sessionCode}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${status.color}`}>
                {status.label}
              </span>
            </div>
            <button onClick={onClose} className="text-sm text-gray-500 hover:text-gray-700">
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>

          {/* Workflow Progress */}
          <div className="flex items-center gap-2 mt-4">
            {steps.map((step, index) => {
              const isCompleted = index < currentStepIndex;
              const isCurrent = index === currentStepIndex;
              return (
                <React.Fragment key={step.id}>
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium ${
                    isCompleted ? 'text-green-600' :
                    isCurrent ? 'text-amber-600' :
                    'text-gray-500'
                  }`}>
                    {isCompleted ? <CheckCircle size={14} strokeWidth={1.5} /> : <Clock size={14} strokeWidth={1.5} />}
                    {step.label}
                  </div>
                  {index < steps.length - 1 && (
                    <ChevronRight size={14} strokeWidth={1.5} className="text-gray-300" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex px-5 border-b border-gray-100">
          {['incident', 'student', 'deliberation', 'decision'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'incident' ? 'Incident' :
               tab === 'student' ? 'Etudiant' :
               tab === 'deliberation' ? 'Deliberation' : 'Decision'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* Incident Tab */}
          {activeTab === 'incident' && council.incident && (
            <div className="space-y-4">
              <div className="py-4 border-b border-gray-100">
                <div className="flex items-center gap-2 mb-2">
                  <AlertOctagon size={14} strokeWidth={1.5} className="text-red-600" />
                  <span className={`font-medium ${category?.color || 'text-gray-600'}`}>
                    {category?.label || 'Incident'}
                  </span>
                </div>
                <p className="text-gray-800">{council.incident.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="py-4 border-b border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Date de l'incident</p>
                  <p className="font-medium text-gray-900">
                    {new Date(council.incident.date).toLocaleDateString('fr-FR')}
                  </p>
                </div>
                <div className="py-4 border-b border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Lieu</p>
                  <p className="font-medium text-gray-900">{council.incident.location || '-'}</p>
                </div>
              </div>

              {council.incident.witnesses && council.incident.witnesses.length > 0 && (
                <div className="py-4 border-b border-gray-100">
                  <h4 className="font-medium text-gray-900 mb-2">Temoins</h4>
                  <div className="flex flex-wrap gap-2">
                    {council.incident.witnesses.map((witness, i) => (
                      <span key={i} className="text-sm text-gray-700">
                        {witness}{i < council.incident.witnesses.length - 1 ? ',' : ''}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="text-sm text-gray-500">
                Signale par {council.incident.reportedBy} le {new Date(council.createdAt).toLocaleDateString('fr-FR')}
              </div>

              {/* Schedule Form */}
              {council.status === 'incident_reported' && (
                <div className="py-4 border-b border-gray-100">
                  <h4 className="font-medium text-gray-900 mb-4">Planifier le conseil</h4>
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                      <input
                        type="date"
                        value={scheduleForm.scheduledDate}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, scheduledDate: e.target.value })}
                        className="input w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Heure</label>
                      <input
                        type="time"
                        value={scheduleForm.startTime}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                        className="input w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Lieu</label>
                      <input
                        type="text"
                        value={scheduleForm.location}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })}
                        className="input w-full"
                        placeholder="Salle du conseil"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleSchedule}
                    disabled={!scheduleForm.scheduledDate}
                    className="text-sm text-primary-600 hover:text-primary-700 disabled:opacity-50"
                  >
                    Planifier le conseil
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Student Tab */}
          {activeTab === 'student' && council.student && (
            <div className="space-y-4">
              <div className="flex items-center gap-4 py-4 border-b border-gray-100">
                <User size={14} strokeWidth={1.5} className="text-primary-600" />
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">{council.student.name}</h4>
                  <p className="text-sm text-gray-500">{council.student.matricule}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="py-4 border-b border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Programme</p>
                  <p className="font-medium text-gray-900">{council.student.program || '-'}</p>
                </div>
                <div className="py-4 border-b border-gray-100">
                  <p className="text-sm text-gray-600 mb-1">Promotion</p>
                  <p className="font-medium text-gray-900">{council.student.promotion || '-'}</p>
                </div>
                <div className="py-4 border-b border-gray-100">
                  <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                    <Mail size={14} strokeWidth={1.5} /> Email
                  </p>
                  <p className="font-medium text-gray-900">{council.student.email || '-'}</p>
                </div>
                <div className="py-4 border-b border-gray-100">
                  <p className="text-sm text-gray-600 mb-1 flex items-center gap-1">
                    <Phone size={14} strokeWidth={1.5} /> Telephone
                  </p>
                  <p className="font-medium text-gray-900">{council.student.phone || '-'}</p>
                </div>
              </div>

              {/* Convocations */}
              {council.convocations && council.convocations.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Convocations</h4>
                  <div>
                    {council.convocations.map((conv, i) => (
                      <div key={i} className="flex items-center justify-between py-4 border-b border-gray-100">
                        <div>
                          <p className="font-medium text-gray-900">{conv.name}</p>
                          <p className="text-xs text-gray-500">{conv.type} - {conv.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {conv.attended !== undefined && (
                            <span className={`text-xs font-medium ${
                              conv.attended ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {conv.attended ? 'Present' : 'Absent'}
                            </span>
                          )}
                          {conv.confirmed && (
                            <span className="text-xs font-medium text-primary-600">
                              Confirme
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
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Declaration de l'etudiant</label>
                <textarea
                  value={deliberationForm.studentStatement || council.deliberation?.studentStatement || ''}
                  onChange={(e) => setDeliberationForm({ ...deliberationForm, studentStatement: e.target.value })}
                  className="input w-full"
                  rows="3"
                  placeholder="Ce que l'etudiant a declare..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Declaration des parents (si presents)</label>
                <textarea
                  value={deliberationForm.parentStatement || council.deliberation?.parentStatement || ''}
                  onChange={(e) => setDeliberationForm({ ...deliberationForm, parentStatement: e.target.value })}
                  className="input w-full"
                  rows="3"
                  placeholder="Ce que les parents ont declare..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Resume des discussions</label>
                <textarea
                  value={deliberationForm.discussionSummary || council.deliberation?.discussionSummary || ''}
                  onChange={(e) => setDeliberationForm({ ...deliberationForm, discussionSummary: e.target.value })}
                  className="input w-full"
                  rows="4"
                  placeholder="Points principaux de la discussion..."
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                {/* Mitigating Factors */}
                <div>
                  <label className="block text-sm font-medium text-green-600 mb-2">Circonstances attenuantes</label>
                  <div className="mb-2">
                    {(deliberationForm.mitigatingFactors.length > 0 ? deliberationForm.mitigatingFactors : council.deliberation?.mitigatingFactors || []).map((factor, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 text-sm">
                        <span className="text-green-700">{factor}</span>
                        <button
                          onClick={() => setDeliberationForm({
                            ...deliberationForm,
                            mitigatingFactors: deliberationForm.mitigatingFactors.filter((_, idx) => idx !== i)
                          })}
                          className="text-green-600 hover:text-green-800"
                        >
                          <X size={14} strokeWidth={1.5} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Aggravating Factors */}
                <div>
                  <label className="block text-sm font-medium text-red-600 mb-2">Circonstances aggravantes</label>
                  <div className="mb-2">
                    {(deliberationForm.aggravatingFactors.length > 0 ? deliberationForm.aggravatingFactors : council.deliberation?.aggravatingFactors || []).map((factor, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 text-sm">
                        <span className="text-red-700">{factor}</span>
                        <button
                          onClick={() => setDeliberationForm({
                            ...deliberationForm,
                            aggravatingFactors: deliberationForm.aggravatingFactors.filter((_, idx) => idx !== i)
                          })}
                          className="text-red-600 hover:text-red-800"
                        >
                          <X size={14} strokeWidth={1.5} />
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
                  className="input"
                >
                  <option value="mitigating">Attenuante</option>
                  <option value="aggravating">Aggravante</option>
                </select>
                <input
                  type="text"
                  value={newFactor.value}
                  onChange={(e) => setNewFactor({ ...newFactor, value: e.target.value })}
                  className="input flex-1"
                  placeholder="Ajouter une circonstance..."
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFactor())}
                />
                <button
                  onClick={addFactor}
                  className="text-sm text-primary-600 hover:text-primary-700 px-3"
                >
                  <Plus size={14} strokeWidth={1.5} />
                </button>
              </div>

              {(council.status === 'in_progress' || council.status === 'deliberation') && (
                <button
                  onClick={handleSaveDeliberation}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  Enregistrer la deliberation
                </button>
              )}
            </div>
          )}

          {/* Decision Tab */}
          {activeTab === 'decision' && (
            <div className="space-y-4">
              {council.decision?.type ? (
                // Show existing decision
                <div className="py-4 border-b border-gray-100">
                  <h4 className="font-medium text-gray-900 mb-4">Decision rendue</h4>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Sanction</p>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        DECISION_TYPES.find(d => d.id === council.decision.type)?.color || 'bg-gray-500/10 text-gray-600'
                      }`}>
                        {DECISION_TYPES.find(d => d.id === council.decision.type)?.label || council.decision.type}
                      </span>
                    </div>
                    {council.decision.details && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Details</p>
                        <p className="text-gray-900">{council.decision.details}</p>
                      </div>
                    )}
                    {council.decision.duration && (
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Duree</p>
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
                        <span className="text-green-600">Pour: {council.decision.votingResult.for}</span>
                        <span className="text-red-600">Contre: {council.decision.votingResult.against}</span>
                        <span className="text-gray-500">Abstentions: {council.decision.votingResult.abstain}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                // Decision form
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Type de decision *</label>
                    <div className="grid grid-cols-3 gap-2">
                      {DECISION_TYPES.map(decision => (
                        <button
                          key={decision.id}
                          type="button"
                          onClick={() => setDecisionForm({ ...decisionForm, type: decision.id })}
                          className={`p-3 rounded-xl text-left transition-all ${
                            decisionForm.type === decision.id
                              ? 'bg-primary-500/10 ring-2 ring-primary-500'
                              : 'bg-gray-50 hover:bg-gray-100'
                          }`}
                        >
                          <span className={`text-sm font-medium ${
                            decisionForm.type === decision.id ? 'text-primary-600' : 'text-gray-700'
                          }`}>
                            {decision.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Details de la decision</label>
                    <textarea
                      value={decisionForm.details}
                      onChange={(e) => setDecisionForm({ ...decisionForm, details: e.target.value })}
                      className="input w-full"
                      rows="3"
                      placeholder="Motivation de la decision..."
                    />
                  </div>

                  {decisionForm.type === 'temporary_exclusion' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Duree de l'exclusion</label>
                      <input
                        type="text"
                        value={decisionForm.duration}
                        onChange={(e) => setDecisionForm({ ...decisionForm, duration: e.target.value })}
                        className="input w-full"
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
                        className="input w-full"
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
                        className="input flex-1"
                        placeholder="Ajouter une condition..."
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCondition())}
                      />
                      <button
                        type="button"
                        onClick={addCondition}
                        className="text-sm text-primary-600 hover:text-primary-700 px-3"
                      >
                        <Plus size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                    {decisionForm.conditions.length > 0 && (
                      <ul>
                        {decisionForm.conditions.map((cond, i) => (
                          <li key={i} className="flex items-center justify-between py-2 border-b border-gray-100 text-sm">
                            <span>{cond}</span>
                            <button
                              onClick={() => setDecisionForm({
                                ...decisionForm,
                                conditions: decisionForm.conditions.filter((_, idx) => idx !== i)
                              })}
                              className="text-gray-400 hover:text-red-500"
                            >
                              <X size={14} strokeWidth={1.5} />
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
                      className="input w-full"
                    />
                  </div>

                  {council.status === 'deliberation' && (
                    <button
                      onClick={handleRecordDecision}
                      disabled={!decisionForm.type}
                      className="text-sm text-primary-600 hover:text-primary-700 disabled:opacity-50"
                    >
                      Enregistrer la decision
                    </button>
                  )}
                </>
              )}

              {/* Appeal section */}
              {council.appeal?.requested && (
                <div className="py-4 border-b border-gray-100">
                  <h4 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                    <History size={14} strokeWidth={1.5} />
                    Appel
                  </h4>
                  <div className="py-4 border-b border-gray-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-violet-700">
                        Statut: {council.appeal.outcome === 'pending' ? 'En attente' :
                                council.appeal.outcome === 'upheld' ? 'Maintenue' :
                                council.appeal.outcome === 'modified' ? 'Modifiee' : 'Annulee'}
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
        <div className="px-5 py-4 border-t border-gray-100 flex justify-between">
          <div>
            {(council.status === 'scheduled' || council.status === 'convocations_sent') && (
              <button
                onClick={handleStart}
                className="text-sm text-amber-600 hover:text-amber-700 flex items-center gap-2"
              >
                <Play size={14} strokeWidth={1.5} />
                Demarrer la session
              </button>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-sm text-gray-500 hover:text-gray-700"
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
        <LoadingSpinner size="lg" />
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
          <p className="text-gray-500 mt-1">Gestion des incidents et procedures disciplinaires</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={fetchCouncils}
            className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-2"
          >
            <RefreshCw size={14} strokeWidth={1.5} />
            Actualiser
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-2"
          >
            <Plus size={14} strokeWidth={1.5} />
            Signaler un incident
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-5 gap-4">
        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <Gavel size={14} strokeWidth={1.5} className="text-primary-600" />
            <span className="text-sm font-medium text-gray-600">Total Dossiers</span>
          </div>
          <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
        </div>
        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <AlertOctagon size={14} strokeWidth={1.5} className="text-orange-500" />
            <span className="text-sm font-medium text-gray-600">En attente</span>
          </div>
          <p className="text-2xl font-semibold text-orange-600">{stats.pending}</p>
        </div>
        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <Play size={14} strokeWidth={1.5} className="text-amber-500" />
            <span className="text-sm font-medium text-gray-600">En cours</span>
          </div>
          <p className="text-2xl font-semibold text-amber-600">{stats.inProgress}</p>
        </div>
        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle size={14} strokeWidth={1.5} className="text-green-500" />
            <span className="text-sm font-medium text-gray-600">Decides</span>
          </div>
          <p className="text-2xl font-semibold text-green-600">{stats.decided}</p>
        </div>
        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-2">
            <History size={14} strokeWidth={1.5} className="text-violet-500" />
            <span className="text-sm font-medium text-gray-600">En appel</span>
          </div>
          <p className="text-2xl font-semibold text-violet-600">{stats.appealed}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="py-4 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Rechercher par code ou etudiant..."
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
            <option value="all">Tous les statuts</option>
            <option value="incident_reported">Incident signale</option>
            <option value="scheduled">Planifie</option>
            <option value="convocations_sent">Convocations envoyees</option>
            <option value="in_progress">En cours</option>
            <option value="deliberation">Deliberation</option>
            <option value="decided">Decision prise</option>
            <option value="appealed">En appel</option>
            <option value="closed">Cloture</option>
          </select>
        </div>
      </div>

      {/* Councils List */}
      <div>
        {filteredCouncils.length === 0 ? (
          <div className="text-center py-12">
            <Gavel size={14} strokeWidth={1.5} className="mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">Aucun conseil de discipline</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-sm text-primary-600 hover:text-primary-700 mt-4"
            >
              Signaler un incident
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead className="border-b border-gray-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dossier</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Etudiant</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Incident</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date conseil</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredCouncils.map((council, index) => {
                const status = COUNCIL_STATUS[council.status] || COUNCIL_STATUS.incident_reported;
                const category = INCIDENT_CATEGORIES.find(c => c.id === council.incident?.category);
                return (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">{council.sessionCode}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(council.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <User size={14} strokeWidth={1.5} className="text-primary-600" />
                        <div>
                          <p className="font-medium text-gray-900">{council.student?.name}</p>
                          <p className="text-xs text-gray-500">{council.student?.matricule}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`font-medium ${category?.color || 'text-gray-600'}`}>
                        {category?.label || 'Incident'}
                      </span>
                      <p className="text-xs text-gray-500 truncate max-w-xs">
                        {council.incident?.description}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      {council.scheduledDate ? (
                        <p className="text-sm text-gray-900">
                          {new Date(council.scheduledDate).toLocaleDateString('fr-FR')}
                        </p>
                      ) : (
                        <span className="text-gray-400 text-xs">Non planifie</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedCouncil(council)}
                        className="text-sm text-primary-600 hover:text-primary-700 inline-flex items-center gap-1"
                      >
                        <Eye size={14} strokeWidth={1.5} />
                        Gerer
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
