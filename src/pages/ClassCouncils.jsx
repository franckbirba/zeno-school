import React, { useState, useEffect } from 'react';
import {
  Users,
  Calendar,
  Plus,
  X,
  Search,
  Filter,
  Play,
  CheckCircle,
  Clock,
  Eye,
  FileText,
  User,
  MapPin,
  Award,
  AlertTriangle,
  History,
  MessageSquare,
  RefreshCw,
  ChevronRight,
  Save,
  XCircle,
  Building2
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import apiService from '../services/apiService';
import RoomBookingSelector from '../components/RoomBookingSelector';
import { LoadingSpinner } from '../components/ui';

const COUNCIL_STATUS = {
  scheduled: { label: 'Planifie', color: 'bg-blue-500/10 text-blue-600' },
  in_progress: { label: 'En cours', color: 'bg-amber-500/10 text-amber-600' },
  completed: { label: 'Termine', color: 'bg-green-500/10 text-green-600' },
  cancelled: { label: 'Annule', color: 'bg-gray-500/10 text-gray-600' },
};

const DECISION_TYPES = [
  { id: 'pass', label: 'Passage', color: 'bg-green-500/10 text-green-600', icon: CheckCircle },
  { id: 'conditional_pass', label: 'Passage conditionnel', color: 'bg-amber-500/10 text-amber-600', icon: AlertTriangle },
  { id: 'repeat', label: 'Redoublement', color: 'bg-red-500/10 text-red-600', icon: History },
  { id: 'honors', label: 'Felicitations', color: 'bg-purple-500/10 text-purple-600', icon: Award },
  { id: 'warning_academic', label: 'Avertissement travail', color: 'bg-orange-500/10 text-orange-600', icon: AlertTriangle },
];

function CreateCouncilModal({ isOpen, onClose, onCreate, promotions }) {
  const { user } = useAuthStore();
  const [formData, setFormData] = useState({
    academicYear: '2024-2025',
    semester: 'S1',
    promotionId: '',
    scheduledDate: '',
    startTime: '09:00',
    endTime: '12:00',
    roomId: '',
    roomName: '',
    location: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);

  // Calculer la capacite requise basee sur la promotion selectionnee
  const selectedPromo = promotions.find(p => p._id === formData.promotionId);
  const estimatedAttendees = selectedPromo ? Math.min(selectedPromo.studentCount || 10, 30) + 5 : 15; // +5 pour le staff

  const handleRoomSelect = (room, slot) => {
    setSelectedRoom(room);
    setFormData({
      ...formData,
      roomId: room._id,
      roomName: room.name,
      location: `${room.name} - ${room.building}${room.floor ? `, ${room.floor}` : ''}`,
    });
  };

  const handleSlotChange = (newSlot) => {
    setFormData({
      ...formData,
      scheduledDate: newSlot.date,
      startTime: newSlot.startTime,
      endTime: newSlot.endTime,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    await onCreate({
      ...formData,
      promotionName: selectedPromo?.name,
      program: selectedPromo?.program,
    });

    setFormData({
      academicYear: '2024-2025',
      semester: 'S1',
      promotionId: '',
      scheduledDate: '',
      startTime: '09:00',
      endTime: '12:00',
      roomId: '',
      roomName: '',
      location: '',
    });
    setSelectedRoom(null);
    setSubmitting(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50">
      <div className="bg-white border border-gray-100 rounded-lg p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 -mx-6 -mt-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Planifier un Conseil de Classe</h3>
          <button onClick={onClose} className="text-sm text-primary-600 hover:text-primary-700 transition-colors">
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section Contexte academique */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Users size={14} strokeWidth={1.5} className="text-primary-500" />
              Contexte academique
            </h4>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Annee academique *</label>
                <input
                  type="text"
                  value={formData.academicYear}
                  onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                  className="input w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Semestre *</label>
                <select
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                  className="input w-full"
                  required
                >
                  <option value="S1">Semestre 1</option>
                  <option value="S2">Semestre 2</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Promotion *</label>
              <select
                value={formData.promotionId}
                onChange={(e) => setFormData({ ...formData, promotionId: e.target.value })}
                className="input w-full"
                required
              >
                <option value="">Selectionner une promotion</option>
                {promotions.map(promo => (
                  <option key={promo._id} value={promo._id}>
                    {promo.name} - {promo.program} ({promo.studentCount || '?'} etudiants)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Section Date et horaires */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Calendar size={14} strokeWidth={1.5} className="text-primary-500" />
              Date et horaires
            </h4>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
                <input
                  type="date"
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  className="input w-full"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Heure debut</label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="input w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Heure fin</label>
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="input w-full"
                />
              </div>
            </div>
          </div>

          {/* Section Salle - avec selection intelligente */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Building2 size={14} strokeWidth={1.5} className="text-primary-500" />
              Salle
              {selectedRoom && (
                <span className="text-xs font-normal text-gray-500 ml-2">
                  (Selectionnee : {selectedRoom.name})
                </span>
              )}
            </h4>

            {formData.scheduledDate && formData.startTime && formData.endTime ? (
              <div className="rounded-lg p-4 bg-gray-50">
                <RoomBookingSelector
                  date={formData.scheduledDate}
                  startTime={formData.startTime}
                  endTime={formData.endTime}
                  minCapacity={estimatedAttendees}
                  selectedRoom={selectedRoom}
                  onSelect={handleRoomSelect}
                  onSlotChange={handleSlotChange}
                  source="class_council"
                  showAlternatives={true}
                />
              </div>
            ) : (
              <div className="rounded-lg p-6 bg-gray-50 text-center">
                <Building2 size={14} strokeWidth={1.5} className="mx-auto mb-2 text-gray-300" />
                <p className="text-sm text-gray-500">
                  Selectionnez une date et des horaires pour rechercher les salles disponibles
                </p>
              </div>
            )}

            {/* Champ de location manuelle (fallback) */}
            {!selectedRoom && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ou saisir manuellement
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="input w-full"
                  placeholder="Ex: Salle externe, Visioconference..."
                />
              </div>
            )}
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
              disabled={submitting || !formData.promotionId || !formData.scheduledDate}
              className="btn-primary disabled:opacity-50"
            >
              {submitting ? 'Creation...' : 'Creer le conseil'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CouncilDetailModal({ isOpen, onClose, council, onUpdate, students }) {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('students');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [decisionForm, setDecisionForm] = useState({
    decision: '',
    decisionDetails: '',
    conditions: [],
  });
  const [newCondition, setNewCondition] = useState('');
  const [minutesForm, setMinutesForm] = useState({
    summary: '',
    generalObservations: '',
    recommendations: [],
  });
  const [newRecommendation, setNewRecommendation] = useState('');

  if (!isOpen || !council) return null;

  const status = COUNCIL_STATUS[council.status] || COUNCIL_STATUS.scheduled;

  const handleStartCouncil = async () => {
    try {
      await apiService.startClassCouncil(council._id);
      onUpdate();
    } catch (error) {
      console.error('Error starting council:', error);
    }
  };

  const handleRecordDecision = async () => {
    if (!selectedStudent || !decisionForm.decision) return;
    try {
      await apiService.recordClassCouncilDecision(council._id, selectedStudent.studentId, decisionForm);
      setSelectedStudent(null);
      setDecisionForm({ decision: '', decisionDetails: '', conditions: [] });
      onUpdate();
    } catch (error) {
      console.error('Error recording decision:', error);
    }
  };

  const handleCompleteCouncil = async () => {
    try {
      await apiService.completeClassCouncil(council._id, minutesForm);
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error completing council:', error);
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

  const addRecommendation = () => {
    if (newRecommendation.trim()) {
      setMinutesForm({
        ...minutesForm,
        recommendations: [...minutesForm.recommendations, newRecommendation.trim()],
      });
      setNewRecommendation('');
    }
  };

  const pendingCases = council.studentCases?.filter(c => c.status === 'pending') || [];
  const decidedCases = council.studentCases?.filter(c => c.status === 'decided') || [];

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50">
      <div className="bg-white border border-gray-100 rounded-lg max-w-5xl w-full mx-4 max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Users size={14} strokeWidth={1.5} className="text-primary-600" />
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Conseil de Classe</h3>
                <p className="text-sm text-gray-500">{council.sessionCode} - {council.promotionName}</p>
              </div>
              <span className={`px-2.5 py-1 rounded text-xs font-medium ${status.color}`}>
                {status.label}
              </span>
            </div>
            <button onClick={onClose} className="text-sm text-primary-600 hover:text-primary-700 transition-colors">
              <X size={14} strokeWidth={1.5} />
            </button>
          </div>

          {/* Info Bar */}
          <div className="flex items-center gap-6 mt-3 text-sm text-gray-600">
            <span className="flex items-center gap-1.5">
              <Calendar size={14} strokeWidth={1.5} />
              {new Date(council.scheduledDate).toLocaleDateString('fr-FR')}
            </span>
            {council.startTime && (
              <span className="flex items-center gap-1.5">
                <Clock size={14} strokeWidth={1.5} />
                {council.startTime} - {council.endTime}
              </span>
            )}
            {council.location && (
              <span className="flex items-center gap-1.5">
                <MapPin size={14} strokeWidth={1.5} />
                {council.location}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <User size={14} strokeWidth={1.5} />
              {council.studentCases?.length || 0} etudiants
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex px-5 border-b border-gray-100">
          {['students', 'minutes'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 -mb-px ${
                activeTab === tab
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'students' ? 'Cas etudiants' : 'Proces-verbal'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'students' && (
            <div className="grid grid-cols-2 gap-6">
              {/* Student List */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">
                  En attente ({pendingCases.length})
                </h4>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {pendingCases.map((studentCase, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedStudent(studentCase)}
                      className={`w-full text-left py-4 border-b border-gray-100 transition-all ${
                        selectedStudent?.studentId === studentCase.studentId
                          ? 'bg-primary-500/5'
                          : 'hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{studentCase.name}</p>
                          <p className="text-xs text-gray-500">{studentCase.matricule}</p>
                        </div>
                        <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
                      </div>
                    </button>
                  ))}
                  {pendingCases.length === 0 && (
                    <p className="text-center text-gray-500 py-4">Tous les cas traites</p>
                  )}
                </div>

                <h4 className="font-semibold text-gray-900 mb-3 mt-6">
                  Decides ({decidedCases.length})
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {decidedCases.map((studentCase, index) => {
                    const decisionInfo = DECISION_TYPES.find(d => d.id === studentCase.decision);
                    return (
                      <div key={index} className="py-4 border-b border-gray-100">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{studentCase.name}</p>
                            <p className="text-xs text-gray-500">{studentCase.matricule}</p>
                          </div>
                          {decisionInfo && (
                            <span className={`px-2.5 py-1 rounded text-xs font-medium ${decisionInfo.color}`}>
                              {decisionInfo.label}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Decision Form */}
              <div>
                {selectedStudent ? (
                  <div className="border border-gray-100 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-4">
                      Decision pour {selectedStudent.name}
                    </h4>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Decision *</label>
                        <div className="grid grid-cols-2 gap-2">
                          {DECISION_TYPES.map(decision => {
                            const Icon = decision.icon;
                            return (
                              <button
                                key={decision.id}
                                type="button"
                                onClick={() => setDecisionForm({ ...decisionForm, decision: decision.id })}
                                className={`p-3 rounded-lg text-left transition-all border ${
                                  decisionForm.decision === decision.id
                                    ? 'border-primary-500 bg-primary-500/5'
                                    : 'border-gray-100 hover:bg-gray-50'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <Icon size={14} strokeWidth={1.5} className={decision.color.split(' ')[1]} />
                                  <span className="text-sm font-medium">{decision.label}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Details</label>
                        <textarea
                          value={decisionForm.decisionDetails}
                          onChange={(e) => setDecisionForm({ ...decisionForm, decisionDetails: e.target.value })}
                          className="input w-full"
                          rows="3"
                          placeholder="Commentaires sur la decision..."
                        />
                      </div>

                      {decisionForm.decision === 'conditional_pass' && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Conditions</label>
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
                              className="text-sm text-primary-600 hover:text-primary-700 transition-colors px-3"
                            >
                              <Plus size={14} strokeWidth={1.5} />
                            </button>
                          </div>
                          {decisionForm.conditions.length > 0 && (
                            <ul className="space-y-1">
                              {decisionForm.conditions.map((cond, i) => (
                                <li key={i} className="flex items-center justify-between py-2 border-b border-gray-100 text-sm">
                                  <span>{cond}</span>
                                  <button
                                    onClick={() => setDecisionForm({
                                      ...decisionForm,
                                      conditions: decisionForm.conditions.filter((_, idx) => idx !== i)
                                    })}
                                    className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
                                  >
                                    <X size={14} strokeWidth={1.5} />
                                  </button>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}

                      <button
                        onClick={handleRecordDecision}
                        disabled={!decisionForm.decision}
                        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Enregistrer la decision
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="border border-gray-100 rounded-lg p-8 text-center">
                    <Users size={14} strokeWidth={1.5} className="mx-auto mb-4 text-gray-300" />
                    <p className="text-sm text-gray-500">Selectionnez un etudiant pour enregistrer une decision</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'minutes' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Resume general</label>
                <textarea
                  value={minutesForm.summary}
                  onChange={(e) => setMinutesForm({ ...minutesForm, summary: e.target.value })}
                  className="input w-full"
                  rows="4"
                  placeholder="Resume des deliberations..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Observations generales</label>
                <textarea
                  value={minutesForm.generalObservations}
                  onChange={(e) => setMinutesForm({ ...minutesForm, generalObservations: e.target.value })}
                  className="input w-full"
                  rows="3"
                  placeholder="Observations sur la promotion..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Recommandations</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newRecommendation}
                    onChange={(e) => setNewRecommendation(e.target.value)}
                    className="input flex-1"
                    placeholder="Ajouter une recommandation..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRecommendation())}
                  />
                  <button
                    type="button"
                    onClick={addRecommendation}
                    className="text-sm text-primary-600 hover:text-primary-700 transition-colors px-3"
                  >
                    <Plus size={14} strokeWidth={1.5} />
                  </button>
                </div>
                {minutesForm.recommendations.length > 0 && (
                  <ul className="space-y-1">
                    {minutesForm.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-center justify-between py-2 border-b border-gray-100 text-sm">
                        <span>{rec}</span>
                        <button
                          onClick={() => setMinutesForm({
                            ...minutesForm,
                            recommendations: minutesForm.recommendations.filter((_, idx) => idx !== i)
                          })}
                          className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
                        >
                          <X size={14} strokeWidth={1.5} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Stats Preview */}
              {council.studentCases && council.studentCases.length > 0 && (
                <div className="border border-gray-100 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-3">Statistiques du conseil</h4>
                  <div className="grid grid-cols-5 gap-4 text-center">
                    <div>
                      <p className="text-xl font-semibold text-primary-600">{council.studentCases.length}</p>
                      <p className="text-xs text-gray-600">Total</p>
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-green-600">
                        {council.studentCases.filter(c => c.decision === 'pass').length}
                      </p>
                      <p className="text-xs text-gray-600">Passages</p>
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-amber-600">
                        {council.studentCases.filter(c => c.decision === 'conditional_pass').length}
                      </p>
                      <p className="text-xs text-gray-600">Conditionnels</p>
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-red-600">
                        {council.studentCases.filter(c => c.decision === 'repeat').length}
                      </p>
                      <p className="text-xs text-gray-600">Redoublements</p>
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-purple-600">
                        {council.studentCases.filter(c => c.decision === 'honors').length}
                      </p>
                      <p className="text-xs text-gray-600">Felicitations</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 border-t border-gray-100 flex justify-between">
          <div>
            {council.status === 'scheduled' && (
              <button
                onClick={handleStartCouncil}
                className="text-sm text-amber-600 hover:text-amber-700 transition-colors flex items-center gap-2 font-medium"
              >
                <Play size={14} strokeWidth={1.5} />
                Demarrer le conseil
              </button>
            )}
          </div>
          <div className="flex gap-4">
            <button
              onClick={onClose}
              className="text-sm text-gray-600 hover:text-gray-700 transition-colors"
            >
              Fermer
            </button>
            {council.status === 'in_progress' && pendingCases.length === 0 && (
              <button
                onClick={handleCompleteCouncil}
                className="text-sm text-green-600 hover:text-green-700 transition-colors flex items-center gap-2 font-medium"
              >
                <CheckCircle size={14} strokeWidth={1.5} />
                Cloturer le conseil
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ClassCouncils() {
  const [councils, setCouncils] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedCouncil, setSelectedCouncil] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchCouncils();
    fetchPromotions();
    fetchStudents();
  }, []);

  const fetchCouncils = async () => {
    setLoading(true);
    try {
      const data = await apiService.getClassCouncils();
      setCouncils(data.councils || []);
    } catch (error) {
      console.error('Error fetching councils:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchPromotions = async () => {
    try {
      const data = await apiService.getPromotions();
      setPromotions(data || []);
    } catch (error) {
      console.error('Error fetching promotions:', error);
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

  const handleCreateCouncil = async (councilData) => {
    try {
      // Get students from selected promotion
      const promoStudents = students.filter(s => s.promotionId === councilData.promotionId);
      const studentIds = promoStudents.map(s => s._id);

      await apiService.createClassCouncil({
        ...councilData,
        studentIds,
        // Include room booking info if a room was selected
        roomBooking: councilData.roomId ? {
          roomId: councilData.roomId,
          roomName: councilData.roomName,
          location: councilData.location,
        } : null,
      });

      fetchCouncils();
    } catch (error) {
      console.error('Error creating council:', error);
    }
  };

  const filteredCouncils = councils.filter(council => {
    const matchesSearch = !searchQuery ||
      council.sessionCode?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      council.promotionName?.toLowerCase().includes(searchQuery.toLowerCase());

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
    scheduled: councils.filter(c => c.status === 'scheduled').length,
    inProgress: councils.filter(c => c.status === 'in_progress').length,
    completed: councils.filter(c => c.status === 'completed').length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Conseils de Classe</h1>
          <p className="text-gray-500 mt-1">Gestion des sessions de conseil de classe</p>
        </div>
        <div className="flex gap-4">
          <button
            onClick={fetchCouncils}
            className="text-sm text-primary-600 hover:text-primary-700 transition-colors flex items-center gap-2"
          >
            <RefreshCw size={14} strokeWidth={1.5} />
            Actualiser
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="text-sm text-primary-600 hover:text-primary-700 transition-colors flex items-center gap-2"
          >
            <Plus size={14} strokeWidth={1.5} />
            Planifier un conseil
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-1">
            <Users size={14} strokeWidth={1.5} className="text-primary-600" />
            <span className="text-sm text-gray-600">Total Conseils</span>
          </div>
          <p className="text-xl font-semibold text-gray-900">{stats.total}</p>
        </div>
        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-1">
            <Calendar size={14} strokeWidth={1.5} className="text-blue-500" />
            <span className="text-sm text-gray-600">Planifies</span>
          </div>
          <p className="text-xl font-semibold text-blue-600">{stats.scheduled}</p>
        </div>
        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-1">
            <Play size={14} strokeWidth={1.5} className="text-amber-500" />
            <span className="text-sm text-gray-600">En cours</span>
          </div>
          <p className="text-xl font-semibold text-amber-600">{stats.inProgress}</p>
        </div>
        <div className="py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 mb-1">
            <CheckCircle size={14} strokeWidth={1.5} className="text-green-500" />
            <span className="text-sm text-gray-600">Termines</span>
          </div>
          <p className="text-xl font-semibold text-green-600">{stats.completed}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="py-4 border-b border-gray-100">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} strokeWidth={1.5} />
            <input
              type="text"
              placeholder="Rechercher par code ou promotion..."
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
            <option value="scheduled">Planifies</option>
            <option value="in_progress">En cours</option>
            <option value="completed">Termines</option>
            <option value="cancelled">Annules</option>
          </select>
        </div>
      </div>

      {/* Councils List */}
      <div className="border border-gray-100 rounded-lg overflow-hidden">
        {filteredCouncils.length === 0 ? (
          <div className="text-center py-12">
            <Users size={14} strokeWidth={1.5} className="mx-auto mb-4 text-gray-300" />
            <p className="text-sm text-gray-500">Aucun conseil de classe</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="text-sm text-primary-600 hover:text-primary-700 mt-4 transition-colors"
            >
              Planifier le premier conseil
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead className="border-b border-gray-100">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Session</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Promotion</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Etudiants</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCouncils.map((council, index) => {
                const status = COUNCIL_STATUS[council.status] || COUNCIL_STATUS.scheduled;
                return (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-5 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{council.sessionCode}</p>
                        <p className="text-xs text-gray-500">{council.academicYear} - {council.semester}</p>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-900">{council.promotionName}</p>
                      <p className="text-xs text-gray-500">{council.program}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-sm text-gray-900">
                        {new Date(council.scheduledDate).toLocaleDateString('fr-FR')}
                      </p>
                      {council.startTime && (
                        <p className="text-xs text-gray-500">{council.startTime} - {council.endTime}</p>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-900">{council.studentCases?.length || 0}</span>
                        {council.studentCases && (
                          <span className="text-xs text-gray-500">
                            ({council.studentCases.filter(c => c.status === 'decided').length} traites)
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-2.5 py-1 rounded text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedCouncil(council)}
                        className="text-sm text-primary-600 hover:text-primary-700 transition-colors inline-flex items-center gap-1"
                      >
                        <Eye size={14} strokeWidth={1.5} />
                        {council.status === 'in_progress' ? 'Gerer' : 'Voir'}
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
      <CreateCouncilModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateCouncil}
        promotions={promotions}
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
        students={students}
      />
    </div>
  );
}
