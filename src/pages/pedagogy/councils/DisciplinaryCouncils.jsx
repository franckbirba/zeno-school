import React, { useState, useEffect } from 'react';
import {
  Gavel,
  Plus,
  X,
  Eye,
  User,
  AlertOctagon,
  RefreshCw,
  Clock,
  CheckCircle,
  Play,
  ChevronRight,
  Mail,
  Phone,
  History,
} from 'lucide-react';
import { useAuthStore } from '../../../store/authStore';
import apiService from '../../../services/apiService';
import {
  Page,
  PageHeader,
  StatsGrid,
  StatCard,
  FilterBar,
  FilterSelect,
  DataTable,
  Modal,
  Stack,
  Flex,
  Inline,
  ContentGrid,
  LabelValue,
  ActionBar,
  Title,
  Muted,
  Badge,
  Button,
  IconButton,
  FormField,
  Input,
  Select,
  Textarea,
  Tabs,
  Tab,
  TabPanel,
  EmptyState,
  LoadingSpinner,
  Center,
  Divider,
  Text,
  Heading,
  Caption,
  Small,
  Strong,
  Label,
} from '../../../components/ui';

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

  const modalFooter = (
    <ActionBar>
      <Button variant="ghost" onClick={onClose}>Annuler</Button>
      <Button
        type="submit"
        form="incident-form"
        loading={submitting}
        disabled={!formData.studentId}
      >
        Signaler l'incident
      </Button>
    </ActionBar>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Signaler un incident"
      size="lg"
      footer={modalFooter}
    >
      <form id="incident-form" onSubmit={handleSubmit}>
        <Stack gap={4}>
          <FormField label="Etudiant concerne" required>
            {selectedStudent ? (
              <Flex justify="between" className="py-3 border-b border-gray-100">
                <Inline gap={3}>
                  <User size={14} strokeWidth={1.5} className="text-red-600" />
                  <Stack gap={0}>
                    <Text variant="value">{selectedStudent.firstName} {selectedStudent.lastName}</Text>
                    <Muted>{selectedStudent.matricule} - {selectedStudent.promotionName}</Muted>
                  </Stack>
                </Inline>
                <IconButton
                  icon={X}
                  variant="ghost"
                  onClick={() => setFormData({ ...formData, studentId: '' })}
                />
              </Flex>
            ) : (
              <Stack gap={2}>
                <Input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Rechercher un etudiant..."
                />
                <Stack gap={0} className="max-h-48 overflow-y-auto">
                  {filteredStudents.length === 0 ? (
                    <Center className="py-4">
                      <Muted>Aucun etudiant trouve</Muted>
                    </Center>
                  ) : (
                    filteredStudents.slice(0, 10).map(student => (
                      <button
                        key={student._id}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, studentId: student._id });
                          setStudentSearch('');
                        }}
                        className="w-full py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors text-left"
                      >
                        <Inline gap={3}>
                          <User size={14} strokeWidth={1.5} className="text-gray-600" />
                          <Stack gap={0}>
                            <Text variant="value">{student.firstName} {student.lastName}</Text>
                            <Muted>{student.matricule}</Muted>
                          </Stack>
                        </Inline>
                      </button>
                    ))
                  )}
                </Stack>
              </Stack>
            )}
          </FormField>

          <ContentGrid columns={2}>
            <FormField label="Categorie" required>
              <Select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                fullWidth
                required
              >
                {INCIDENT_CATEGORIES.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.label}</option>
                ))}
              </Select>
            </FormField>
            <FormField label="Date de l'incident" required>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </FormField>
          </ContentGrid>

          <FormField label="Description de l'incident" required>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              placeholder="Decrivez les faits en detail..."
              required
            />
          </FormField>

          <FormField label="Lieu">
            <Input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Ex: Salle de cours B102"
            />
          </FormField>

          <FormField label="Temoins (separes par des virgules)">
            <Input
              type="text"
              value={formData.witnesses}
              onChange={(e) => setFormData({ ...formData, witnesses: e.target.value })}
              placeholder="Ex: Jean Dupont, Marie Martin"
            />
          </FormField>
        </Stack>
      </form>
    </Modal>
  );
}

function CouncilDetailModal({ isOpen, onClose, council, onUpdate }) {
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

  if (!council) return null;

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

  const steps = [
    { id: 'incident_reported', label: 'Incident' },
    { id: 'scheduled', label: 'Planifie' },
    { id: 'convocations_sent', label: 'Convocations' },
    { id: 'in_progress', label: 'Session' },
    { id: 'deliberation', label: 'Deliberation' },
    { id: 'decided', label: 'Decision' },
  ];

  const currentStepIndex = steps.findIndex(s => s.id === council.status);

  const modalFooter = (
    <Flex justify="between" className="w-full">
      {(council.status === 'scheduled' || council.status === 'convocations_sent') ? (
        <Button variant="ghost" icon={Play} onClick={handleStart}>
          Demarrer la session
        </Button>
      ) : (
        <span />
      )}
      <Button variant="ghost" onClick={onClose}>Fermer</Button>
    </Flex>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <Inline gap={3}>
          <Gavel size={14} strokeWidth={1.5} className="text-primary-600" />
          <Stack gap={0}>
            <span>Conseil de Discipline</span>
            <Muted>{council.sessionCode}</Muted>
          </Stack>
          <Badge className={status.color}>{status.label}</Badge>
        </Inline>
      }
      size="full"
      footer={modalFooter}
    >
      <Stack gap={4}>
        {/* Workflow Progress */}
        <Inline gap={2} className="flex-wrap">
          {steps.map((step, index) => {
            const isCompleted = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;
            return (
              <React.Fragment key={step.id}>
                <Inline gap={2} className={`px-3 py-1 rounded-full text-xs font-medium ${
                  isCompleted ? 'text-green-600' :
                  isCurrent ? 'text-amber-600' :
                  'text-gray-500'
                }`}>
                  {isCompleted ? <CheckCircle size={14} strokeWidth={1.5} /> : <Clock size={14} strokeWidth={1.5} />}
                  <span>{step.label}</span>
                </Inline>
                {index < steps.length - 1 && (
                  <ChevronRight size={14} strokeWidth={1.5} className="text-gray-300" />
                )}
              </React.Fragment>
            );
          })}
        </Inline>

        <Divider />

        {/* Tabs */}
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="incident">Incident</Tab>
          <Tab value="student">Etudiant</Tab>
          <Tab value="deliberation">Deliberation</Tab>
          <Tab value="decision">Decision</Tab>
        </Tabs>

        {/* Incident Tab */}
        <TabPanel value="incident" activeValue={activeTab}>
          {council.incident && (
            <Stack gap={4}>
              <Stack gap={2} className="py-4 border-b border-gray-100">
                <Inline gap={2}>
                  <AlertOctagon size={14} strokeWidth={1.5} className="text-red-600" />
                  <Text variant="value" className={category?.color || 'text-gray-600'}>
                    {category?.label || 'Incident'}
                  </Text>
                </Inline>
                <Text variant="body">{council.incident.description}</Text>
              </Stack>

              <ContentGrid columns={2}>
                <LabelValue
                  label="Date de l'incident"
                  value={new Date(council.incident.date).toLocaleDateString('fr-FR')}
                />
                <LabelValue
                  label="Lieu"
                  value={council.incident.location || '-'}
                />
              </ContentGrid>

              {council.incident.witnesses && council.incident.witnesses.length > 0 && (
                <Stack gap={2}>
                  <Title>Temoins</Title>
                  <Inline gap={2} className="flex-wrap">
                    {council.incident.witnesses.map((witness, i) => (
                      <Text variant="body" key={i}>
                        {witness}{i < council.incident.witnesses.length - 1 ? ',' : ''}
                      </Text>
                    ))}
                  </Inline>
                </Stack>
              )}

              <Muted>
                Signale par {council.incident.reportedBy} le {new Date(council.createdAt).toLocaleDateString('fr-FR')}
              </Muted>

              {/* Schedule Form */}
              {council.status === 'incident_reported' && (
                <Stack gap={4} className="py-4 border-t border-gray-100">
                  <Title>Planifier le conseil</Title>
                  <ContentGrid columns={3}>
                    <FormField label="Date">
                      <Input
                        type="date"
                        value={scheduleForm.scheduledDate}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, scheduledDate: e.target.value })}
                      />
                    </FormField>
                    <FormField label="Heure">
                      <Input
                        type="time"
                        value={scheduleForm.startTime}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })}
                      />
                    </FormField>
                    <FormField label="Lieu">
                      <Input
                        type="text"
                        value={scheduleForm.location}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, location: e.target.value })}
                        placeholder="Salle du conseil"
                      />
                    </FormField>
                  </ContentGrid>
                  <Button
                    onClick={handleSchedule}
                    disabled={!scheduleForm.scheduledDate}
                  >
                    Planifier le conseil
                  </Button>
                </Stack>
              )}
            </Stack>
          )}
        </TabPanel>

        {/* Student Tab */}
        <TabPanel value="student" activeValue={activeTab}>
          {council.student && (
            <Stack gap={4}>
              <Flex gap={4} className="py-4 border-b border-gray-100">
                <User size={14} strokeWidth={1.5} className="text-primary-600" />
                <Stack gap={0}>
                  <Strong className="text-lg">{council.student.name}</Strong>
                  <Muted>{council.student.matricule}</Muted>
                </Stack>
              </Flex>

              <ContentGrid columns={2}>
                <LabelValue label="Programme" value={council.student.program || '-'} />
                <LabelValue label="Promotion" value={council.student.promotion || '-'} />
                <LabelValue
                  label={<Inline gap={1}><Mail size={14} strokeWidth={1.5} /> Email</Inline>}
                  value={council.student.email || '-'}
                />
                <LabelValue
                  label={<Inline gap={1}><Phone size={14} strokeWidth={1.5} /> Telephone</Inline>}
                  value={council.student.phone || '-'}
                />
              </ContentGrid>

              {/* Convocations */}
              {council.convocations && council.convocations.length > 0 && (
                <Stack gap={3}>
                  <Title>Convocations</Title>
                  <Stack gap={0}>
                    {council.convocations.map((conv, i) => (
                      <Flex key={i} justify="between" className="py-4 border-b border-gray-100">
                        <Stack gap={0}>
                          <Text variant="value">{conv.name}</Text>
                          <Muted>{conv.type} - {conv.email}</Muted>
                        </Stack>
                        <Inline gap={2}>
                          {conv.attended !== undefined && (
                            <Badge variant={conv.attended ? 'success' : 'error'}>
                              {conv.attended ? 'Present' : 'Absent'}
                            </Badge>
                          )}
                          {conv.confirmed && (
                            <Badge variant="info">Confirme</Badge>
                          )}
                        </Inline>
                      </Flex>
                    ))}
                  </Stack>
                </Stack>
              )}
            </Stack>
          )}
        </TabPanel>

        {/* Deliberation Tab */}
        <TabPanel value="deliberation" activeValue={activeTab}>
          <Stack gap={4}>
            <FormField label="Declaration de l'etudiant">
              <Textarea
                value={deliberationForm.studentStatement || council.deliberation?.studentStatement || ''}
                onChange={(e) => setDeliberationForm({ ...deliberationForm, studentStatement: e.target.value })}
                rows={3}
                placeholder="Ce que l'etudiant a declare..."
              />
            </FormField>

            <FormField label="Declaration des parents (si presents)">
              <Textarea
                value={deliberationForm.parentStatement || council.deliberation?.parentStatement || ''}
                onChange={(e) => setDeliberationForm({ ...deliberationForm, parentStatement: e.target.value })}
                rows={3}
                placeholder="Ce que les parents ont declare..."
              />
            </FormField>

            <FormField label="Resume des discussions">
              <Textarea
                value={deliberationForm.discussionSummary || council.deliberation?.discussionSummary || ''}
                onChange={(e) => setDeliberationForm({ ...deliberationForm, discussionSummary: e.target.value })}
                rows={4}
                placeholder="Points principaux de la discussion..."
              />
            </FormField>

            <ContentGrid columns={2}>
              {/* Mitigating Factors */}
              <Stack gap={2}>
                <Text variant="value" className="text-green-600">Circonstances attenuantes</Text>
                <Stack gap={0}>
                  {(deliberationForm.mitigatingFactors.length > 0 ? deliberationForm.mitigatingFactors : council.deliberation?.mitigatingFactors || []).map((factor, i) => (
                    <Flex key={i} justify="between" className="py-2 border-b border-gray-100">
                      <Text variant="body" className="text-green-700">{factor}</Text>
                      <IconButton
                        icon={X}
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeliberationForm({
                          ...deliberationForm,
                          mitigatingFactors: deliberationForm.mitigatingFactors.filter((_, idx) => idx !== i)
                        })}
                      />
                    </Flex>
                  ))}
                </Stack>
              </Stack>

              {/* Aggravating Factors */}
              <Stack gap={2}>
                <Text variant="value" className="text-red-600">Circonstances aggravantes</Text>
                <Stack gap={0}>
                  {(deliberationForm.aggravatingFactors.length > 0 ? deliberationForm.aggravatingFactors : council.deliberation?.aggravatingFactors || []).map((factor, i) => (
                    <Flex key={i} justify="between" className="py-2 border-b border-gray-100">
                      <Text variant="body" className="text-red-700">{factor}</Text>
                      <IconButton
                        icon={X}
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeliberationForm({
                          ...deliberationForm,
                          aggravatingFactors: deliberationForm.aggravatingFactors.filter((_, idx) => idx !== i)
                        })}
                      />
                    </Flex>
                  ))}
                </Stack>
              </Stack>
            </ContentGrid>

            {/* Add factor */}
            <Inline gap={2}>
              <Select
                value={newFactor.type}
                onChange={(e) => setNewFactor({ ...newFactor, type: e.target.value })}
              >
                <option value="mitigating">Attenuante</option>
                <option value="aggravating">Aggravante</option>
              </Select>
              <Input
                type="text"
                value={newFactor.value}
                onChange={(e) => setNewFactor({ ...newFactor, value: e.target.value })}
                className="flex-1"
                placeholder="Ajouter une circonstance..."
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFactor())}
              />
              <IconButton icon={Plus} onClick={addFactor} />
            </Inline>

            {(council.status === 'in_progress' || council.status === 'deliberation') && (
              <Button onClick={handleSaveDeliberation}>
                Enregistrer la deliberation
              </Button>
            )}
          </Stack>
        </TabPanel>

        {/* Decision Tab */}
        <TabPanel value="decision" activeValue={activeTab}>
          <Stack gap={4}>
            {council.decision?.type ? (
              // Show existing decision
              <Stack gap={4} className="py-4 border-b border-gray-100">
                <Title>Decision rendue</Title>
                <Stack gap={4}>
                  <LabelValue
                    label="Sanction"
                    value={
                      <Badge className={DECISION_TYPES.find(d => d.id === council.decision.type)?.color || 'bg-gray-500/10 text-gray-600'}>
                        {DECISION_TYPES.find(d => d.id === council.decision.type)?.label || council.decision.type}
                      </Badge>
                    }
                  />
                  {council.decision.details && (
                    <LabelValue label="Details" value={council.decision.details} />
                  )}
                  {council.decision.duration && (
                    <LabelValue label="Duree" value={council.decision.duration} />
                  )}
                  {council.decision.tigHours && (
                    <LabelValue label="Heures de TIG" value={`${council.decision.tigHours}h`} />
                  )}
                  {council.decision.conditions && council.decision.conditions.length > 0 && (
                    <Stack gap={1}>
                      <Small muted>Conditions</Small>
                      <ul className="list-disc list-inside text-gray-900">
                        {council.decision.conditions.map((cond, i) => (
                          <li key={i}>{cond}</li>
                        ))}
                      </ul>
                    </Stack>
                  )}
                  {council.decision.votingResult && (
                    <Inline gap={4}>
                      <Text variant="body" className="text-green-600">Pour: {council.decision.votingResult.for}</Text>
                      <Text variant="body" className="text-red-600">Contre: {council.decision.votingResult.against}</Text>
                      <Text variant="body" muted>Abstentions: {council.decision.votingResult.abstain}</Text>
                    </Inline>
                  )}
                </Stack>
              </Stack>
            ) : (
              // Decision form
              <Stack gap={4}>
                <FormField label="Type de decision" required>
                  <ContentGrid columns={3}>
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
                        <Text variant="value" className={
                          decisionForm.type === decision.id ? 'text-primary-600' : 'text-gray-700'
                        }>
                          {decision.label}
                        </Text>
                      </button>
                    ))}
                  </ContentGrid>
                </FormField>

                <FormField label="Details de la decision">
                  <Textarea
                    value={decisionForm.details}
                    onChange={(e) => setDecisionForm({ ...decisionForm, details: e.target.value })}
                    rows={3}
                    placeholder="Motivation de la decision..."
                  />
                </FormField>

                {decisionForm.type === 'temporary_exclusion' && (
                  <FormField label="Duree de l'exclusion">
                    <Input
                      type="text"
                      value={decisionForm.duration}
                      onChange={(e) => setDecisionForm({ ...decisionForm, duration: e.target.value })}
                      placeholder="Ex: 3 jours, 1 semaine"
                    />
                  </FormField>
                )}

                {decisionForm.type === 'tig' && (
                  <FormField label="Heures de TIG">
                    <Input
                      type="number"
                      min="1"
                      value={decisionForm.tigHours}
                      onChange={(e) => setDecisionForm({ ...decisionForm, tigHours: e.target.value })}
                      placeholder="Nombre d'heures"
                    />
                  </FormField>
                )}

                <FormField label="Conditions (optionnel)">
                  <Inline gap={2}>
                    <Input
                      type="text"
                      value={newCondition}
                      onChange={(e) => setNewCondition(e.target.value)}
                      className="flex-1"
                      placeholder="Ajouter une condition..."
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCondition())}
                    />
                    <IconButton icon={Plus} onClick={addCondition} />
                  </Inline>
                  {decisionForm.conditions.length > 0 && (
                    <Stack gap={0} className="mt-2">
                      {decisionForm.conditions.map((cond, i) => (
                        <Flex key={i} justify="between" className="py-2 border-b border-gray-100">
                          <Text variant="body">{cond}</Text>
                          <IconButton
                            icon={X}
                            variant="ghost"
                            size="sm"
                            onClick={() => setDecisionForm({
                              ...decisionForm,
                              conditions: decisionForm.conditions.filter((_, idx) => idx !== i)
                            })}
                          />
                        </Flex>
                      ))}
                    </Stack>
                  )}
                </FormField>

                <FormField label="Date d'effet">
                  <Input
                    type="date"
                    value={decisionForm.effectiveDate}
                    onChange={(e) => setDecisionForm({ ...decisionForm, effectiveDate: e.target.value })}
                  />
                </FormField>

                {council.status === 'deliberation' && (
                  <Button
                    onClick={handleRecordDecision}
                    disabled={!decisionForm.type}
                  >
                    Enregistrer la decision
                  </Button>
                )}
              </Stack>
            )}

            {/* Appeal section */}
            {council.appeal?.requested && (
              <Stack gap={4} className="py-4 border-t border-gray-100">
                <Inline gap={2}>
                  <History size={14} strokeWidth={1.5} />
                  <Title>Appel</Title>
                </Inline>
                <Stack gap={2} className="py-4 border-b border-gray-100">
                  <Flex justify="between">
                    <Text variant="value" className="text-violet-700">
                      Statut: {council.appeal.outcome === 'pending' ? 'En attente' :
                              council.appeal.outcome === 'upheld' ? 'Maintenue' :
                              council.appeal.outcome === 'modified' ? 'Modifiee' : 'Annulee'}
                    </Text>
                    <Muted className="text-violet-600">
                      {new Date(council.appeal.requestDate).toLocaleDateString('fr-FR')}
                    </Muted>
                  </Flex>
                  {council.appeal.reason && (
                    <Text variant="body" className="text-violet-700">{council.appeal.reason}</Text>
                  )}
                </Stack>
              </Stack>
            )}
          </Stack>
        </TabPanel>
      </Stack>
    </Modal>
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
      <Center className="h-96">
        <LoadingSpinner size="lg" />
      </Center>
    );
  }

  const stats = {
    total: councils.length,
    pending: councils.filter(c => ['incident_reported', 'scheduled', 'convocations_sent'].includes(c.status)).length,
    inProgress: councils.filter(c => ['in_progress', 'deliberation'].includes(c.status)).length,
    decided: councils.filter(c => ['decided', 'closed'].includes(c.status)).length,
    appealed: councils.filter(c => c.status === 'appealed').length,
  };

  const statusOptions = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'incident_reported', label: 'Incident signale' },
    { value: 'scheduled', label: 'Planifie' },
    { value: 'convocations_sent', label: 'Convocations envoyees' },
    { value: 'in_progress', label: 'En cours' },
    { value: 'deliberation', label: 'Deliberation' },
    { value: 'decided', label: 'Decision prise' },
    { value: 'appealed', label: 'En appel' },
    { value: 'closed', label: 'Cloture' },
  ];

  const columns = [
    {
      key: 'sessionCode',
      label: 'Dossier',
      render: (_, council) => (
        <Stack gap={0}>
          <Text variant="value">{council.sessionCode}</Text>
          <Muted>{new Date(council.createdAt).toLocaleDateString('fr-FR')}</Muted>
        </Stack>
      ),
    },
    {
      key: 'student',
      label: 'Etudiant',
      render: (_, council) => (
        <Inline gap={3}>
          <User size={14} strokeWidth={1.5} className="text-primary-600" />
          <Stack gap={0}>
            <Text variant="value">{council.student?.name}</Text>
            <Muted>{council.student?.matricule}</Muted>
          </Stack>
        </Inline>
      ),
    },
    {
      key: 'incident',
      label: 'Incident',
      render: (_, council) => {
        const cat = INCIDENT_CATEGORIES.find(c => c.id === council.incident?.category);
        return (
          <Stack gap={0}>
            <Text variant="value" className={cat?.color || 'text-gray-600'}>
              {cat?.label || 'Incident'}
            </Text>
            <Muted className="truncate max-w-xs">{council.incident?.description}</Muted>
          </Stack>
        );
      },
    },
    {
      key: 'scheduledDate',
      label: 'Date conseil',
      render: (_, council) => council.scheduledDate ? (
        <Text variant="body">
          {new Date(council.scheduledDate).toLocaleDateString('fr-FR')}
        </Text>
      ) : (
        <Muted>Non planifie</Muted>
      ),
    },
    {
      key: 'status',
      label: 'Statut',
      render: (_, council) => {
        const st = COUNCIL_STATUS[council.status] || COUNCIL_STATUS.incident_reported;
        return <Badge className={st.color}>{st.label}</Badge>;
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      align: 'right',
      render: (_, council) => (
        <Button variant="ghost" icon={Eye} onClick={() => setSelectedCouncil(council)}>
          Gerer
        </Button>
      ),
    },
  ];

  return (
    <Page>
      <PageHeader
        title="Conseils de Discipline"
        subtitle="Gestion des incidents et procedures disciplinaires"
        actions={
          <Inline gap={3}>
            <Button variant="ghost" icon={RefreshCw} onClick={fetchCouncils}>
              Actualiser
            </Button>
            <Button icon={Plus} onClick={() => setShowCreateModal(true)}>
              Signaler un incident
            </Button>
          </Inline>
        }
      />

      <StatsGrid columns={5}>
        <StatCard
          icon={Gavel}
          label="Total Dossiers"
          value={stats.total}
          color="primary"
        />
        <StatCard
          icon={AlertOctagon}
          label="En attente"
          value={stats.pending}
          color="orange"
        />
        <StatCard
          icon={Play}
          label="En cours"
          value={stats.inProgress}
          color="amber"
        />
        <StatCard
          icon={CheckCircle}
          label="Decides"
          value={stats.decided}
          color="green"
        />
        <StatCard
          icon={History}
          label="En appel"
          value={stats.appealed}
          color="purple"
        />
      </StatsGrid>

      <FilterBar
        search={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Rechercher par code ou etudiant..."
      >
        <FilterSelect
          value={statusFilter}
          onChange={setStatusFilter}
          options={statusOptions}
        />
      </FilterBar>

      {filteredCouncils.length === 0 ? (
        <EmptyState
          icon={Gavel}
          title="Aucun conseil de discipline"
          action={() => setShowCreateModal(true)}
          actionLabel="Signaler un incident"
        />
      ) : (
        <DataTable
          columns={columns}
          data={filteredCouncils}
          emptyMessage="Aucun conseil de discipline"
          emptyIcon={Gavel}
          onRowClick={setSelectedCouncil}
        />
      )}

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
    </Page>
  );
}
