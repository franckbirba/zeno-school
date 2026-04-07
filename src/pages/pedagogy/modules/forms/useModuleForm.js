import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useURLTab } from '../../../../hooks/useURLState';
import { useApiStore } from '../../../../store/apiStore';
import apiService from '../../../../services/apiService';
import { useToast } from '../../../../components/ui';

export default function useModuleForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const { toastProps, showToast } = useToast();
  const {
    pedagogicalTeam,
    modules, cursus,
    fetchModules, fetchCursus, fetchPedagogicalTeam,
    addModule: apiAddModule,
    updateModule: apiUpdateModule,
  } = useApiStore();

  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useURLTab('general');
  const [gradingTemplates, setGradingTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  const [formData, setFormData] = useState({
    code: '', name: '', title: '',
    section: 'bachelor', defaultGradingTemplate: '',
    category: 'programming', semester: 'S1',
    credits: 4, description: '',
    objectives: [], pedagogoIds: [], instructor: '',
    cursusId: '', status: 'upcoming',
    phases: [], gradingScale: [], competencyTargets: [],
    testType: 'technical', isAdmissionTest: false,
  });
  const [showLegacyGrading, setShowLegacyGrading] = useState(true);

  const [selectedPedagoToAdd, setSelectedPedagoToAdd] = useState('');
  const [newObjective, setNewObjective] = useState('');
  const [editingPhaseIndex, setEditingPhaseIndex] = useState(null);
  const [showAddPhaseForm, setShowAddPhaseForm] = useState(false);
  const [newPhase, setNewPhase] = useState({
    name: '', type: 'course', hours: 3, description: '',
    recurrence: 'once',
    recurrencePattern: { frequency: 1, weekdays: [], occurrences: 1 },
    defenseSlotDuration: 30, workMode: 'individual',
    groupSizeMin: 1, groupSizeMax: 1,
  });
  const [newGrading, setNewGrading] = useState({ name: '', weight: 0, type: 'tp' });
  const [draggedPhaseIndex, setDraggedPhaseIndex] = useState(null);

  // Fetch initial data
  useEffect(() => {
    if (modules.length === 0) fetchModules();
    if (cursus.length === 0) fetchCursus();
    if (pedagogicalTeam.length === 0) fetchPedagogicalTeam();
    loadGradingTemplates();
  }, [fetchModules, fetchCursus, fetchPedagogicalTeam, modules.length, cursus.length, pedagogicalTeam.length]);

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
          code: found.code || '', name: found.name || '', title: found.title || '',
          section: found.section || 'bachelor',
          defaultGradingTemplate: found.defaultGradingTemplate || '',
          category: found.category || 'programming',
          semester: found.semester || 'S1', credits: found.credits || 4,
          description: found.description || '', objectives: found.objectives || [],
          pedagogoIds, instructor: found.instructor || '',
          cursusId: found.cursusId || '', status: found.status || 'upcoming',
          phases: found.phases || [], gradingScale: found.gradingScale || [],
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

    const totalHoursCalc = formData.phases.reduce((sum, phase) => {
      const phaseHours = phase.hours || 0;
      const occurrences = phase.recurrence === 'once' ? 1 : (phase.recurrencePattern?.occurrences || 1);
      return sum + (phaseHours * occurrences);
    }, 0);

    if (formData.competencyTargets.length === 0) {
      const totalWeightCalc = formData.gradingScale.reduce((sum, g) => sum + g.weight, 0);
      if (formData.gradingScale.length > 0 && Math.abs(totalWeightCalc - 100) > 0.01) {
        showToast('Le total du bareme doit faire 100%', 'warning');
        setSubmitting(false);
        return;
      }
    }

    const selectedPedagos = pedagogicalTeam.filter(p => formData.pedagogoIds.includes(p.id));
    const instructor = selectedPedagos.map(p => `${p.firstName} ${p.lastName}`).join(' & ');

    try {
      const moduleData = { ...formData, instructor, hours: totalHoursCalc };
      if (isEditMode) {
        await apiUpdateModule(id, moduleData);
      } else {
        await apiAddModule(moduleData);
      }
      navigate('/modules');
    } catch (error) {
      console.error('Error saving module:', error);
      showToast(`Erreur: ${error.message}`, 'error');
      setSubmitting(false);
    }
  };

  // === Pedagogo helpers ===
  const addPedago = (pedagoId) => {
    if (!pedagoId || formData.pedagogoIds.includes(pedagoId)) return;
    setFormData({ ...formData, pedagogoIds: [...formData.pedagogoIds, pedagoId] });
    setSelectedPedagoToAdd('');
  };

  const removePedago = (pedagoId) => {
    setFormData({ ...formData, pedagogoIds: formData.pedagogoIds.filter(pid => pid !== pedagoId) });
  };

  // === Objective helpers ===
  const addObjective = () => {
    if (newObjective.trim()) {
      setFormData({ ...formData, objectives: [...formData.objectives, newObjective.trim()] });
      setNewObjective('');
    }
  };

  const removeObjective = (index) => {
    setFormData({ ...formData, objectives: formData.objectives.filter((_, i) => i !== index) });
  };

  // === Phase helpers ===
  const resetNewPhase = () => {
    setNewPhase({
      name: '', type: 'course', hours: 3, description: '',
      recurrence: 'once',
      recurrencePattern: { frequency: 1, weekdays: [], occurrences: 1 },
      defenseSlotDuration: 30, workMode: 'individual',
      groupSizeMin: 1, groupSizeMax: 1,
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

  // === Grading helpers ===
  const addGrading = () => {
    if (newGrading.name.trim() && newGrading.weight > 0) {
      setFormData({ ...formData, gradingScale: [...formData.gradingScale, { ...newGrading }] });
      setNewGrading({ name: '', weight: 0, type: 'tp' });
    }
  };

  const removeGrading = (index) => {
    setFormData({ ...formData, gradingScale: formData.gradingScale.filter((_, i) => i !== index) });
  };

  // === Drag and drop ===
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
      if (numWeight === 0) weights.splice(existingIdx, 1);
      else weights[existingIdx] = { ...weights[existingIdx], weight: numWeight };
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

  // Field updater helper
  const updateField = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

  return {
    // Navigation
    navigate, isEditMode,
    // Loading / submit
    loading, submitting, toastProps,
    // Tabs
    activeTab, setActiveTab,
    // Form data
    formData, setFormData, updateField,
    // Store data
    pedagogicalTeam, cursus, gradingTemplates, loadingTemplates,
    // Objectives
    newObjective, setNewObjective, addObjective, removeObjective,
    // Pedagogo
    selectedPedagoToAdd, setSelectedPedagoToAdd, addPedago, removePedago,
    // Phases
    showAddPhaseForm, setShowAddPhaseForm,
    editingPhaseIndex, newPhase, setNewPhase,
    addPhase, editPhase, cancelEditPhase, removePhase,
    toggleWeekday,
    draggedPhaseIndex,
    handlePhaseDragStart, handlePhaseDragOver, handlePhaseDragLeave,
    handlePhaseDrop, handlePhaseDragEnd,
    // Grading
    newGrading, setNewGrading, addGrading, removeGrading,
    showLegacyGrading, setShowLegacyGrading,
    // Competency
    cursusCompetencies,
    toggleCompetencyTarget, updateCompetencyTargetWeight, updatePhaseCompetencyWeight,
    // Computed
    totalWeight, totalHours,
    // Submit
    handleSubmit,
  };
}
