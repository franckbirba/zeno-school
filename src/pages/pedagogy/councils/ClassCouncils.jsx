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
import { useAuthStore } from '../../../store/authStore';
import apiService from '../../../services/apiService';
import RoomBookingSelector from '../../shared/RoomBookingSelector';
import {
  LoadingSpinner,
  StatCard,
  StatsGrid,
  PageHeader,
  FilterBar,
  EmptyState,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
  Label,
  Stack,
  Grid,
  Flex,
  Inline,
  Center,
  Card,
  CardHeader,
  CardTitle,
  CardContent
} from '../../../components/ui';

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
      <Card bordered className="bg-white max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto p-6">
        <Flex justify="between" className="px-5 py-4 border-b border-gray-100 -mx-6 -mt-6 mb-6">
          <Heading level={3}>Planifier un Conseil de Classe</Heading>
          <button onClick={onClose} className="text-sm text-primary-600 hover:text-primary-700 transition-colors">
            <X size={14} strokeWidth={1.5} />
          </button>
        </Flex>

        <form onSubmit={handleSubmit}>
          <Stack gap={6}>
            {/* Section Contexte academique */}
            <Stack gap={4}>
              <Inline gap={2}>
                <Users size={14} strokeWidth={1.5} className="text-primary-500" />
                <Text variant="h4">Contexte academique</Text>
              </Inline>

              <Grid columns={2} gap={4}>
                <Stack gap={2}>
                  <label className="block text-sm font-medium text-gray-700">Annee academique *</label>
                  <input
                    type="text"
                    value={formData.academicYear}
                    onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    className="input w-full"
                    required
                  />
                </Stack>
                <Stack gap={2}>
                  <label className="block text-sm font-medium text-gray-700">Semestre *</label>
                  <select
                    value={formData.semester}
                    onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                    className="input w-full"
                    required
                  >
                    <option value="S1">Semestre 1</option>
                    <option value="S2">Semestre 2</option>
                  </select>
                </Stack>
              </Grid>

              <Stack gap={2}>
                <label className="block text-sm font-medium text-gray-700">Promotion *</label>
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
              </Stack>
            </Stack>

            {/* Section Date et horaires */}
            <Stack gap={4}>
              <Inline gap={2}>
                <Calendar size={14} strokeWidth={1.5} className="text-primary-500" />
                <Text variant="h4">Date et horaires</Text>
              </Inline>

              <Grid columns={3} gap={4}>
                <Stack gap={2}>
                  <label className="block text-sm font-medium text-gray-700">Date *</label>
                  <input
                    type="date"
                    value={formData.scheduledDate}
                    onChange={(e) => setFormData({ ...formData, scheduledDate: e.target.value })}
                    className="input w-full"
                    required
                  />
                </Stack>
                <Stack gap={2}>
                  <label className="block text-sm font-medium text-gray-700">Heure debut</label>
                  <input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="input w-full"
                  />
                </Stack>
                <Stack gap={2}>
                  <label className="block text-sm font-medium text-gray-700">Heure fin</label>
                  <input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="input w-full"
                  />
                </Stack>
              </Grid>
            </Stack>

            {/* Section Salle - avec selection intelligente */}
            <Stack gap={4}>
              <Inline gap={2}>
                <Building2 size={14} strokeWidth={1.5} className="text-primary-500" />
                <Text variant="h4">Salle</Text>
                {selectedRoom && (
                  <Small muted className="ml-2">
                    (Selectionnee : {selectedRoom.name})
                  </Small>
                )}
              </Inline>

              {formData.scheduledDate && formData.startTime && formData.endTime ? (
                <Card className="rounded-lg p-4 bg-gray-50">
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
                </Card>
              ) : (
                <Card className="rounded-lg p-6 bg-gray-50">
                  <Center className="flex-col">
                    <Building2 size={14} strokeWidth={1.5} className="mb-2 text-gray-300" />
                    <Text variant="body" muted as="p">
                      Selectionnez une date et des horaires pour rechercher les salles disponibles
                    </Text>
                  </Center>
                </Card>
              )}

              {/* Champ de location manuelle (fallback) */}
              {!selectedRoom && (
                <Stack gap={2}>
                  <label className="block text-sm font-medium text-gray-700">
                    Ou saisir manuellement
                  </label>
                  <input
                    type="text"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="input w-full"
                    placeholder="Ex: Salle externe, Visioconference..."
                  />
                </Stack>
              )}
            </Stack>

            <Flex gap={3} justify="end" className="pt-4">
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
            </Flex>
          </Stack>
        </form>
      </Card>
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
      <Flex direction="column" className="bg-white border border-gray-100 rounded-lg max-w-5xl w-full mx-4 max-h-[95vh] overflow-hidden">
        {/* Header */}
        <Stack gap={3} className="px-5 py-4 border-b border-gray-100">
          <Flex justify="between">
            <Inline gap={3}>
              <Users size={14} strokeWidth={1.5} className="text-primary-600" />
              <Stack gap={0}>
                <Heading level={3}>Conseil de Classe</Heading>
                <Text variant="body" muted>{council.sessionCode} - {council.promotionName}</Text>
              </Stack>
              <Text as="span" className={`px-2.5 py-1 rounded text-xs font-medium ${status.color}`}>
                {status.label}
              </Text>
            </Inline>
            <button onClick={onClose} className="text-sm text-primary-600 hover:text-primary-700 transition-colors">
              <X size={14} strokeWidth={1.5} />
            </button>
          </Flex>

          {/* Info Bar */}
          <Inline gap={6} className="text-sm text-gray-600">
            <Inline gap={1}>
              <Calendar size={14} strokeWidth={1.5} />
              <Text variant="body">{new Date(council.scheduledDate).toLocaleDateString('fr-FR')}</Text>
            </Inline>
            {council.startTime && (
              <Inline gap={1}>
                <Clock size={14} strokeWidth={1.5} />
                <Text variant="body">{council.startTime} - {council.endTime}</Text>
              </Inline>
            )}
            {council.location && (
              <Inline gap={1}>
                <MapPin size={14} strokeWidth={1.5} />
                <Text variant="body">{council.location}</Text>
              </Inline>
            )}
            <Inline gap={1}>
              <User size={14} strokeWidth={1.5} />
              <Text variant="body">{council.studentCases?.length || 0} etudiants</Text>
            </Inline>
          </Inline>
        </Stack>

        {/* Tabs */}
        <Flex className="px-5 border-b border-gray-100">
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
        </Flex>

        {/* Content */}
        <CardContent className="flex-1 overflow-y-auto p-6">
          {activeTab === 'students' && (
            <Grid columns={2} gap={6}>
              {/* Student List */}
              <Stack gap={3}>
                <Text variant="h4">
                  En attente ({pendingCases.length})
                </Text>
                <Stack gap={2} className="max-h-80 overflow-y-auto">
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
                      <Flex justify="between">
                        <Stack gap={0}>
                          <Text variant="value">{studentCase.name}</Text>
                          <Small muted>{studentCase.matricule}</Small>
                        </Stack>
                        <ChevronRight size={14} strokeWidth={1.5} className="text-gray-400" />
                      </Flex>
                    </button>
                  ))}
                  {pendingCases.length === 0 && (
                    <Text variant="body" muted as="p" className="text-center py-4">Tous les cas traites</Text>
                  )}
                </Stack>

                <Text variant="h4" className="mt-6">
                  Decides ({decidedCases.length})
                </Text>
                <Stack gap={2} className="max-h-40 overflow-y-auto">
                  {decidedCases.map((studentCase, index) => {
                    const decisionInfo = DECISION_TYPES.find(d => d.id === studentCase.decision);
                    return (
                      <Flex key={index} justify="between" className="py-4 border-b border-gray-100">
                        <Stack gap={0}>
                          <Text variant="value">{studentCase.name}</Text>
                          <Small muted>{studentCase.matricule}</Small>
                        </Stack>
                        {decisionInfo && (
                          <Text as="span" className={`px-2.5 py-1 rounded text-xs font-medium ${decisionInfo.color}`}>
                            {decisionInfo.label}
                          </Text>
                        )}
                      </Flex>
                    );
                  })}
                </Stack>
              </Stack>

              {/* Decision Form */}
              <Stack gap={4}>
                {selectedStudent ? (
                  <Card bordered className="p-4">
                    <Text variant="h4" className="mb-4">
                      Decision pour {selectedStudent.name}
                    </Text>

                    <Stack gap={4}>
                      <Stack gap={2}>
                        <label className="block text-sm font-medium text-gray-700">Decision *</label>
                        <Grid columns={2} gap={2}>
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
                                <Inline gap={2}>
                                  <Icon size={14} strokeWidth={1.5} className={decision.color.split(' ')[1]} />
                                  <Text variant="value">{decision.label}</Text>
                                </Inline>
                              </button>
                            );
                          })}
                        </Grid>
                      </Stack>

                      <Stack gap={2}>
                        <label className="block text-sm font-medium text-gray-700">Details</label>
                        <textarea
                          value={decisionForm.decisionDetails}
                          onChange={(e) => setDecisionForm({ ...decisionForm, decisionDetails: e.target.value })}
                          className="input w-full"
                          rows="3"
                          placeholder="Commentaires sur la decision..."
                        />
                      </Stack>

                      {decisionForm.decision === 'conditional_pass' && (
                        <Stack gap={2}>
                          <label className="block text-sm font-medium text-gray-700">Conditions</label>
                          <Flex gap={2}>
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
                          </Flex>
                          {decisionForm.conditions.length > 0 && (
                            <Stack gap={1}>
                              {decisionForm.conditions.map((cond, i) => (
                                <Flex key={i} justify="between" className="py-2 border-b border-gray-100 text-sm">
                                  <Text variant="body">{cond}</Text>
                                  <button
                                    onClick={() => setDecisionForm({
                                      ...decisionForm,
                                      conditions: decisionForm.conditions.filter((_, idx) => idx !== i)
                                    })}
                                    className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
                                  >
                                    <X size={14} strokeWidth={1.5} />
                                  </button>
                                </Flex>
                              ))}
                            </Stack>
                          )}
                        </Stack>
                      )}

                      <button
                        onClick={handleRecordDecision}
                        disabled={!decisionForm.decision}
                        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Enregistrer la decision
                      </button>
                    </Stack>
                  </Card>
                ) : (
                  <Card bordered className="p-8">
                    <Center className="flex-col">
                      <Users size={14} strokeWidth={1.5} className="mb-4 text-gray-300" />
                      <Text variant="body" muted as="p">Selectionnez un etudiant pour enregistrer une decision</Text>
                    </Center>
                  </Card>
                )}
              </Stack>
            </Grid>
          )}

          {activeTab === 'minutes' && (
            <Stack gap={6}>
              <Stack gap={2}>
                <label className="block text-sm font-medium text-gray-700">Resume general</label>
                <textarea
                  value={minutesForm.summary}
                  onChange={(e) => setMinutesForm({ ...minutesForm, summary: e.target.value })}
                  className="input w-full"
                  rows="4"
                  placeholder="Resume des deliberations..."
                />
              </Stack>

              <Stack gap={2}>
                <label className="block text-sm font-medium text-gray-700">Observations generales</label>
                <textarea
                  value={minutesForm.generalObservations}
                  onChange={(e) => setMinutesForm({ ...minutesForm, generalObservations: e.target.value })}
                  className="input w-full"
                  rows="3"
                  placeholder="Observations sur la promotion..."
                />
              </Stack>

              <Stack gap={2}>
                <label className="block text-sm font-medium text-gray-700">Recommandations</label>
                <Flex gap={2} className="mb-2">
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
                </Flex>
                {minutesForm.recommendations.length > 0 && (
                  <Stack gap={1}>
                    {minutesForm.recommendations.map((rec, i) => (
                      <Flex key={i} justify="between" className="py-2 border-b border-gray-100 text-sm">
                        <Text variant="body">{rec}</Text>
                        <button
                          onClick={() => setMinutesForm({
                            ...minutesForm,
                            recommendations: minutesForm.recommendations.filter((_, idx) => idx !== i)
                          })}
                          className="text-sm text-primary-600 hover:text-primary-700 transition-colors"
                        >
                          <X size={14} strokeWidth={1.5} />
                        </button>
                      </Flex>
                    ))}
                  </Stack>
                )}
              </Stack>

              {/* Stats Preview */}
              {council.studentCases && council.studentCases.length > 0 && (
                <Card bordered className="p-4">
                  <Text variant="h4" className="mb-3">Statistiques du conseil</Text>
                  <Grid columns={5} gap={4} className="text-center">
                    <Stack gap={0}>
                      <Text variant="stat" color="primary">{council.studentCases.length}</Text>
                      <Caption>Total</Caption>
                    </Stack>
                    <Stack gap={0}>
                      <Text variant="stat" className="text-green-600">
                        {council.studentCases.filter(c => c.decision === 'pass').length}
                      </Text>
                      <Caption>Passages</Caption>
                    </Stack>
                    <Stack gap={0}>
                      <Text variant="stat" className="text-amber-600">
                        {council.studentCases.filter(c => c.decision === 'conditional_pass').length}
                      </Text>
                      <Caption>Conditionnels</Caption>
                    </Stack>
                    <Stack gap={0}>
                      <Text variant="stat" className="text-red-600">
                        {council.studentCases.filter(c => c.decision === 'repeat').length}
                      </Text>
                      <Caption>Redoublements</Caption>
                    </Stack>
                    <Stack gap={0}>
                      <Text variant="stat" className="text-purple-600">
                        {council.studentCases.filter(c => c.decision === 'honors').length}
                      </Text>
                      <Caption>Felicitations</Caption>
                    </Stack>
                  </Grid>
                </Card>
              )}
            </Stack>
          )}
        </CardContent>

        {/* Footer Actions */}
        <Flex justify="between" className="px-5 py-4 border-t border-gray-100">
          <Inline gap={2}>
            {council.status === 'scheduled' && (
              <button
                onClick={handleStartCouncil}
                className="text-sm text-amber-600 hover:text-amber-700 transition-colors flex items-center gap-2 font-medium"
              >
                <Play size={14} strokeWidth={1.5} />
                Demarrer le conseil
              </button>
            )}
          </Inline>
          <Flex gap={4}>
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
          </Flex>
        </Flex>
      </Flex>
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
      <Flex justify="center" align="center" className="h-96">
        <LoadingSpinner size="lg" />
      </Flex>
    );
  }

  const stats = {
    total: councils.length,
    scheduled: councils.filter(c => c.status === 'scheduled').length,
    inProgress: councils.filter(c => c.status === 'in_progress').length,
    completed: councils.filter(c => c.status === 'completed').length,
  };

  return (
    <Stack gap={6}>
      {/* Header */}
      <PageHeader
        title="Conseils de Classe"
        subtitle="Gestion des sessions de conseil de classe"
        actions={
          <>
            <button onClick={fetchCouncils} className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5">
              <RefreshCw size={14} strokeWidth={1.5} />
              Actualiser
            </button>
            <button onClick={() => setShowCreateModal(true)} className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5">
              <Plus size={14} strokeWidth={1.5} />
              Planifier un conseil
            </button>
          </>
        }
      />

      {/* Stats Cards */}
      <StatsGrid columns={4}>
        <StatCard icon={Users} label="Total Conseils" value={stats.total} color="primary" />
        <StatCard icon={Calendar} label="Planifies" value={stats.scheduled} color="blue" />
        <StatCard icon={Play} label="En cours" value={stats.inProgress} color="orange" />
        <StatCard icon={CheckCircle} label="Termines" value={stats.completed} color="green" />
      </StatsGrid>

      {/* Filters */}
      <FilterBar
        search={searchQuery}
        onSearchChange={(e) => setSearchQuery(e.target.value)}
        searchPlaceholder="Rechercher par code ou promotion..."
      >
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="px-3 py-2 text-sm text-gray-900 bg-gray-50 rounded-lg">
          <option value="all">Tous les statuts</option>
          <option value="scheduled">Planifies</option>
          <option value="in_progress">En cours</option>
          <option value="completed">Termines</option>
          <option value="cancelled">Annules</option>
        </select>
      </FilterBar>

      {/* Councils List */}
      <Card bordered className="overflow-hidden">
        {filteredCouncils.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Aucun conseil de classe"
            description="Planifiez votre premier conseil de classe pour commencer"
            action={() => setShowCreateModal(true)}
            actionLabel="Planifier le premier conseil"
            actionIcon={Plus}
          />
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
                      <Stack gap={0}>
                        <Text variant="value">{council.sessionCode}</Text>
                        <Small muted>{council.academicYear} - {council.semester}</Small>
                      </Stack>
                    </td>
                    <td className="px-5 py-4">
                      <Stack gap={0}>
                        <Text variant="body">{council.promotionName}</Text>
                        <Small muted>{council.program}</Small>
                      </Stack>
                    </td>
                    <td className="px-5 py-4">
                      <Stack gap={0}>
                        <Text variant="body">
                          {new Date(council.scheduledDate).toLocaleDateString('fr-FR')}
                        </Text>
                        {council.startTime && (
                          <Small muted>{council.startTime} - {council.endTime}</Small>
                        )}
                      </Stack>
                    </td>
                    <td className="px-5 py-4">
                      <Inline gap={2}>
                        <Text variant="body">{council.studentCases?.length || 0}</Text>
                        {council.studentCases && (
                          <Small muted>
                            ({council.studentCases.filter(c => c.status === 'decided').length} traites)
                          </Small>
                        )}
                      </Inline>
                    </td>
                    <td className="px-5 py-4">
                      <Text as="span" className={`px-2.5 py-1 rounded text-xs font-medium ${status.color}`}>
                        {status.label}
                      </Text>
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
      </Card>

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
    </Stack>
  );
}
