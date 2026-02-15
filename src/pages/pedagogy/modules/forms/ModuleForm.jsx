import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Plus,
  X,
  Trash2,
  Edit2,
  Clock,
  Calendar,
  BarChart3,
  GraduationCap,
  CheckCircle,
  GripVertical,
  Users,
  XCircle,
  Target,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { useAppStore } from '../../../../store/appStore';
import { useApiStore } from '../../../../store/apiStore';
import apiService from '../../../../services/apiService';
import {
  Page,
  Stack,
  Flex,
  Inline,
  Card,
  CardContent,
  ContentGrid,
  Button,
  IconButton,
  Badge,
  Alert,
  Tabs,
  Tab,
  TabPanel,
  FormField,
  Input,
  Select,
  Textarea,
  Checkbox,
  Title,
  Muted,
  Divider,
  LoadingState,
  PageHeader,
  Text,
  Strong,
  Grid,
  InfoRow,
  Description,
} from '../../../../components/ui';
import {
  MODULE_CATEGORIES,
  SEMESTERS,
  PHASE_TYPES,
  RECURRENCE_TYPES,
  WEEKDAYS,
  WORK_MODES,
} from '../components/constants';

export default function ModuleForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const { pedagogicalTeam } = useAppStore();
  const {
    modules,
    cursus,
    fetchModules,
    fetchCursus,
    addModule: apiAddModule,
    updateModule: apiUpdateModule,
  } = useApiStore();

  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [gradingTemplates, setGradingTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    title: '',
    section: 'bachelor',
    defaultGradingTemplate: '',
    category: 'programming',
    semester: 'S1',
    credits: 4,
    description: '',
    objectives: [],
    pedagogoIds: [],
    instructor: '',
    cursusId: '',
    status: 'upcoming',
    phases: [],
    gradingScale: [],
    competencyTargets: [],
    testType: 'technical',
    isAdmissionTest: false,
  });
  const [showLegacyGrading, setShowLegacyGrading] = useState(true);

  const [selectedPedagoToAdd, setSelectedPedagoToAdd] = useState('');
  const [newObjective, setNewObjective] = useState('');
  const [editingPhaseIndex, setEditingPhaseIndex] = useState(null);
  const [showAddPhaseForm, setShowAddPhaseForm] = useState(false);
  const [newPhase, setNewPhase] = useState({
    name: '',
    type: 'course',
    hours: 3,
    description: '',
    recurrence: 'once',
    recurrencePattern: { frequency: 1, weekdays: [], occurrences: 1 },
    defenseSlotDuration: 30,
    workMode: 'individual',
    groupSizeMin: 1,
    groupSizeMax: 1,
  });
  const [newGrading, setNewGrading] = useState({ name: '', weight: 0, type: 'tp' });
  const [draggedPhaseIndex, setDraggedPhaseIndex] = useState(null);

  // Fetch initial data
  useEffect(() => {
    if (modules.length === 0) fetchModules();
    if (cursus.length === 0) fetchCursus();
    loadGradingTemplates();
  }, [fetchModules, fetchCursus, modules.length, cursus.length]);

  // Load module for edit mode
  useEffect(() => {
    if (isEditMode && modules.length > 0) {
      const found = modules.find(m => String(m._id || m.id) === String(id));
      if (found) {
        let pedagogoIds = found.pedagogoIds || [];
        if (pedagogoIds.length === 0 && found.instructor) {
          const instructorNames = found.instructor.split(' & ');
          instructorNames.forEach(name => {
            const parts = name.trim().split(' ');
            if (parts.length >= 2) {
              const firstName = parts[0];
              const lastName = parts.slice(1).join(' ');
              const match = pedagogicalTeam.find(p =>
                p.firstName === firstName && p.lastName === lastName
              );
              if (match && !pedagogoIds.includes(match.id)) {
                pedagogoIds.push(match.id);
              }
            }
          });
        }

        setFormData({
          code: found.code || '',
          name: found.name || '',
          title: found.title || '',
          section: found.section || 'bachelor',
          defaultGradingTemplate: found.defaultGradingTemplate || '',
          category: found.category || 'programming',
          semester: found.semester || 'S1',
          credits: found.credits || 4,
          description: found.description || '',
          objectives: found.objectives || [],
          pedagogoIds,
          instructor: found.instructor || '',
          cursusId: found.cursusId || '',
          status: found.status || 'upcoming',
          phases: found.phases || [],
          gradingScale: found.gradingScale || [],
          competencyTargets: found.competencyTargets || [],
          testType: found.testType || 'technical',
          isAdmissionTest: found.isAdmissionTest || false,
        });
      }
      setLoading(false);
    }
  }, [modules, id, isEditMode, pedagogicalTeam]);

  const loadGradingTemplates = async () => {
    setLoadingTemplates(true);
    try {
      const templates = await apiService.request('/grading-templates');
      setGradingTemplates(templates || []);
    } catch (error) {
      console.error('[Modules] Erreur chargement templates:', error);
      setGradingTemplates([]);
    } finally {
      setLoadingTemplates(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    const totalHours = formData.phases.reduce((sum, phase) => {
      const phaseHours = phase.hours || 0;
      const occurrences = phase.recurrence === 'once' ? 1 : (phase.recurrencePattern?.occurrences || 1);
      return sum + (phaseHours * occurrences);
    }, 0);

    // Only validate legacy grading scale total when not using competency-based grading
    if (formData.competencyTargets.length === 0) {
      const totalWeight = formData.gradingScale.reduce((sum, g) => sum + g.weight, 0);
      if (formData.gradingScale.length > 0 && Math.abs(totalWeight - 100) > 0.01) {
        alert('Le total du bareme doit faire 100%');
        setSubmitting(false);
        return;
      }
    }

    const selectedPedagos = pedagogicalTeam.filter(p => formData.pedagogoIds.includes(p.id));
    const instructor = selectedPedagos.map(p => `${p.firstName} ${p.lastName}`).join(' & ');

    const moduleData = {
      ...formData,
      instructor,
      hours: totalHours,
    };

    try {
      if (isEditMode) {
        await apiUpdateModule(id, moduleData);
      } else {
        await apiAddModule(moduleData);
      }
      navigate('/modules');
    } catch (error) {
      console.error('Error saving module:', error);
      alert(`Erreur: ${error.message}`);
      setSubmitting(false);
    }
  };

  // === Helper functions ===
  const addPedago = (pedagoId) => {
    if (!pedagoId || formData.pedagogoIds.includes(pedagoId)) return;
    setFormData({ ...formData, pedagogoIds: [...formData.pedagogoIds, pedagoId] });
    setSelectedPedagoToAdd('');
  };

  const removePedago = (pedagoId) => {
    setFormData({ ...formData, pedagogoIds: formData.pedagogoIds.filter(id => id !== pedagoId) });
  };

  const addObjective = () => {
    if (newObjective.trim()) {
      setFormData({ ...formData, objectives: [...formData.objectives, newObjective.trim()] });
      setNewObjective('');
    }
  };

  const removeObjective = (index) => {
    setFormData({ ...formData, objectives: formData.objectives.filter((_, i) => i !== index) });
  };

  const resetNewPhase = () => {
    setNewPhase({
      name: '',
      type: 'course',
      hours: 3,
      description: '',
      recurrence: 'once',
      recurrencePattern: { frequency: 1, weekdays: [], occurrences: 1 },
      defenseSlotDuration: 30,
      workMode: 'individual',
      groupSizeMin: 1,
      groupSizeMax: 1,
    });
  };

  const addPhase = () => {
    if (newPhase.name.trim() && newPhase.hours > 0) {
      if (editingPhaseIndex !== null) {
        const updatedPhases = [...formData.phases];
        updatedPhases[editingPhaseIndex] = { ...newPhase, id: formData.phases[editingPhaseIndex].id || `phase-${Date.now()}` };
        setFormData({ ...formData, phases: updatedPhases });
        setEditingPhaseIndex(null);
      } else {
        setFormData({ ...formData, phases: [...formData.phases, { ...newPhase, id: `phase-${Date.now()}` }] });
        setShowAddPhaseForm(false);
      }
      resetNewPhase();
    }
  };

  const editPhase = (index) => {
    const phase = formData.phases[index];
    setNewPhase({ ...phase, defenseSlotDuration: phase.defenseSlotDuration || 30, workMode: phase.workMode || 'individual', groupSizeMin: phase.groupSizeMin || 1, groupSizeMax: phase.groupSizeMax || 1 });
    setEditingPhaseIndex(index);
    setShowAddPhaseForm(true);
  };

  const cancelEditPhase = () => {
    resetNewPhase();
    setEditingPhaseIndex(null);
  };

  const removePhase = (index) => {
    setFormData({ ...formData, phases: formData.phases.filter((_, i) => i !== index) });
    if (editingPhaseIndex === index) cancelEditPhase();
  };

  const toggleWeekday = (day) => {
    const weekdays = newPhase.recurrencePattern.weekdays;
    const updated = weekdays.includes(day) ? weekdays.filter(d => d !== day) : [...weekdays, day];
    setNewPhase({ ...newPhase, recurrencePattern: { ...newPhase.recurrencePattern, weekdays: updated } });
  };

  const addGrading = () => {
    if (newGrading.name.trim() && newGrading.weight > 0) {
      setFormData({ ...formData, gradingScale: [...formData.gradingScale, { ...newGrading }] });
      setNewGrading({ name: '', weight: 0, type: 'tp' });
    }
  };

  const removeGrading = (index) => {
    setFormData({ ...formData, gradingScale: formData.gradingScale.filter((_, i) => i !== index) });
  };

  // Drag and drop
  const handlePhaseDragStart = (e, index) => {
    setDraggedPhaseIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handlePhaseDragOver = (e, index) => {
    e.preventDefault();
    if (draggedPhaseIndex !== null && draggedPhaseIndex !== index) {
      e.currentTarget.style.borderColor = 'var(--accent-success)';
    }
  };

  const handlePhaseDragLeave = (e) => {
    e.currentTarget.style.borderColor = '';
  };

  const handlePhaseDrop = (e, dropIndex) => {
    e.preventDefault();
    e.currentTarget.style.borderColor = '';
    if (draggedPhaseIndex === null || draggedPhaseIndex === dropIndex) return;

    const newPhases = [...formData.phases];
    const draggedPhase = newPhases[draggedPhaseIndex];
    newPhases.splice(draggedPhaseIndex, 1);
    newPhases.splice(dropIndex, 0, draggedPhase);
    setFormData({ ...formData, phases: newPhases });
    setDraggedPhaseIndex(null);
  };

  const handlePhaseDragEnd = () => {
    setDraggedPhaseIndex(null);
  };

  // === Competency helpers ===
  const selectedCursus = cursus.find(c => String(c._id || c.id) === String(formData.cursusId));
  const cursusCompetencies = selectedCursus?.competencies || [];

  const toggleCompetencyTarget = (competencyId) => {
    const existing = formData.competencyTargets.find(ct => ct.competencyId === competencyId);
    if (existing) {
      setFormData({
        ...formData,
        competencyTargets: formData.competencyTargets.filter(ct => ct.competencyId !== competencyId),
        // Also clean up phase competencyWeights for this competency
        phases: formData.phases.map(p => ({
          ...p,
          competencyWeights: (p.competencyWeights || []).filter(cw => cw.competencyId !== competencyId),
        })),
      });
    } else {
      setFormData({
        ...formData,
        competencyTargets: [...formData.competencyTargets, { competencyId, weight: 1 }],
      });
    }
  };

  const updateCompetencyTargetWeight = (competencyId, weight) => {
    setFormData({
      ...formData,
      competencyTargets: formData.competencyTargets.map(ct =>
        ct.competencyId === competencyId ? { ...ct, weight: parseFloat(weight) || 0 } : ct
      ),
    });
  };

  const updatePhaseCompetencyWeight = (phaseIndex, competencyId, weight) => {
    const updatedPhases = [...formData.phases];
    const phase = { ...updatedPhases[phaseIndex] };
    const weights = [...(phase.competencyWeights || [])];
    const existingIdx = weights.findIndex(cw => cw.competencyId === competencyId);
    const numWeight = parseFloat(weight) || 0;

    if (existingIdx >= 0) {
      if (numWeight === 0) {
        weights.splice(existingIdx, 1);
      } else {
        weights[existingIdx] = { ...weights[existingIdx], weight: numWeight };
      }
    } else if (numWeight > 0) {
      weights.push({ competencyId, weight: numWeight });
    }

    phase.competencyWeights = weights;
    updatedPhases[phaseIndex] = phase;
    setFormData({ ...formData, phases: updatedPhases });
  };

  // Computed values
  const totalWeight = (formData.gradingScale || []).reduce((sum, g) => sum + g.weight, 0);
  const totalHours = (formData.phases || []).reduce((sum, phase) => {
    const phaseHours = phase.hours || 0;
    const occurrences = phase.recurrence === 'once' ? 1 : (phase.recurrencePattern?.occurrences || 1);
    return sum + (phaseHours * occurrences);
  }, 0);

  if (loading) {
    return (
      <Page>
        <LoadingState message="Chargement du module..." />
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader
        title={isEditMode ? 'Modifier le module' : 'Nouveau module'}
        subtitle={isEditMode && formData.name ? `${formData.code} - ${formData.name}` : undefined}
        backAction={() => navigate('/modules')}
      />

      <Card className="mt-4">
        <Tabs value={activeTab} onChange={setActiveTab}>
          <Tab value="general" icon={BookOpen}>General</Tab>
          <Tab value="phases" icon={Calendar}>Phases & Planning</Tab>
          <Tab value="grading" icon={Target}>Competences & Bareme</Tab>
        </Tabs>
      </Card>

      <form onSubmit={handleSubmit} className="mt-4">
        <TabPanel value="general" activeValue={activeTab}>
          <Card>
            <CardContent>
              <Stack gap={4}>
                <ContentGrid columns={2}>
                  <FormField label="Code module" required>
                    <Input
                      type="text"
                      required
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                      placeholder="Ex: B-CPE-100"
                      className="font-mono"
                    />
                  </FormField>
                  <FormField label="Semestre" required>
                    <Select
                      required
                      value={formData.semester}
                      onChange={(e) => setFormData({ ...formData, semester: e.target.value })}
                      fullWidth
                    >
                      {SEMESTERS.map(s => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </Select>
                  </FormField>
                </ContentGrid>

                <FormField label="Cursus">
                  <Select
                    value={formData.cursusId || ''}
                    onChange={(e) => setFormData({ ...formData, cursusId: e.target.value })}
                    fullWidth
                  >
                    <option value="">Aucun (a definir plus tard)</option>
                    {cursus.map(c => (
                      <option key={c._id || c.id} value={c._id || c.id}>{c.name}</option>
                    ))}
                  </Select>
                </FormField>

                <FormField label="Nom du module" required>
                  <Input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ex: Programmation C"
                  />
                </FormField>

                <FormField label="Titre complet (Epitech)">
                  <Input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Ex: G1 - Unix System Programming"
                  />
                  <Muted className="mt-1 text-xs">Titre complet incluant le code et la description</Muted>
                </FormField>

                <ContentGrid columns={2}>
                  <FormField label="Section (Epitech)">
                    <Select
                      value={formData.section}
                      onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                      fullWidth
                    >
                      <option value="bachelor">Bachelor</option>
                      <option value="master">Master</option>
                      <option value="foundation">Foundation</option>
                    </Select>
                  </FormField>
                  <FormField label="Template de notation">
                    {loadingTemplates ? (
                      <Muted className="px-3 py-2 bg-[var(--bg-secondary)] rounded-lg">Chargement...</Muted>
                    ) : (
                      <Select
                        value={formData.defaultGradingTemplate}
                        onChange={(e) => setFormData({ ...formData, defaultGradingTemplate: e.target.value })}
                        fullWidth
                      >
                        <option value="">Aucun (defaut)</option>
                        {gradingTemplates.map(template => (
                          <option key={template.name} value={template.name}>
                            {template.name} ({template.sourceModule || 'N/A'})
                          </option>
                        ))}
                      </Select>
                    )}
                  </FormField>
                </ContentGrid>

                <ContentGrid columns={2}>
                  <FormField label="Categorie" required>
                    <Select
                      required
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      fullWidth
                    >
                      {MODULE_CATEGORIES.map(c => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField label="Credits ECTS" required>
                    <Input
                      type="number"
                      required
                      min="1"
                      max="30"
                      value={formData.credits}
                      onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value) })}
                    />
                  </FormField>
                </ContentGrid>

                <FormField label="Description" required>
                  <Textarea
                    required
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    placeholder="Description du contenu du module..."
                  />
                </FormField>

                <FormField label="Objectifs pedagogiques">
                  <Flex gap={2} className="mb-2">
                    <Input
                      type="text"
                      value={newObjective}
                      onChange={(e) => setNewObjective(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addObjective())}
                      placeholder="Ajouter un objectif..."
                      className="flex-1"
                    />
                    <Button type="button" onClick={addObjective} variant="secondary" icon={Plus} />
                  </Flex>
                  {formData.objectives.length > 0 && (
                    <Stack gap={1}>
                      {formData.objectives.map((obj, i) => (
                        <Flex key={i} justify="between" align="center" className="py-2 border-b border-[var(--border-secondary)] text-sm">
                          <span>{obj}</span>
                          <IconButton icon={X} variant="danger-ghost" onClick={() => removeObjective(i)} />
                        </Flex>
                      ))}
                    </Stack>
                  )}
                </FormField>

                <FormField label="Intervenants / Responsables">
                  {formData.pedagogoIds.length > 0 && (
                    <Flex wrap gap={2} className="mb-2">
                      {formData.pedagogoIds.map(pedagoId => {
                        const pedago = pedagogicalTeam.find(p => p.id === pedagoId);
                        if (!pedago) return null;
                        return (
                          <Inline key={pedagoId} gap={1.5} className="px-3 py-1.5 bg-[var(--bg-secondary)] rounded-lg text-sm">
                            <Users size={14} />
                            <span>{pedago.firstName} {pedago.lastName}</span>
                            <IconButton icon={XCircle} size="sm" variant="danger-ghost" onClick={() => removePedago(pedagoId)} />
                          </Inline>
                        );
                      })}
                    </Flex>
                  )}
                  <Flex gap={2}>
                    <Select
                      value={selectedPedagoToAdd}
                      onChange={(e) => setSelectedPedagoToAdd(e.target.value)}
                      fullWidth
                    >
                      <option value="">Ajouter un intervenant...</option>
                      {pedagogicalTeam
                        .filter(p => !formData.pedagogoIds.includes(p.id))
                        .map(p => (
                          <option key={p.id} value={p.id}>{p.firstName} {p.lastName} ({p.role})</option>
                        ))}
                    </Select>
                    <Button type="button" onClick={() => addPedago(selectedPedagoToAdd)} disabled={!selectedPedagoToAdd} variant="primary-solid" icon={Plus} />
                  </Flex>
                </FormField>

                <FormField label="Statut">
                  <Select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    fullWidth
                  >
                    <option value="upcoming">A venir</option>
                    <option value="active">En cours</option>
                    <option value="completed">Termine</option>
                  </Select>
                </FormField>

              </Stack>
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value="phases" activeValue={activeTab}>
          <Card>
            <CardContent>
              <Stack gap={6}>
                <Alert variant="info" title="Configuration des phases">
                  Configurez les phases du module avec recurrence. Les phases seront automatiquement planifiees lors de l'affectation a une promotion.
                </Alert>

                {!showAddPhaseForm && editingPhaseIndex === null ? (
                  <Card
                    bordered
                    hover
                    onClick={() => setShowAddPhaseForm(true)}
                    className="py-4 border-dashed cursor-pointer"
                  >
                    <Flex justify="center" className="text-[var(--text-secondary)]">
                      <Inline gap={2}>
                        <Plus size={14} />
                        <span>Ajouter une phase</span>
                      </Inline>
                    </Flex>
                  </Card>
                ) : (
                  <Card className={`p-4 ${editingPhaseIndex !== null ? 'bg-[var(--bg-secondary)]' : ''}`}>
                    <Flex justify="between" className="mb-4">
                      <Title>{editingPhaseIndex !== null ? 'Modifier la phase' : 'Ajouter une phase'}</Title>
                      <Button type="button" variant="ghost" icon={X} onClick={() => { editingPhaseIndex !== null ? cancelEditPhase() : setShowAddPhaseForm(false); }}>Annuler</Button>
                    </Flex>

                    <Stack gap={4}>
                      <ContentGrid columns={2}>
                        <FormField label="Type de phase">
                          <Select value={newPhase.type} onChange={(e) => setNewPhase({ ...newPhase, type: e.target.value })} fullWidth>
                            {PHASE_TYPES.map(type => (<option key={type.id} value={type.id}>{type.label}</option>))}
                          </Select>
                        </FormField>
                        <FormField label="Nom de la phase">
                          <Input type="text" value={newPhase.name} onChange={(e) => setNewPhase({ ...newPhase, name: e.target.value })} placeholder="Ex: Introduction au C" />
                        </FormField>
                      </ContentGrid>

                      <ContentGrid columns={3}>
                        <FormField label="Duree (heures)">
                          <Input type="number" min="0.5" step="0.5" value={newPhase.hours} onChange={(e) => setNewPhase({ ...newPhase, hours: parseFloat(e.target.value) || 0 })} />
                        </FormField>
                        <FormField label="Recurrence" className="col-span-2">
                          <Select value={newPhase.recurrence} onChange={(e) => setNewPhase({ ...newPhase, recurrence: e.target.value })} fullWidth>
                            {RECURRENCE_TYPES.map(type => (<option key={type.id} value={type.id}>{type.label}</option>))}
                          </Select>
                        </FormField>
                      </ContentGrid>

                      {['tp', 'defense', 'exam', 'project', 'mini-project', 'workshop', 'bttf', 'rush', 'kickoff', 'bootcamp'].includes(newPhase.type) && (
                        <Card className="p-3">
                          <FormField label="Mode de travail">
                            <Select
                              value={newPhase.workMode}
                              onChange={(e) => {
                                const mode = WORK_MODES.find(m => m.id === e.target.value);
                                setNewPhase({ ...newPhase, workMode: e.target.value, groupSizeMin: mode?.groupSize[0] || 1, groupSizeMax: mode?.groupSize[1] || 1 });
                              }}
                              fullWidth
                            >
                              {WORK_MODES.map(mode => (<option key={mode.id} value={mode.id}>{mode.label}</option>))}
                            </Select>
                          </FormField>
                          {newPhase.workMode === 'custom' && (
                            <ContentGrid columns={2} className="mt-3">
                              <FormField label="Taille min du groupe">
                                <Input type="number" min="1" max="20" value={newPhase.groupSizeMin} onChange={(e) => setNewPhase({ ...newPhase, groupSizeMin: parseInt(e.target.value) || 1 })} />
                              </FormField>
                              <FormField label="Taille max du groupe">
                                <Input type="number" min="1" max="20" value={newPhase.groupSizeMax} onChange={(e) => setNewPhase({ ...newPhase, groupSizeMax: parseInt(e.target.value) || 1 })} />
                              </FormField>
                            </ContentGrid>
                          )}
                        </Card>
                      )}

                      {(newPhase.type === 'defense' || newPhase.type === 'exam') && (
                        <Card className="p-3">
                          <FormField label="Duree d'un creneau (minutes)">
                            <Inline gap={3}>
                              <Input type="number" min="10" max="120" step="5" value={newPhase.defenseSlotDuration} onChange={(e) => setNewPhase({ ...newPhase, defenseSlotDuration: parseInt(e.target.value) || 30 })} className="w-32" />
                              <Description>minutes par {newPhase.type === 'defense' ? 'soutenance' : 'examen'}</Description>
                            </Inline>
                          </FormField>
                        </Card>
                      )}

                      {newPhase.recurrence !== 'once' && (
                        <Card className="p-3">
                          <Stack gap={3}>
                            <ContentGrid columns={2}>
                              <FormField label={newPhase.recurrence === 'custom' ? 'Tous les X jours' : "Nombre d'occurrences"}>
                                <Input
                                  type="number"
                                  min="1"
                                  value={newPhase.recurrence === 'custom' ? newPhase.recurrencePattern.frequency : newPhase.recurrencePattern.occurrences}
                                  onChange={(e) => setNewPhase({ ...newPhase, recurrencePattern: { ...newPhase.recurrencePattern, [newPhase.recurrence === 'custom' ? 'frequency' : 'occurrences']: parseInt(e.target.value) || 1 } })}
                                />
                              </FormField>
                              {newPhase.recurrence === 'custom' && (
                                <FormField label="Nombre de repetitions">
                                  <Input type="number" min="1" value={newPhase.recurrencePattern.occurrences} onChange={(e) => setNewPhase({ ...newPhase, recurrencePattern: { ...newPhase.recurrencePattern, occurrences: parseInt(e.target.value) || 1 } })} />
                                </FormField>
                              )}
                            </ContentGrid>
                            {(newPhase.recurrence === 'weekly' || newPhase.recurrence === 'biweekly') && (
                              <FormField label="Jour(s) de la semaine">
                                <Inline gap={2}>
                                  {WEEKDAYS.map(day => (
                                    <Button key={day.id} type="button" onClick={() => toggleWeekday(day.id)} variant={newPhase.recurrencePattern.weekdays.includes(day.id) ? 'primary-solid' : 'secondary'}>{day.label}</Button>
                                  ))}
                                </Inline>
                              </FormField>
                            )}
                          </Stack>
                        </Card>
                      )}

                      <FormField label="Description (optionnelle)">
                        <Textarea value={newPhase.description} onChange={(e) => setNewPhase({ ...newPhase, description: e.target.value })} rows={2} placeholder="Details de la phase..." />
                      </FormField>

                      <Button type="button" onClick={addPhase} variant="primary-solid" icon={editingPhaseIndex !== null ? CheckCircle : Plus} className="w-full">
                        {editingPhaseIndex !== null ? 'Enregistrer les modifications' : 'Ajouter cette phase'}
                      </Button>
                    </Stack>
                  </Card>
                )}

                {formData.phases.length > 0 && (
                  <Stack gap={2}>
                    <Flex justify="between" className="mb-2">
                      <Title>Phases configurees ({formData.phases.length})</Title>
                      <Muted>
                        <Inline gap={1}>
                          <GripVertical size={14} />
                          Glisser-deposer pour reorganiser
                        </Inline>
                      </Muted>
                    </Flex>
                    {formData.phases.map((phase, i) => {
                      const phaseType = PHASE_TYPES.find(t => t.id === phase.type);
                      const PhaseIcon = phaseType?.icon || Calendar;
                      const recurrenceType = RECURRENCE_TYPES.find(t => t.id === phase.recurrence);
                      const phaseTotal = phase.hours * (phase.recurrence === 'once' ? 1 : phase.recurrencePattern?.occurrences || 1);

                      return (
                        <Card
                          key={i}
                          draggable
                          onDragStart={(e) => handlePhaseDragStart(e, i)}
                          onDragOver={(e) => handlePhaseDragOver(e, i)}
                          onDragLeave={handlePhaseDragLeave}
                          onDrop={(e) => handlePhaseDrop(e, i)}
                          onDragEnd={handlePhaseDragEnd}
                          bordered
                          className={`py-4 cursor-move ${draggedPhaseIndex === i ? 'opacity-50' : ''}`}
                        >
                          <Flex gap={3}>
                            <Flex className="w-8 flex-shrink-0 text-[var(--text-secondary)] cursor-grab active:cursor-grabbing">
                              <GripVertical size={14} />
                            </Flex>
                            <Flex gap={3} className="flex-1">
                              <Flex className="w-8 h-8 bg-[var(--bg-secondary)] rounded-lg flex-shrink-0 items-center justify-center">
                                <PhaseIcon size={14} className="text-[var(--text-secondary)]" />
                              </Flex>
                              <Stack gap={1} className="flex-1">
                                <Inline gap={2}>
                                  <Muted className="font-mono">#{i + 1}</Muted>
                                  <Title className="text-sm">{phase.name}</Title>
                                </Inline>
                                <Muted className="text-xs">{phaseType?.label}</Muted>
                                <Inline gap={3}>
                                  <InfoRow icon={Clock}>
                                    {phase.hours}h x {phase.recurrence === 'once' ? '1' : phase.recurrencePattern?.occurrences || 1} = {phaseTotal}h
                                  </InfoRow>
                                  <Badge variant="info">{recurrenceType?.label}</Badge>
                                  {phase.workMode && phase.workMode !== 'individual' && (
                                    <Badge variant="purple">{WORK_MODES.find(m => m.id === phase.workMode)?.label}</Badge>
                                  )}
                                </Inline>
                              </Stack>
                            </Flex>
                            <Inline gap={1}>
                              <IconButton icon={Edit2} onClick={() => editPhase(i)} title="Modifier" />
                              <IconButton icon={Trash2} variant="danger-ghost" onClick={() => removePhase(i)} title="Supprimer" />
                            </Inline>
                          </Flex>
                        </Card>
                      );
                    })}
                  </Stack>
                )}

                <Card className="py-4">
                  <Flex justify="between">
                    <Stack gap={0.5}>
                      <Muted className="uppercase tracking-wide text-xs">Volume horaire total</Muted>
                      <Muted className="text-xs">{formData.phases.length} phase{formData.phases.length > 1 ? 's' : ''} configuree{formData.phases.length > 1 ? 's' : ''}</Muted>
                    </Stack>
                    <Strong className="text-2xl">{totalHours}h</Strong>
                  </Flex>
                </Card>
              </Stack>
            </CardContent>
          </Card>
        </TabPanel>

        <TabPanel value="grading" activeValue={activeTab}>
          <Stack gap={4}>
            {/* Section A: Competences ciblees */}
            <Card>
              <CardContent>
                <Stack gap={4}>
                  <Inline gap={2}>
                    <Target size={14} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
                    <Title>Competences ciblees</Title>
                  </Inline>

                  {!formData.cursusId ? (
                    <Alert variant="warning">
                      Selectionnez un cursus dans l'onglet General pour definir les competences ciblees par ce module.
                    </Alert>
                  ) : cursusCompetencies.length === 0 ? (
                    <Alert variant="info">
                      Le cursus selectionne n'a pas encore de competences definies. Ajoutez-les dans la fiche du cursus.
                    </Alert>
                  ) : (
                    <>
                      <Muted className="text-xs">
                        Cochez les competences que ce module contribue a developper et attribuez un poids relatif a chacune.
                      </Muted>
                      <Stack gap={2}>
                        {cursusCompetencies.map(comp => {
                          const compId = String(comp._id);
                          const isSelected = formData.competencyTargets.some(ct => ct.competencyId === compId);
                          const target = formData.competencyTargets.find(ct => ct.competencyId === compId);

                          return (
                            <Flex
                              key={compId}
                              gap={3}
                              align="center"
                              className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                                isSelected
                                  ? 'border-[var(--accent-info)] bg-[var(--accent-info)]/5'
                                  : 'border-[var(--border-secondary)] hover:border-[var(--border-primary)]'
                              }`}
                              onClick={() => toggleCompetencyTarget(compId)}
                            >
                              <Checkbox
                                checked={isSelected}
                                onChange={() => {}}
                              />
                              <Badge variant="default" className="font-mono text-xs flex-shrink-0">{comp.code}</Badge>
                              <Stack gap={0} className="flex-1 min-w-0">
                                <Title className="text-sm truncate">{comp.name}</Title>
                                <Muted className="text-xs">
                                  Seuil: {comp.validationThreshold ?? 10}/20
                                  {comp.category && ` · ${comp.category}`}
                                </Muted>
                              </Stack>
                              {isSelected && (
                                <Flex gap={2} align="center" className="flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                                  <Muted className="text-xs">Poids:</Muted>
                                  <Input
                                    type="number"
                                    min="1"
                                    max="100"
                                    value={target?.weight || 1}
                                    onChange={(e) => updateCompetencyTargetWeight(compId, e.target.value)}
                                    className="w-20 text-center"
                                  />
                                </Flex>
                              )}
                            </Flex>
                          );
                        })}
                      </Stack>

                      {formData.competencyTargets.length > 0 && (
                        <Card className="py-3 bg-[var(--bg-secondary)]">
                          <Flex justify="between" align="center">
                            <Muted className="text-xs">
                              {formData.competencyTargets.length} competence{formData.competencyTargets.length > 1 ? 's' : ''} ciblee{formData.competencyTargets.length > 1 ? 's' : ''}
                            </Muted>
                            <Muted className="text-xs">
                              Poids total: {formData.competencyTargets.reduce((s, ct) => s + (ct.weight || 0), 0)}
                            </Muted>
                          </Flex>
                        </Card>
                      )}
                    </>
                  )}
                </Stack>
              </CardContent>
            </Card>

            {/* Section B: Activity-Competency Weight Matrix */}
            {formData.competencyTargets.length > 0 && formData.phases.length > 0 && (
              <Card>
                <CardContent>
                  <Stack gap={4}>
                    <Inline gap={2}>
                      <BarChart3 size={14} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
                      <Title>Poids par activite</Title>
                    </Inline>
                    <Muted className="text-xs">
                      Pour chaque phase, indiquez le poids de contribution a chaque competence. Laissez 0 si la phase ne cible pas cette competence.
                    </Muted>

                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border-collapse">
                        <thead>
                          <tr className="border-b border-[var(--border-secondary)]">
                            <th className="text-left py-2 pr-4 font-medium text-[var(--text-secondary)]">Phase / Activite</th>
                            {formData.competencyTargets.map(ct => {
                              const comp = cursusCompetencies.find(c => String(c._id) === ct.competencyId);
                              return (
                                <th key={ct.competencyId} className="text-center py-2 px-2 font-medium text-[var(--text-secondary)] min-w-[80px]">
                                  <Stack gap={0}>
                                    <Badge variant="default" className="font-mono text-[10px]">{comp?.code || '?'}</Badge>
                                    <Muted className="text-[10px] truncate max-w-[80px]">{comp?.name || ''}</Muted>
                                  </Stack>
                                </th>
                              );
                            })}
                          </tr>
                        </thead>
                        <tbody>
                          {formData.phases.map((phase, phaseIdx) => {
                            const phaseType = PHASE_TYPES.find(t => t.id === phase.type);
                            return (
                              <tr key={phaseIdx} className="border-b border-[var(--border-secondary)]">
                                <td className="py-2 pr-4">
                                  <Inline gap={2}>
                                    <Muted className="font-mono text-xs">#{phaseIdx + 1}</Muted>
                                    <span className="truncate">{phase.name}</span>
                                    <Badge variant="info" className="text-[10px]">{phaseType?.label || phase.type}</Badge>
                                  </Inline>
                                </td>
                                {formData.competencyTargets.map(ct => {
                                  const currentWeight = (phase.competencyWeights || []).find(
                                    cw => cw.competencyId === ct.competencyId
                                  )?.weight || 0;
                                  return (
                                    <td key={ct.competencyId} className="py-2 px-2 text-center">
                                      <Input
                                        type="number"
                                        min="0"
                                        max="100"
                                        value={currentWeight || ''}
                                        onChange={(e) => updatePhaseCompetencyWeight(phaseIdx, ct.competencyId, e.target.value)}
                                        placeholder="0"
                                        className="w-16 text-center mx-auto"
                                      />
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    <Alert variant="info" title="Comment ca marche">
                      Chaque cellule represente le poids de contribution d'une activite a une competence. Lors du calcul des notes,
                      le score d'une competence sera la moyenne ponderee des notes des activites qui la ciblent.
                    </Alert>
                  </Stack>
                </CardContent>
              </Card>
            )}

            {formData.competencyTargets.length > 0 && formData.phases.length === 0 && (
              <Alert variant="warning">
                Ajoutez des phases dans l'onglet "Phases & Planning" pour configurer la matrice de poids activite-competence.
              </Alert>
            )}

            {/* Section C: Legacy grading scale (collapsible) */}
            <Card>
              <CardContent>
                <Stack gap={4}>
                  <Flex
                    justify="between"
                    align="center"
                    className="cursor-pointer"
                    onClick={() => setShowLegacyGrading(!showLegacyGrading)}
                  >
                    <Inline gap={2}>
                      <BarChart3 size={14} strokeWidth={1.5} className="text-[var(--text-secondary)]" />
                      <Title>Bareme classique</Title>
                      {formData.competencyTargets.length > 0 && (
                        <Badge variant="default" className="text-[10px]">Ancien systeme</Badge>
                      )}
                    </Inline>
                    {showLegacyGrading ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </Flex>

                  {formData.competencyTargets.length > 0 && !showLegacyGrading && (
                    <Muted className="text-xs">
                      Ce module utilise le systeme par competences. Le bareme classique est conserve pour compatibilite.
                    </Muted>
                  )}

                  {showLegacyGrading && (
                    <Stack gap={4}>
                      {formData.defaultGradingTemplate && (
                        <Alert variant="success" title={`Template Epitech actif : ${formData.defaultGradingTemplate}`}>
                          Ce module utilise un template de notation Epitech.
                        </Alert>
                      )}

                      <Grid columns={4} gap={2} className="items-end">
                        <Input type="text" value={newGrading.name} onChange={(e) => setNewGrading({ ...newGrading, name: e.target.value })} placeholder="Nom de l'evaluation" className="col-span-2" />
                        <Input type="number" min="0" max="100" step="0.5" value={newGrading.weight || ''} onChange={(e) => setNewGrading({ ...newGrading, weight: parseFloat(e.target.value) || 0 })} placeholder="Poids %" />
                        <Select value={newGrading.type} onChange={(e) => setNewGrading({ ...newGrading, type: e.target.value })}>
                          <option value="tp">TP</option>
                          <option value="project">Project</option>
                          <option value="mini-project">Mini-project</option>
                          <option value="defense">Defense</option>
                          <option value="workshop">Workshop</option>
                          <option value="bttf">BTTF</option>
                          <option value="rush">Rush</option>
                          <option value="exam">Exam</option>
                          <option value="other">Autre</option>
                        </Select>
                      </Grid>
                      <Button type="button" onClick={addGrading} variant="primary-solid" icon={Plus}>Ajouter</Button>

                      {formData.gradingScale.length > 0 && (
                        <Stack gap={1}>
                          {formData.gradingScale.map((grading, i) => (
                            <Flex key={i} justify="between" align="center" className="py-3 border-b border-[var(--border-secondary)]">
                              <Inline gap={4}>
                                <Strong className="w-16 text-center text-lg text-[var(--accent-info)]">{grading.weight}%</Strong>
                                <Stack gap={0}>
                                  <Title className="text-sm">{grading.name}</Title>
                                  <Muted className="capitalize text-xs">{grading.type}</Muted>
                                </Stack>
                              </Inline>
                              <IconButton icon={Trash2} variant="danger-ghost" onClick={() => removeGrading(i)} />
                            </Flex>
                          ))}

                          <Card className={`py-4 ${Math.abs(totalWeight - 100) < 0.01 ? 'border-[var(--accent-success)]' : 'border-[var(--accent-warning)]'}`}>
                            <Flex justify="between" align="center">
                              <span className={Math.abs(totalWeight - 100) < 0.01 ? 'text-[var(--accent-success)]' : 'text-[var(--accent-warning)]'}>
                                Total du bareme
                              </span>
                              <Strong className={`text-xl ${Math.abs(totalWeight - 100) < 0.01 ? 'text-[var(--accent-success)]' : 'text-[var(--accent-warning)]'}`}>
                                {totalWeight}%
                              </Strong>
                            </Flex>
                            {Math.abs(totalWeight - 100) >= 0.01 && (
                              <Muted className="text-[var(--accent-warning)] mt-1 text-xs">Le total doit faire 100% pour valider le module</Muted>
                            )}
                          </Card>
                        </Stack>
                      )}
                    </Stack>
                  )}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </TabPanel>

        <Card className="mt-4">
          <CardContent>
            <Flex justify="between">
              <Button type="button" variant="ghost" onClick={() => navigate('/modules')}>Annuler</Button>
              <Button type="submit" variant="primary-solid" disabled={submitting || !formData.code || !formData.name}>
                {submitting ? 'Enregistrement...' : isEditMode ? 'Enregistrer' : 'Creer le module'}
              </Button>
            </Flex>
          </CardContent>
        </Card>
      </form>
    </Page>
  );
}
