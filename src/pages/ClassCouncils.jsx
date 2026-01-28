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

const COUNCIL_STATUS = {
  scheduled: { label: 'Planifié', color: 'bg-blue-100 text-blue-700' },
  in_progress: { label: 'En cours', color: 'bg-amber-100 text-amber-700' },
  completed: { label: 'Terminé', color: 'bg-green-100 text-green-700' },
  cancelled: { label: 'Annulé', color: 'bg-gray-100 text-gray-700' },
};

const DECISION_TYPES = [
  { id: 'pass', label: 'Passage', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  { id: 'conditional_pass', label: 'Passage conditionnel', color: 'bg-amber-100 text-amber-700', icon: AlertTriangle },
  { id: 'repeat', label: 'Redoublement', color: 'bg-red-100 text-red-700', icon: History },
  { id: 'honors', label: 'Félicitations', color: 'bg-purple-100 text-purple-700', icon: Award },
  { id: 'warning_academic', label: 'Avertissement travail', color: 'bg-orange-100 text-orange-700', icon: AlertTriangle },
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

  // Calculer la capacité requise basée sur la promotion sélectionnée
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Planifier un Conseil de Classe</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section Contexte académique */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Users size={16} className="text-primary-500" />
              Contexte académique
            </h4>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Année académique *</label>
                <input
                  type="text"
                  value={formData.academicYear}
                  onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Semestre *</label>
                <select
                  value={formData.semester}
                  onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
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
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="">Sélectionner une promotion</option>
                {promotions.map(promo => (
                  <option key={promo._id} value={promo._id}>
                    {promo.name} - {promo.program} ({promo.studentCount || '?'} étudiants)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Section Date et horaires */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Calendar size={16} className="text-primary-500" />
              Date et horaires
            </h4>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date *</label>
                <input
                  type="date"
                  value={formData.scheduledDate}
                  onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Heure début</label>
                <input
                  type="time"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Heure fin</label>
                <input
                  type="time"
                  value={formData.endTime}
                  onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>
          </div>

          {/* Section Salle - avec sélection intelligente */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
              <Building2 size={16} className="text-primary-500" />
              Salle
              {selectedRoom && (
                <span className="text-xs font-normal text-gray-500 ml-2">
                  (Sélectionnée : {selectedRoom.name})
                </span>
              )}
            </h4>

            {formData.scheduledDate && formData.startTime && formData.endTime ? (
              <div className="border border-gray-200 rounded-xl p-4 bg-gray-50">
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
              <div className="border border-gray-200 rounded-xl p-6 bg-gray-50 text-center">
                <Building2 size={32} className="mx-auto mb-2 text-gray-300" />
                <p className="text-sm text-gray-500">
                  Sélectionnez une date et des horaires pour rechercher les salles disponibles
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
                  className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                  placeholder="Ex: Salle externe, Visioconférence..."
                />
              </div>
            )}
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting || !formData.promotionId || !formData.scheduledDate}
              className="px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors disabled:opacity-50"
            >
              {submitting ? 'Création...' : 'Créer le conseil'}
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl max-w-5xl w-full mx-4 max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Users size={28} className="text-blue-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">Conseil de Classe</h3>
                <p className="text-gray-500">{council.sessionCode} • {council.promotionName}</p>
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${status.color}`}>
                {status.label}
              </span>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X size={20} />
            </button>
          </div>

          {/* Info Bar */}
          <div className="flex items-center gap-6 mt-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <Calendar size={16} />
              {new Date(council.scheduledDate).toLocaleDateString('fr-FR')}
            </span>
            {council.startTime && (
              <span className="flex items-center gap-1">
                <Clock size={16} />
                {council.startTime} - {council.endTime}
              </span>
            )}
            {council.location && (
              <span className="flex items-center gap-1">
                <MapPin size={16} />
                {council.location}
              </span>
            )}
            <span className="flex items-center gap-1">
              <User size={16} />
              {council.studentCases?.length || 0} étudiants
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-6">
          {['students', 'minutes'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'students' ? 'Cas étudiants' : 'Procès-verbal'}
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
                      className={`w-full text-left p-3 rounded-xl border transition-all ${
                        selectedStudent?.studentId === studentCase.studentId
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium text-gray-900">{studentCase.name}</p>
                          <p className="text-xs text-gray-500">{studentCase.matricule}</p>
                        </div>
                        <ChevronRight size={16} className="text-gray-400" />
                      </div>
                    </button>
                  ))}
                  {pendingCases.length === 0 && (
                    <p className="text-center text-gray-500 py-4">Tous les cas traités</p>
                  )}
                </div>

                <h4 className="font-semibold text-gray-900 mb-3 mt-6">
                  Décidés ({decidedCases.length})
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {decidedCases.map((studentCase, index) => {
                    const decisionInfo = DECISION_TYPES.find(d => d.id === studentCase.decision);
                    return (
                      <div key={index} className="p-3 rounded-xl border border-gray-200 bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{studentCase.name}</p>
                            <p className="text-xs text-gray-500">{studentCase.matricule}</p>
                          </div>
                          {decisionInfo && (
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${decisionInfo.color}`}>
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
                  <div className="bg-gray-50 rounded-xl p-4">
                    <h4 className="font-semibold text-gray-900 mb-4">
                      Décision pour {selectedStudent.name}
                    </h4>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Décision *</label>
                        <div className="grid grid-cols-2 gap-2">
                          {DECISION_TYPES.map(decision => {
                            const Icon = decision.icon;
                            return (
                              <button
                                key={decision.id}
                                type="button"
                                onClick={() => setDecisionForm({ ...decisionForm, decision: decision.id })}
                                className={`p-3 rounded-xl border text-left transition-all ${
                                  decisionForm.decision === decision.id
                                    ? 'border-primary-500 bg-primary-50'
                                    : 'border-gray-200 hover:border-gray-300 bg-white'
                                }`}
                              >
                                <div className="flex items-center gap-2">
                                  <Icon size={16} className={decision.color.replace('bg-', 'text-').split(' ')[1]} />
                                  <span className="text-sm font-medium">{decision.label}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Détails</label>
                        <textarea
                          value={decisionForm.decisionDetails}
                          onChange={(e) => setDecisionForm({ ...decisionForm, decisionDetails: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                          rows="3"
                          placeholder="Commentaires sur la décision..."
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
                              className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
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
                                <li key={i} className="flex items-center justify-between bg-white rounded-lg p-2 text-sm">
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
                      )}

                      <button
                        onClick={handleRecordDecision}
                        disabled={!decisionForm.decision}
                        className="w-full px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Enregistrer la décision
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-xl p-8 text-center">
                    <Users size={48} className="mx-auto mb-4 text-gray-300" />
                    <p className="text-gray-500">Sélectionnez un étudiant pour enregistrer une décision</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'minutes' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Résumé général</label>
                <textarea
                  value={minutesForm.summary}
                  onChange={(e) => setMinutesForm({ ...minutesForm, summary: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
                  rows="4"
                  placeholder="Résumé des délibérations..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Observations générales</label>
                <textarea
                  value={minutesForm.generalObservations}
                  onChange={(e) => setMinutesForm({ ...minutesForm, generalObservations: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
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
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                    placeholder="Ajouter une recommandation..."
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addRecommendation())}
                  />
                  <button
                    type="button"
                    onClick={addRecommendation}
                    className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                  >
                    <Plus size={18} />
                  </button>
                </div>
                {minutesForm.recommendations.length > 0 && (
                  <ul className="space-y-1">
                    {minutesForm.recommendations.map((rec, i) => (
                      <li key={i} className="flex items-center justify-between bg-gray-50 rounded-lg p-2 text-sm">
                        <span>{rec}</span>
                        <button
                          onClick={() => setMinutesForm({
                            ...minutesForm,
                            recommendations: minutesForm.recommendations.filter((_, idx) => idx !== i)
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

              {/* Stats Preview */}
              {council.studentCases && council.studentCases.length > 0 && (
                <div className="bg-blue-50 rounded-xl p-4">
                  <h4 className="font-semibold text-blue-900 mb-3">Statistiques du conseil</h4>
                  <div className="grid grid-cols-5 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-blue-600">{council.studentCases.length}</p>
                      <p className="text-xs text-blue-700">Total</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-green-600">
                        {council.studentCases.filter(c => c.decision === 'pass').length}
                      </p>
                      <p className="text-xs text-green-700">Passages</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-amber-600">
                        {council.studentCases.filter(c => c.decision === 'conditional_pass').length}
                      </p>
                      <p className="text-xs text-amber-700">Conditionnels</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-red-600">
                        {council.studentCases.filter(c => c.decision === 'repeat').length}
                      </p>
                      <p className="text-xs text-red-700">Redoublements</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-600">
                        {council.studentCases.filter(c => c.decision === 'honors').length}
                      </p>
                      <p className="text-xs text-purple-700">Félicitations</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-200 flex justify-between">
          <div>
            {council.status === 'scheduled' && (
              <button
                onClick={handleStartCouncil}
                className="px-4 py-2 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors flex items-center gap-2"
              >
                <Play size={18} />
                Démarrer le conseil
              </button>
            )}
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            >
              Fermer
            </button>
            {council.status === 'in_progress' && pendingCases.length === 0 && (
              <button
                onClick={handleCompleteCouncil}
                className="px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors flex items-center gap-2"
              >
                <CheckCircle size={18} />
                Clôturer le conseil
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
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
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
            className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
          >
            <Plus size={18} />
            Planifier un conseil
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-4 text-white">
          <div className="flex items-center gap-2 mb-2">
            <Users size={20} />
            <span className="text-sm font-medium opacity-90">Total Conseils</span>
          </div>
          <p className="text-3xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-white rounded-2xl p-4 border border-gray-200">
          <div className="flex items-center gap-2 mb-2">
            <Calendar size={18} className="text-blue-500" />
            <span className="text-sm font-medium text-gray-600">Planifiés</span>
          </div>
          <p className="text-3xl font-bold text-blue-600">{stats.scheduled}</p>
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
            <span className="text-sm font-medium text-gray-600">Terminés</span>
          </div>
          <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher par code ou promotion..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">Tous les statuts</option>
            <option value="scheduled">Planifiés</option>
            <option value="in_progress">En cours</option>
            <option value="completed">Terminés</option>
            <option value="cancelled">Annulés</option>
          </select>
        </div>
      </div>

      {/* Councils List */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {filteredCouncils.length === 0 ? (
          <div className="text-center py-12">
            <Users size={48} className="mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500">Aucun conseil de classe</p>
            <button
              onClick={() => setShowCreateModal(true)}
              className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors"
            >
              Planifier le premier conseil
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Session</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Promotion</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Date</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Étudiants</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Statut</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCouncils.map((council, index) => {
                const status = COUNCIL_STATUS[council.status] || COUNCIL_STATUS.scheduled;
                return (
                  <tr key={index} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{council.sessionCode}</p>
                        <p className="text-xs text-gray-500">{council.academicYear} - {council.semester}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-900">{council.promotionName}</p>
                      <p className="text-xs text-gray-500">{council.program}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-900">
                        {new Date(council.scheduledDate).toLocaleDateString('fr-FR')}
                      </p>
                      {council.startTime && (
                        <p className="text-xs text-gray-500">{council.startTime} - {council.endTime}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-900">{council.studentCases?.length || 0}</span>
                        {council.studentCases && (
                          <span className="text-xs text-gray-500">
                            ({council.studentCases.filter(c => c.status === 'decided').length} traités)
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
                        {status.label}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedCouncil(council)}
                        className="px-3 py-1.5 bg-primary-100 text-primary-700 rounded-lg hover:bg-primary-200 text-sm font-medium inline-flex items-center gap-1"
                      >
                        <Eye size={14} />
                        {council.status === 'in_progress' ? 'Gérer' : 'Voir'}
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
