import React, { useState, useEffect } from 'react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { useMoodleStore } from '../store/moodleStore';
import { MoodleService } from '../services/moodleService';
import apiService from '../services/apiService';
import { StatCard, Button, EmptyState, SearchInput, Select, Input, Textarea, Checkbox, FormField } from '../components/ui';
import {
  BookOpen,
  Plus,
  Search,
  Edit,
  Edit2,
  Trash2,
  X,
  Clock,
  Users,
  Award,
  Calendar,
  ChevronRight,
  Eye,
  GraduationCap,
  CheckCircle,
  AlertCircle,
  BarChart3,
  FileText,
  Target,
  Layers,
  Code,
  Database,
  Globe,
  Cpu,
  Palette,
  Settings,
  Copy,
  FolderTree,
  Play,
  School,
  Monitor,
  XCircle,
  GripVertical,
  Folder,
  FolderOpen,
  Wrench,
  Zap
} from 'lucide-react';

const MODULE_CATEGORIES = [
  { id: 'programming', label: 'Programmation', icon: Code, color: 'text-blue-600' },
  { id: 'web', label: 'Web Development', icon: Globe, color: 'text-green-600' },
  { id: 'data', label: 'Data & IA', icon: Database, color: 'text-purple-600' },
  { id: 'systems', label: 'Systemes & Reseaux', icon: Cpu, color: 'text-orange-600' },
  { id: 'design', label: 'Design & UX', icon: Palette, color: 'text-pink-600' },
  { id: 'soft_skills', label: 'Soft Skills', icon: Users, color: 'text-amber-600' },
  { id: 'project', label: 'Projet', icon: Target, color: 'text-red-600' },
];

const SEMESTERS = [
  { id: 'S1', label: 'Semestre 1' },
  { id: 'S2', label: 'Semestre 2' },
  { id: 'S3', label: 'Semestre 3' },
  { id: 'S4', label: 'Semestre 4' },
  { id: 'S5', label: 'Semestre 5' },
  { id: 'S6', label: 'Semestre 6' },
  { id: 'S7', label: 'Semestre 7' },
  { id: 'S8', label: 'Semestre 8' },
  { id: 'S9', label: 'Semestre 9' },
  { id: 'S10', label: 'Semestre 10' },
];

// Helper function to calculate total hours from phases
const calculateModuleHours = (module) => {
  if (!module.phases || module.phases.length === 0) {
    // If hours is an object {lecture, practical, project}, calculate total
    if (typeof module.hours === 'object' && module.hours !== null) {
      return (module.hours.lecture || 0) + (module.hours.practical || 0) + (module.hours.project || 0);
    }
    return module.hours || 0; // Fallback to direct hours field if no phases
  }
  const totalHours = module.phases.reduce((sum, phase) => {
    const phaseHours = phase.hours || 0;
    const occurrences = phase.recurrence === 'once' ? 1 : (phase.recurrencePattern?.occurrences || 1);
    return sum + (phaseHours * occurrences);
  }, 0);
  return Math.ceil(totalHours); // Round up to nearest integer
};

const ICON_MAP = {
  'Code': Code,
  'GraduationCap': GraduationCap,
  'Award': Award,
  'BookOpen': BookOpen,
  'FolderTree': FolderTree,
};

// Mock data removed - data comes from API


function ModuleCard({ module, onView, onEdit, onDelete }) {
  // Handle both old and new module format
  if (!module) return null;

  // Provide default values for missing fields
  const moduleCategory = module.category || 'programming';

  const category = MODULE_CATEGORIES.find(c => c.id === moduleCategory);
  const CategoryIcon = category?.icon || BookOpen;

  const statusConfig = {
    active: { label: 'En cours', color: 'text-green-600' },
    upcoming: { label: 'A venir', color: 'text-blue-600' },
    completed: { label: 'Termine', color: 'text-gray-500' },
  };
  const status = statusConfig[module.status] || statusConfig.upcoming;

  return (
    <div className="py-4 border-b border-gray-100 group">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gray-50 rounded-lg flex items-center justify-center">
            <CategoryIcon size={14} strokeWidth={1.5} className="text-gray-600" />
          </div>
          <div>
            <p className="text-xs font-mono text-gray-400">{module.code}</p>
            <h4 className="text-sm font-medium text-gray-900 group-hover:text-primary-600 transition-colors">
              {module.name}
            </h4>
          </div>
        </div>
        <span className={`text-xs font-medium ${status.color}`}>
          {status.label}
        </span>
      </div>

      <p className="text-sm text-gray-500 mb-3 line-clamp-2">{module.description}</p>

      <div className="flex items-center gap-6 mb-3">
        <div className="flex items-center gap-1.5">
          <Award size={14} strokeWidth={1.5} className="text-gray-400" />
          <span className="text-sm text-gray-600">{module.credits || 0} credits</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock size={14} strokeWidth={1.5} className="text-gray-400" />
          <span className="text-sm text-gray-600">{calculateModuleHours(module)}h</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Users size={14} strokeWidth={1.5} className="text-gray-400" />
          <span className="text-sm text-gray-600">{module.enrolledStudents || 0}</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
        <span>{category?.label || 'N/A'}</span>
        <span>{SEMESTERS.find(s => s.id === module.semester)?.label || module.semester}</span>
      </div>

      {module.averageGrade && (
        <div className="mb-2 flex items-center gap-2 text-sm">
          <span className="text-gray-500">Moyenne:</span>
          <span className="font-medium text-primary-600">{module.averageGrade}/20</span>
        </div>
      )}

      <div className="flex items-center justify-between pt-2">
        <span className="text-xs text-gray-400">{module.instructor || 'N/A'}</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onView(module)}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Eye size={14} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => onEdit(module)}
            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <Edit size={14} strokeWidth={1.5} />
          </button>
          <button
            onClick={() => onDelete(module._id || module.id)}
            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
          >
            <Trash2 size={14} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </div>
  );
}

function ModuleDetailModal({ module, onClose }) {
  if (!module) return null;

  const category = MODULE_CATEGORIES.find(c => c.id === module.category);
  const CategoryIcon = category?.icon || BookOpen;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-gray-100 sticky top-0 bg-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center">
                <CategoryIcon size={14} strokeWidth={1.5} className="text-gray-600" />
              </div>
              <div>
                <p className="text-xs font-mono text-gray-400">{module.code}</p>
                <h2 className="text-base font-medium text-gray-900">{module.name}</h2>
                <p className="text-sm text-gray-500">{category?.label || 'N/A'} - {SEMESTERS.find(s => s.id === module.semester)?.label || module.semester}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="px-5 py-4 space-y-5">
          <div className="flex items-center gap-8">
            <div>
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <Award size={14} strokeWidth={1.5} />
                <span className="text-xs uppercase tracking-wide">Credits</span>
              </div>
              <p className="text-lg font-semibold text-gray-900">{module.credits || 0}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <Clock size={14} strokeWidth={1.5} />
                <span className="text-xs uppercase tracking-wide">Heures</span>
              </div>
              <p className="text-lg font-semibold text-gray-900">{calculateModuleHours(module)}h</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <Users size={14} strokeWidth={1.5} />
                <span className="text-xs uppercase tracking-wide">Inscrits</span>
              </div>
              <p className="text-lg font-semibold text-gray-900">{module.enrolledStudents || 0}</p>
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-gray-400 mb-1">
                <BarChart3 size={14} strokeWidth={1.5} />
                <span className="text-xs uppercase tracking-wide">Moyenne</span>
              </div>
              <p className="text-lg font-semibold text-gray-900">{module.averageGrade || '-'}</p>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-900 mb-1">Description</h4>
            <p className="text-sm text-gray-600">{module.description || 'Aucune description'}</p>
          </div>

          {module.objectives && module.objectives.length > 0 && (
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Objectifs pedagogiques</h4>
              <ul className="space-y-1.5">
                {module.objectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle size={14} strokeWidth={1.5} className="text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-600">{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="py-3 border-b border-gray-100">
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Responsable</p>
              <p className="text-sm font-medium text-gray-900">{module.instructor || 'N/A'}</p>
            </div>
            <div className="py-3 border-b border-gray-100">
              <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Promotions</p>
              <div className="flex flex-wrap gap-1">
                {module.promotions && module.promotions.length > 0 ? (
                  module.promotions.map((p, i) => (
                    <span key={i} className="text-sm text-primary-600">
                      {p}{i < module.promotions.length - 1 ? ', ' : ''}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-400">Aucune</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-gray-100">
            <button className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5">
              <FileText size={14} strokeWidth={1.5} />
              Voir les notes
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800"
            >
              Fermer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const PHASE_TYPES = [
  { id: 'kickoff', label: 'Kickoff', icon: Play },
  { id: 'bootcamp', label: 'Bootcamp', icon: School },
  { id: 'course', label: 'Cours', icon: FileText },
  { id: 'tp', label: 'TP', icon: Monitor },
  { id: 'project', label: 'Project', icon: Folder },
  { id: 'mini-project', label: 'Mini-project', icon: FolderOpen },
  { id: 'workshop', label: 'Workshop', icon: Wrench },
  { id: 'bttf', label: 'BTTF (Back To The Future)', icon: Clock },
  { id: 'rush', label: 'Rush', icon: Zap },
  { id: 'defense', label: 'Defense (Soutenance)', icon: Award },
  { id: 'exam', label: 'Examen', icon: FileText },
  { id: 'meeting', label: 'Réunion', icon: Users },
  { id: 'other', label: 'Autre', icon: Calendar },
];

const RECURRENCE_TYPES = [
  { id: 'once', label: 'Une seule fois' },
  { id: 'daily', label: 'Quotidien' },
  { id: 'weekly', label: 'Hebdomadaire' },
  { id: 'biweekly', label: 'Toutes les 2 semaines' },
  { id: 'monthly', label: 'Mensuel' },
  { id: 'custom', label: 'Personnalisé' },
];

const WEEKDAYS = [
  { id: 1, label: 'Lun', full: 'Lundi' },
  { id: 2, label: 'Mar', full: 'Mardi' },
  { id: 3, label: 'Mer', full: 'Mercredi' },
  { id: 4, label: 'Jeu', full: 'Jeudi' },
  { id: 5, label: 'Ven', full: 'Vendredi' },
  { id: 6, label: 'Sam', full: 'Samedi' },
  { id: 0, label: 'Dim', full: 'Dimanche' },
];

const WORK_MODES = [
  { id: 'individual', label: 'Individuel', icon: Users, groupSize: [1, 1] },
  { id: 'pair', label: 'Binôme', icon: Users, groupSize: [2, 2] },
  { id: 'small_group', label: 'Petit groupe (3-6)', icon: Users, groupSize: [3, 6] },
  { id: 'large_group', label: 'Grand groupe (7+)', icon: Users, groupSize: [7, 12] },
  { id: 'custom', label: 'Personnalisé', icon: Users, groupSize: [1, 20] },
];

function AddModuleModal({ onClose, onAdd, editModule, cursus }) {
  const { pedagogicalTeam } = useAppStore();
  const { isConfigured } = useMoodleStore();
  const [activeTab, setActiveTab] = useState('general');
  const [availableQuizzes, setAvailableQuizzes] = useState([]);
  const [loadingQuizzes, setLoadingQuizzes] = useState(false);
  const [quizzesError, setQuizzesError] = useState(null);
  const [gradingTemplates, setGradingTemplates] = useState([]);
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  // Merge editModule with default values to ensure all properties exist
  const initialFormData = editModule ? (() => {
    // Try to migrate old instructor text field to pedagogoIds if needed
    let pedagogoIds = editModule.pedagogoIds || [];

    // If no pedagogoIds but has instructor text, try to find matching pedagogos
    if (pedagogoIds.length === 0 && editModule.instructor) {
      const instructorNames = editModule.instructor.split(' & ');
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

    return {
      code: editModule.code || '',
      name: editModule.name || '',
      title: editModule.title || '', // NEW: Full title (e.g., "G1 - Unix System Programming")
      section: editModule.section || 'bachelor', // NEW: bachelor/master/foundation
      defaultGradingTemplate: editModule.defaultGradingTemplate || '', // NEW: Template name
      category: editModule.category || 'programming',
      semester: editModule.semester || 'S1',
      credits: editModule.credits || 4,
      description: editModule.description || '',
      objectives: editModule.objectives || [],
      pedagogoIds,
      instructor: editModule.instructor || '', // Kept for backward compatibility
      promotions: editModule.promotions || [],
      status: editModule.status || 'upcoming',
      // Generic phases array
      phases: editModule.phases || [],
      // Barème de notation with defaults
      gradingScale: editModule.gradingScale || [],
      // Moodle integration fields
      moodleQuizId: editModule.moodleQuizId || '',
      testType: editModule.testType || 'technical',
      isAdmissionTest: editModule.isAdmissionTest || false,
    };
  })() : {
    code: '',
    name: '',
    title: '', // NEW
    section: 'bachelor', // NEW
    defaultGradingTemplate: '', // NEW
    category: 'programming',
    semester: 'S1',
    credits: 4,
    description: '',
    objectives: [],
    pedagogoIds: [],
    instructor: '',
    promotions: [],
    status: 'upcoming',
    phases: [],
    gradingScale: [],
    moodleQuizId: '',
    testType: 'technical',
    isAdmissionTest: false,
  };

  const [formData, setFormData] = useState(initialFormData);
  const [selectedPedagoToAdd, setSelectedPedagoToAdd] = useState('');
  const [newObjective, setNewObjective] = useState('');
  const [editingPhaseIndex, setEditingPhaseIndex] = useState(null);
  const [newPhase, setNewPhase] = useState({
    name: '',
    type: 'course',
    hours: 3,
    description: '',
    recurrence: 'once',
    recurrencePattern: {
      frequency: 1,
      weekdays: [],
      occurrences: 1,
    },
    defenseSlotDuration: 30, // For defense type: duration of each slot in minutes
    workMode: 'individual', // individual, pair, small_group, large_group
    groupSizeMin: 1,
    groupSizeMax: 1,
  });
  const [newGrading, setNewGrading] = useState({ name: '', weight: 0, type: 'tp' });
  const [draggedPhaseIndex, setDraggedPhaseIndex] = useState(null);
  const [showAddPhaseForm, setShowAddPhaseForm] = useState(false);

  // Charger les quiz Moodle disponibles
  useEffect(() => {
    const loadQuizzes = async () => {
      if (!isConfigured()) {
        return; // Pas de config Moodle, ne pas charger
      }

      setLoadingQuizzes(true);
      setQuizzesError(null);

      try {
        const moodleService = new MoodleService();
        const quizzes = await moodleService.getAvailableQuizzes();
        setAvailableQuizzes(quizzes);
        console.log(`[Modules] ${quizzes.length} quiz chargés depuis Moodle`);
      } catch (err) {
        console.error('[Modules] Erreur chargement quiz:', err);
        setQuizzesError(err.message);
      } finally {
        setLoadingQuizzes(false);
      }
    };

    loadQuizzes();
  }, [isConfigured]); // Charger une seule fois au montage

  // Charger les templates de notation disponibles
  useEffect(() => {
    const loadGradingTemplates = async () => {
      setLoadingTemplates(true);
      try {
        const templates = await apiService.request('/grading-templates');
        setGradingTemplates(templates);
        console.log(`[Modules] ${templates.length} templates de notation chargés`);
      } catch (error) {
        console.error('[Modules] Erreur chargement templates:', error);
        setGradingTemplates([]);
      } finally {
        setLoadingTemplates(false);
      }
    };

    loadGradingTemplates();
  }, []);

  // Drag & Drop handlers for phases
  const handlePhaseDragStart = (e, index) => {
    setDraggedPhaseIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handlePhaseDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    // Add visual feedback
    if (draggedPhaseIndex !== null && draggedPhaseIndex !== index) {
      e.currentTarget.classList.add('border-primary-500', 'bg-primary-50');
    }
  };

  const handlePhaseDragLeave = (e) => {
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50');
  };

  const handlePhaseDrop = (e, dropIndex) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50');

    if (draggedPhaseIndex === null || draggedPhaseIndex === dropIndex) {
      return;
    }

    const newPhases = [...formData.phases];
    const draggedPhase = newPhases[draggedPhaseIndex];

    // Remove from old position
    newPhases.splice(draggedPhaseIndex, 1);

    // Insert at new position
    newPhases.splice(dropIndex, 0, draggedPhase);

    setFormData({ ...formData, phases: newPhases });
    setDraggedPhaseIndex(null);
  };

  const handlePhaseDragEnd = () => {
    setDraggedPhaseIndex(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Calculate total hours from all phases
    const totalHours = formData.phases.reduce((sum, phase) => {
      const phaseHours = phase.hours || 0;
      const occurrences = phase.recurrence === 'once' ? 1 : (phase.recurrencePattern?.occurrences || 1);
      return sum + (phaseHours * occurrences);
    }, 0);

    // Validate grading scale totals 100%
    const totalWeight = formData.gradingScale.reduce((sum, g) => sum + g.weight, 0);
    if (formData.gradingScale.length > 0 && Math.abs(totalWeight - 100) > 0.01) {
      console.warn('Le total du barème doit faire 100%');
      return;
    }

    // Compute instructor field from pedagogoIds for backward compatibility
    const selectedPedagos = pedagogicalTeam.filter(p => formData.pedagogoIds.includes(p.id));
    const instructor = selectedPedagos.map(p => `${p.firstName} ${p.lastName}`).join(' & ');

    onAdd({
      ...formData,
      instructor,
      hours: totalHours,
      id: editModule?.id || Date.now(),
      enrolledStudents: editModule?.enrolledStudents || 0,
      averageGrade: editModule?.averageGrade || null,
    });
    onClose();
  };

  const addPedago = (pedagoId) => {
    if (!pedagoId || formData.pedagogoIds.includes(pedagoId)) return;

    setFormData({
      ...formData,
      pedagogoIds: [...formData.pedagogoIds, pedagoId],
    });
    setSelectedPedagoToAdd('');
  };

  const removePedago = (pedagoId) => {
    setFormData({
      ...formData,
      pedagogoIds: formData.pedagogoIds.filter(id => id !== pedagoId),
    });
  };

  const addObjective = () => {
    if (newObjective.trim()) {
      setFormData({...formData, objectives: [...formData.objectives, newObjective.trim()]});
      setNewObjective('');
    }
  };

  const removeObjective = (index) => {
    setFormData({
      ...formData,
      objectives: formData.objectives.filter((_, i) => i !== index)
    });
  };

  const addPhase = () => {
    if (newPhase.name.trim() && newPhase.hours > 0) {
      if (editingPhaseIndex !== null) {
        // Update existing phase
        const updatedPhases = [...formData.phases];
        updatedPhases[editingPhaseIndex] = {
          ...newPhase,
          id: formData.phases[editingPhaseIndex].id || `phase-${Date.now()}`
        };
        setFormData({
          ...formData,
          phases: updatedPhases
        });
        setEditingPhaseIndex(null);
      } else {
        // Add new phase
        setFormData({
          ...formData,
          phases: [...formData.phases, {
            ...newPhase,
            id: `phase-${Date.now()}`
          }]
        });
        setShowAddPhaseForm(false); // Fermer le formulaire après ajout
      }
      setNewPhase({
        name: '',
        type: 'course',
        hours: 3,
        description: '',
        recurrence: 'once',
        recurrencePattern: {
          frequency: 1,
          weekdays: [],
          occurrences: 1,
        },
        defenseSlotDuration: 30,
        workMode: 'individual',
        groupSizeMin: 1,
        groupSizeMax: 1,
      });
    }
  };

  const editPhase = (index) => {
    const phase = formData.phases[index];
    setNewPhase({
      ...phase,
      defenseSlotDuration: phase.defenseSlotDuration || 30,
      workMode: phase.workMode || 'individual',
      groupSizeMin: phase.groupSizeMin || 1,
      groupSizeMax: phase.groupSizeMax || 1,
    });
    setEditingPhaseIndex(index);
    setShowAddPhaseForm(true); // Ouvrir le formulaire en mode édition
  };

  const cancelEditPhase = () => {
    setNewPhase({
      name: '',
      type: 'course',
      hours: 3,
      description: '',
      recurrence: 'once',
      recurrencePattern: {
        frequency: 1,
        weekdays: [],
        occurrences: 1,
      },
      defenseSlotDuration: 30,
      workMode: 'individual',
      groupSizeMin: 1,
      groupSizeMax: 1,
    });
    setEditingPhaseIndex(null);
  };

  const removePhase = (index) => {
    setFormData({...formData, phases: formData.phases.filter((_, i) => i !== index)});
    if (editingPhaseIndex === index) {
      cancelEditPhase();
    }
  };

  const toggleWeekday = (day) => {
    const weekdays = newPhase.recurrencePattern.weekdays;
    const updated = weekdays.includes(day)
      ? weekdays.filter(d => d !== day)
      : [...weekdays, day];
    setNewPhase({
      ...newPhase,
      recurrencePattern: { ...newPhase.recurrencePattern, weekdays: updated }
    });
  };

  const addGrading = () => {
    if (newGrading.name.trim() && newGrading.weight > 0) {
      setFormData({...formData, gradingScale: [...formData.gradingScale, {...newGrading}]});
      setNewGrading({ name: '', weight: 0, type: 'tp' });
    }
  };

  const removeGrading = (index) => {
    setFormData({...formData, gradingScale: formData.gradingScale.filter((_, i) => i !== index)});
  };

  const totalWeight = (formData.gradingScale || []).reduce((sum, g) => sum + g.weight, 0);
  const totalHours = (formData.phases || []).reduce((sum, phase) => {
    const phaseHours = phase.hours || 0;
    const occurrences = phase.recurrence === 'once' ? 1 : (phase.recurrencePattern?.occurrences || 1);
    return sum + (phaseHours * occurrences);
  }, 0);

  const tabs = [
    { id: 'general', label: 'Général', icon: BookOpen },
    { id: 'phases', label: 'Phases & Planning', icon: Calendar },
    { id: 'grading', label: 'Barème', icon: BarChart3 },
  ];

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="px-5 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-base font-medium text-gray-900">
                {editModule ? 'Modifier le module' : 'Nouveau module'}
              </h2>
              {editModule && formData.name && (
                <p className="text-sm text-gray-500 mt-0.5">
                  {formData.code} - {formData.name}
                </p>
              )}
            </div>
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-sm rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon size={14} strokeWidth={1.5} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          {/* Onglet General */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Code module" required>
                  <Input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    placeholder="Ex: B-CPE-100"
                    className="font-mono"
                  />
                </FormField>
                <FormField label="Semestre" required>
                  <Select
                    required
                    value={formData.semester}
                    onChange={(e) => setFormData({...formData, semester: e.target.value})}
                    fullWidth
                  >
                    {SEMESTERS.map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </Select>
                </FormField>
              </div>

              <FormField label="Cursus">
                <Select
                  value={formData.cursusId || ''}
                  onChange={(e) => setFormData({...formData, cursusId: e.target.value})}
                  fullWidth
                >
                  <option value="">Aucun (a definir plus tard)</option>
                  {cursus.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </Select>
              </FormField>

              <FormField label="Nom du module" required>
                <Input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Ex: Programmation C"
                />
              </FormField>

              {/* Nouveaux champs Epitech */}
              <FormField label="Titre complet (Epitech)">
                <Input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Ex: G1 - Unix System Programming"
                />
                <p className="text-xs text-gray-400 mt-1">Titre complet incluant le code et la description</p>
              </FormField>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Section (Epitech)">
                  <Select
                    value={formData.section}
                    onChange={(e) => setFormData({...formData, section: e.target.value})}
                    fullWidth
                  >
                    <option value="bachelor">Bachelor</option>
                    <option value="master">Master</option>
                    <option value="foundation">Foundation</option>
                  </Select>
                </FormField>
                <FormField label="Template de notation">
                  {loadingTemplates ? (
                    <div className="px-3 py-2 text-sm text-gray-500 bg-gray-50 rounded-lg">
                      Chargement...
                    </div>
                  ) : (
                    <Select
                      value={formData.defaultGradingTemplate}
                      onChange={(e) => setFormData({...formData, defaultGradingTemplate: e.target.value})}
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
                  <p className="text-xs text-gray-400 mt-1">
                    Template de criteres et competences Epitech
                  </p>
                </FormField>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <FormField label="Categorie" required>
                  <Select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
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
                    onChange={(e) => setFormData({...formData, credits: parseInt(e.target.value)})}
                  />
                </FormField>
              </div>

              <FormField label="Description" required>
                <Textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                  placeholder="Description du contenu du module..."
                />
              </FormField>

              <FormField label="Objectifs pedagogiques">
                <div className="flex gap-2 mb-2">
                  <Input
                    type="text"
                    value={newObjective}
                    onChange={(e) => setNewObjective(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addObjective())}
                    placeholder="Ajouter un objectif..."
                    className="flex-1"
                  />
                  <button
                    type="button"
                    onClick={addObjective}
                    className="px-3 py-2 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <Plus size={14} strokeWidth={1.5} />
                  </button>
                </div>
                {formData.objectives.length > 0 && (
                  <ul className="space-y-1">
                    {formData.objectives.map((obj, i) => (
                      <li key={i} className="flex items-center justify-between py-2 border-b border-gray-100 text-sm">
                        <span className="text-gray-700">{obj}</span>
                        <button type="button" onClick={() => removeObjective(i)} className="p-1 text-gray-400 hover:text-red-500">
                          <X size={14} strokeWidth={1.5} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </FormField>

              {/* Intervenants (Pedagogos) - Multi-select with chips */}
              <FormField label="Intervenants / Responsables">
                {/* Selected pedagogos as chips */}
                {formData.pedagogoIds.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.pedagogoIds.map(pedagoId => {
                      const pedago = pedagogicalTeam.find(p => p.id === pedagoId);
                      if (!pedago) return null;

                      return (
                        <div
                          key={pedagoId}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-primary-600 text-sm font-medium"
                        >
                          <Users size={14} strokeWidth={1.5} />
                          <span>{pedago.firstName} {pedago.lastName}</span>
                          <button
                            type="button"
                            onClick={() => removePedago(pedagoId)}
                            className="p-0.5 hover:text-red-500 transition-colors"
                          >
                            <XCircle size={14} strokeWidth={1.5} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Add pedagogo selector */}
                <div className="flex gap-2">
                  <Select
                    value={selectedPedagoToAdd}
                    onChange={(e) => setSelectedPedagoToAdd(e.target.value)}
                    fullWidth
                  >
                    <option value="">Ajouter un intervenant...</option>
                    {pedagogicalTeam
                      .filter(p => !formData.pedagogoIds.includes(p.id))
                      .map(p => (
                        <option key={p.id} value={p.id}>
                          {p.firstName} {p.lastName} ({p.role})
                        </option>
                      ))}
                  </Select>
                  <button
                    type="button"
                    onClick={() => addPedago(selectedPedagoToAdd)}
                    disabled={!selectedPedagoToAdd}
                    className="px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <Plus size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </FormField>

              <FormField label="Statut">
                <Select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  fullWidth
                >
                  <option value="upcoming">A venir</option>
                  <option value="active">En cours</option>
                  <option value="completed">Termine</option>
                </Select>
              </FormField>

              {/* Moodle Integration Section */}
              <div className="mt-6 pt-6 border-t border-gray-100">
                <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
                  <GraduationCap size={14} strokeWidth={1.5} className="text-primary-600" />
                  Integration Moodle
                </h3>

                <div className="space-y-4">
                  {/* Avertissement si Moodle non configure */}
                  {!isConfigured() && (
                    <div className="py-3 px-4 text-sm text-amber-700 border-l-2 border-amber-400">
                      Moodle n'est pas configure. Configurez Moodle dans Parametres - Integrations pour recuperer automatiquement la liste des quiz.
                    </div>
                  )}

                  {/* Afficher une erreur si le chargement a echoue */}
                  {quizzesError && (
                    <div className="py-3 px-4 text-sm text-red-700 border-l-2 border-red-400">
                      Erreur lors du chargement des quiz : {quizzesError}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <FormField label={`Quiz Moodle ${loadingQuizzes ? '(Chargement...)' : ''}`}>
                      <Select
                        value={formData.moodleQuizId}
                        onChange={(e) => setFormData({...formData, moodleQuizId: e.target.value})}
                        disabled={loadingQuizzes || !isConfigured()}
                        fullWidth
                      >
                        <option value="">-- Selectionner un quiz --</option>
                        {availableQuizzes.map(quiz => (
                          <option key={quiz.id} value={quiz.id}>
                            {quiz.name} ({quiz.course}) - ID: {quiz.id}
                          </option>
                        ))}
                      </Select>
                      <p className="text-xs text-gray-400 mt-1">
                        {availableQuizzes.length > 0
                          ? `${availableQuizzes.length} quiz disponible${availableQuizzes.length > 1 ? 's' : ''}`
                          : 'Aucun quiz disponible'}
                      </p>
                    </FormField>

                    <FormField label="Type de test">
                      <Select
                        value={formData.testType}
                        onChange={(e) => setFormData({...formData, testType: e.target.value})}
                        fullWidth
                      >
                        <option value="technical">Technique</option>
                        <option value="diagnostic">Diagnostic</option>
                        <option value="soft-skills">Soft Skills</option>
                        <option value="language">Langue</option>
                        <option value="project">Projet</option>
                      </Select>
                    </FormField>
                  </div>

                  <div>
                    <Checkbox
                      label="Utiliser comme test d'admission"
                      checked={formData.isAdmissionTest}
                      onChange={(e) => setFormData({...formData, isAdmissionTest: e.target.checked})}
                    />
                    <p className="text-xs text-gray-400 mt-1 ml-6">
                      Si active, ce module pourra etre propose aux candidats dans le pipeline d'admission
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Onglet Phases & Planning */}
          {activeTab === 'phases' && (
            <div className="space-y-6">
              <div className="py-3 px-4 text-sm text-blue-700 border-l-2 border-blue-400 space-y-1">
                <p>
                  <strong>Nouveau:</strong> Configurez les phases du module avec recurrence. Les phases seront automatiquement planifiees lors de l'affectation a une promotion.
                </p>
                <p className="text-blue-600 flex items-center gap-1.5">
                  <GripVertical size={14} strokeWidth={1.5} />
                  <strong>Astuce:</strong> L'ordre des phases determine l'ordre chronologique dans le planning. Utilisez le glisser-deposer pour reorganiser.
                </p>
              </div>

              {/* Add Phase Button/Form */}
              {!showAddPhaseForm && editingPhaseIndex === null ? (
                <button
                  type="button"
                  onClick={() => setShowAddPhaseForm(true)}
                  className="w-full py-4 border border-dashed border-gray-200 rounded-lg hover:border-gray-300 transition-all group"
                >
                  <div className="flex items-center justify-center gap-2 text-gray-500 group-hover:text-gray-700">
                    <Plus size={14} strokeWidth={1.5} />
                    <span className="text-sm">Ajouter une phase</span>
                  </div>
                </button>
              ) : (
                <div className={`p-4 border border-gray-100 rounded-lg ${editingPhaseIndex !== null ? 'bg-primary-50/50' : ''}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-medium text-gray-900">
                      {editingPhaseIndex !== null ? 'Modifier la phase' : 'Ajouter une phase'}
                    </h4>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingPhaseIndex !== null) {
                          cancelEditPhase();
                        } else {
                          setShowAddPhaseForm(false);
                        }
                      }}
                      className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1"
                    >
                      <X size={14} strokeWidth={1.5} />
                      Annuler
                    </button>
                  </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <FormField label="Type de phase">
                    <Select
                      value={newPhase.type}
                      onChange={(e) => setNewPhase({...newPhase, type: e.target.value})}
                      fullWidth
                    >
                      {PHASE_TYPES.map(type => (
                        <option key={type.id} value={type.id}>{type.label}</option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField label="Nom de la phase">
                    <Input
                      type="text"
                      value={newPhase.name}
                      onChange={(e) => setNewPhase({...newPhase, name: e.target.value})}
                      placeholder="Ex: Introduction au C"
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <FormField label="Durée (heures)">
                    <Input
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={newPhase.hours}
                      onChange={(e) => setNewPhase({...newPhase, hours: parseFloat(e.target.value) || 0})}
                    />
                  </FormField>
                  <div className="col-span-2">
                    <FormField label="Récurrence">
                      <Select
                        value={newPhase.recurrence}
                        onChange={(e) => setNewPhase({...newPhase, recurrence: e.target.value})}
                        fullWidth
                      >
                        {RECURRENCE_TYPES.map(type => (
                          <option key={type.id} value={type.id}>{type.label}</option>
                        ))}
                      </Select>
                    </FormField>
                  </div>
                </div>

                {/* Work Mode - For TPs, defenses, exams, projects */}
                {(newPhase.type === 'tp' || newPhase.type === 'defense' || newPhase.type === 'exam' || newPhase.type === 'project' || newPhase.type === 'mini-project' || newPhase.type === 'workshop' || newPhase.type === 'bttf' || newPhase.type === 'rush' || newPhase.type === 'kickoff' || newPhase.type === 'bootcamp') && (
                  <div className="mb-4 p-3 border border-gray-100 rounded-lg">
                    <FormField label="Mode de travail">
                      <Select
                        value={newPhase.workMode}
                        onChange={(e) => {
                          const mode = WORK_MODES.find(m => m.id === e.target.value);
                          setNewPhase({
                            ...newPhase,
                            workMode: e.target.value,
                            groupSizeMin: mode?.groupSize[0] || 1,
                            groupSizeMax: mode?.groupSize[1] || 1,
                          });
                        }}
                        fullWidth
                      >
                        {WORK_MODES.map(mode => (
                          <option key={mode.id} value={mode.id}>{mode.label}</option>
                        ))}
                      </Select>
                    </FormField>

                    {newPhase.workMode === 'custom' && (
                      <div className="grid grid-cols-2 gap-3 mt-3">
                        <FormField label="Taille min du groupe">
                          <Input
                            type="number"
                            min="1"
                            max="20"
                            value={newPhase.groupSizeMin}
                            onChange={(e) => setNewPhase({
                              ...newPhase,
                              groupSizeMin: parseInt(e.target.value) || 1
                            })}
                          />
                        </FormField>
                        <FormField label="Taille max du groupe">
                          <Input
                            type="number"
                            min="1"
                            max="20"
                            value={newPhase.groupSizeMax}
                            onChange={(e) => setNewPhase({
                              ...newPhase,
                              groupSizeMax: parseInt(e.target.value) || 1
                            })}
                          />
                        </FormField>
                      </div>
                    )}

                    <p className="text-xs text-gray-400 mt-2">
                      {newPhase.workMode === 'individual' && '1 créneau par étudiant'}
                      {newPhase.workMode === 'pair' && '1 créneau pour 2 étudiants'}
                      {newPhase.workMode === 'small_group' && '1 créneau par groupe de 3-6 étudiants'}
                      {newPhase.workMode === 'large_group' && '1 créneau par groupe de 7-12 étudiants'}
                      {newPhase.workMode === 'custom' && `1 créneau par groupe de ${newPhase.groupSizeMin}-${newPhase.groupSizeMax} étudiant(s)`}
                    </p>
                  </div>
                )}

                {/* Defense Slot Duration - Only for defense/exam types */}
                {(newPhase.type === 'defense' || newPhase.type === 'exam') && (
                  <div className="mb-4 p-3 border border-gray-100 rounded-lg">
                    <FormField label="Durée d'un créneau (minutes)">
                      <div className="flex items-center gap-3">
                        <Input
                          type="number"
                          min="10"
                          max="120"
                          step="5"
                          value={newPhase.defenseSlotDuration}
                          onChange={(e) => setNewPhase({...newPhase, defenseSlotDuration: parseInt(e.target.value) || 30})}
                          className="w-32"
                        />
                        <span className="text-sm text-gray-600">
                          minutes par {newPhase.type === 'defense' ? 'soutenance' : 'examen'}
                        </span>
                      </div>
                    </FormField>
                    <p className="text-xs text-gray-400 mt-2">
                      Cette durée sera utilisée pour générer automatiquement les créneaux dans le planning.
                    </p>
                  </div>
                )}

                {/* Recurrence Pattern */}
                {newPhase.recurrence !== 'once' && (
                  <div className="mb-4 p-3 border border-gray-100 rounded-lg space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <FormField label={newPhase.recurrence === 'custom' ? 'Tous les X jours' : 'Nombre d\'occurrences'}>
                        <Input
                          type="number"
                          min="1"
                          value={newPhase.recurrence === 'custom'
                            ? newPhase.recurrencePattern.frequency
                            : newPhase.recurrencePattern.occurrences}
                          onChange={(e) => setNewPhase({
                            ...newPhase,
                            recurrencePattern: {
                              ...newPhase.recurrencePattern,
                              [newPhase.recurrence === 'custom' ? 'frequency' : 'occurrences']: parseInt(e.target.value) || 1
                            }
                          })}
                        />
                      </FormField>
                      {newPhase.recurrence === 'custom' && (
                        <FormField label="Nombre de répétitions">
                          <Input
                            type="number"
                            min="1"
                            value={newPhase.recurrencePattern.occurrences}
                            onChange={(e) => setNewPhase({
                              ...newPhase,
                              recurrencePattern: {
                                ...newPhase.recurrencePattern,
                                occurrences: parseInt(e.target.value) || 1
                              }
                            })}
                          />
                        </FormField>
                      )}
                    </div>

                    {(newPhase.recurrence === 'weekly' || newPhase.recurrence === 'biweekly') && (
                      <FormField label="Jour(s) de la semaine">
                        <div className="flex gap-2">
                          {WEEKDAYS.map(day => (
                            <button
                              key={day.id}
                              type="button"
                              onClick={() => toggleWeekday(day.id)}
                              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${
                                newPhase.recurrencePattern.weekdays.includes(day.id)
                                  ? 'bg-gray-900 text-white'
                                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                              }`}
                            >
                              {day.label}
                            </button>
                          ))}
                        </div>
                      </FormField>
                    )}
                  </div>
                )}

                <div className="mb-4">
                  <FormField label="Description (optionnelle)">
                    <Textarea
                      value={newPhase.description}
                      onChange={(e) => setNewPhase({...newPhase, description: e.target.value})}
                      rows={2}
                      placeholder="Détails de la phase..."
                    />
                  </FormField>
                </div>

                <button
                  type="button"
                  onClick={addPhase}
                  className="w-full px-3 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800"
                >
                  {editingPhaseIndex !== null ? (
                    <>
                      <CheckCircle size={14} strokeWidth={1.5} className="inline mr-2" />
                      Enregistrer les modifications
                    </>
                  ) : (
                    <>
                      <Plus size={14} strokeWidth={1.5} className="inline mr-2" />
                      Ajouter cette phase
                    </>
                  )}
                </button>
              </div>
              )}

              {/* Phases List */}
              {formData.phases.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-900">Phases configurées ({formData.phases.length})</h4>
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <GripVertical size={14} strokeWidth={1.5} />
                      Glisser-déposer pour réorganiser
                    </p>
                  </div>
                  {formData.phases.map((phase, i) => {
                    const phaseType = PHASE_TYPES.find(t => t.id === phase.type);
                    const PhaseIcon = phaseType?.icon || Calendar;
                    const recurrenceType = RECURRENCE_TYPES.find(t => t.id === phase.recurrence);
                    const phaseTotal = phase.hours * (phase.recurrence === 'once' ? 1 : phase.recurrencePattern?.occurrences || 1);

                    return (
                      <div
                        key={i}
                        draggable
                        onDragStart={(e) => handlePhaseDragStart(e, i)}
                        onDragOver={(e) => handlePhaseDragOver(e, i)}
                        onDragLeave={handlePhaseDragLeave}
                        onDrop={(e) => handlePhaseDrop(e, i)}
                        onDragEnd={handlePhaseDragEnd}
                        className={`flex items-start justify-between py-4 border-b border-gray-100 cursor-move ${
                          draggedPhaseIndex === i ? 'opacity-50' : ''
                        }`}
                      >
                        {/* Drag Handle */}
                        <div className="flex items-center justify-center w-8 flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
                          <GripVertical size={14} strokeWidth={1.5} />
                        </div>

                        <div className="flex items-start gap-3 flex-1">
                          <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center flex-shrink-0">
                            <PhaseIcon size={14} strokeWidth={1.5} className="text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono text-gray-400">#{i + 1}</span>
                              <h5 className="text-sm font-medium text-gray-900">{phase.name}</h5>
                            </div>
                            <p className="text-xs text-gray-500 mb-1">{phaseType?.label}</p>
                            <div className="flex items-center gap-3 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <Clock size={12} strokeWidth={1.5} />
                                {phase.hours}h × {phase.recurrence === 'once' ? '1' : phase.recurrencePattern?.occurrences || 1} = {phaseTotal}h
                              </span>
                              <span className="text-blue-600">{recurrenceType?.label}</span>
                              {phase.recurrence === 'weekly' && phase.recurrencePattern.weekdays.length > 0 && (
                                <span className="text-gray-400">
                                  {phase.recurrencePattern.weekdays.map(d => WEEKDAYS.find(w => w.id === d)?.label).join(', ')}
                                </span>
                              )}
                              {(phase.type === 'defense' || phase.type === 'exam') && phase.defenseSlotDuration && (
                                <span className="text-green-600">
                                  {phase.defenseSlotDuration}min/créneau
                                </span>
                              )}
                              {phase.workMode && phase.workMode !== 'individual' && (
                                <span className="text-purple-600">
                                  {WORK_MODES.find(m => m.id === phase.workMode)?.label || `Groupe ${phase.groupSizeMin}-${phase.groupSizeMax}`}
                                </span>
                              )}
                            </div>
                            {phase.description && (
                              <p className="text-xs text-gray-500 mt-1">{phase.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => editPhase(i)}
                            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                            title="Modifier"
                          >
                            <Edit2 size={14} strokeWidth={1.5} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removePhase(i)}
                            className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 size={14} strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Total Hours Summary */}
              <div className="py-4 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-400 uppercase tracking-wide">Volume horaire total</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {formData.phases.length} phase{formData.phases.length > 1 ? 's' : ''} configurée{formData.phases.length > 1 ? 's' : ''}
                    </p>
                  </div>
                  <span className="text-2xl font-semibold text-gray-900">{totalHours}h</span>
                </div>
              </div>
            </div>
          )}

          {/* Onglet Barème */}
          {activeTab === 'grading' && (
            <div className="space-y-4">
              {/* Epitech Template Info */}
              {formData.defaultGradingTemplate && (
                <div className="py-3 px-4 text-sm border-l-2 border-green-400">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={14} strokeWidth={1.5} />
                    <div className="flex-1">
                      <h4 className="font-medium text-green-900 text-sm mb-1">
                        Template Epitech actif : {formData.defaultGradingTemplate}
                      </h4>
                      <p className="text-xs text-green-700">
                        Ce module utilise un template de notation Epitech avec critères et compétences définis.
                        Vous pouvez aussi ajouter des éléments de barème personnalisés ci-dessous.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Info barème personnalisé */}
              <div className="py-3 px-4 text-sm text-blue-700 border-l-2 border-blue-400">
                {formData.defaultGradingTemplate
                  ? "Complétez avec un barème personnalisé (optionnel). Le total doit faire 100%."
                  : "Définissez le barème de notation du module. Le total doit faire 100%."}
              </div>

              <div className="grid grid-cols-12 gap-2 mb-3">
                <Input
                  type="text"
                  value={newGrading.name}
                  onChange={(e) => setNewGrading({...newGrading, name: e.target.value})}
                  placeholder="Nom de l'évaluation"
                  className="col-span-5"
                />
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={newGrading.weight || ''}
                  onChange={(e) => setNewGrading({...newGrading, weight: parseFloat(e.target.value) || 0})}
                  placeholder="Poids %"
                  className="col-span-2"
                />
                <Select
                  value={newGrading.type}
                  onChange={(e) => setNewGrading({...newGrading, type: e.target.value})}
                  className="col-span-2"
                >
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
                <button
                  type="button"
                  onClick={addGrading}
                  className="col-span-3 px-3 py-1.5 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800"
                >
                  Ajouter
                </button>
              </div>

              {formData.gradingScale.length > 0 && (
                <>
                  <ul className="space-y-1">
                    {formData.gradingScale.map((grading, i) => (
                      <li key={i} className="flex items-center justify-between py-3 border-b border-gray-100">
                        <div className="flex items-center gap-4">
                          <div className="w-16 text-center">
                            <span className="text-lg font-semibold text-primary-600">{grading.weight}%</span>
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{grading.name}</p>
                            <p className="text-xs text-gray-500 capitalize">{grading.type}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeGrading(i)}
                          className="p-1 text-gray-400 hover:text-red-500"
                        >
                          <Trash2 size={14} strokeWidth={1.5} />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className={`py-4 border-b ${
                    Math.abs(totalWeight - 100) < 0.01 ? 'border-green-200' : 'border-orange-200'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className={`text-sm font-medium ${
                        Math.abs(totalWeight - 100) < 0.01 ? 'text-green-700' : 'text-orange-700'
                      }`}>
                        Total du barème
                      </span>
                      <span className={`text-xl font-semibold ${
                        Math.abs(totalWeight - 100) < 0.01 ? 'text-green-600' : 'text-orange-600'
                      }`}>
                        {totalWeight}%
                      </span>
                    </div>
                    {Math.abs(totalWeight - 100) >= 0.01 && (
                      <p className="text-xs text-orange-600 mt-1">
                        Le total doit faire 100% pour valider le module
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Footer buttons */}
          <div className="flex gap-3 pt-6 border-t border-gray-100 mt-6">
            <button
              type="submit"
              className="flex-1 px-3 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800"
            >
              {editModule ? 'Enregistrer' : 'Créer le module'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// AddCursusModal Component
function AddCursusModal({ editCursus, onClose, onSave }) {
  console.log('AddCursusModal mounted');
  const { token } = useAuthStore();
  const [quizzes, setQuizzes] = useState([]);
  console.log('Initial state - token:', token ? 'present' : 'missing', 'quizzes:', quizzes.length);

  const CURSUS_COLORS = [
    { id: 'blue', label: 'Bleu', class: 'bg-blue-500' },
    { id: 'green', label: 'Vert', class: 'bg-green-500' },
    { id: 'purple', label: 'Violet', class: 'bg-purple-500' },
    { id: 'red', label: 'Rouge', class: 'bg-red-500' },
    { id: 'orange', label: 'Orange', class: 'bg-orange-500' },
    { id: 'indigo', label: 'Indigo', class: 'bg-indigo-500' },
    { id: 'pink', label: 'Rose', class: 'bg-pink-500' },
    { id: 'teal', label: 'Sarcelle', class: 'bg-teal-500' },
  ];

  const CURSUS_ICONS = [
    { icon: Code, iconName: 'Code', label: 'Code' },
    { icon: GraduationCap, iconName: 'GraduationCap', label: 'Diplôme' },
    { icon: Award, iconName: 'Award', label: 'Trophée' },
    { icon: BookOpen, iconName: 'BookOpen', label: 'Livre' },
    { icon: FolderTree, iconName: 'FolderTree', label: 'Dossier' },
  ];

  const [formData, setFormData] = useState({
    name: editCursus?.name || '',
    description: editCursus?.description || '',
    duration: editCursus?.duration || '',
    level: editCursus?.level || 'Foundation',
    color: editCursus?.color || 'bg-blue-500',
    icon: editCursus?.icon || 'Code',
    admissionQuizId: editCursus?.admissionQuizId?._id || editCursus?.admissionQuizId || '', // Admission technical quiz
    structure: editCursus?.structure || null, // NEW: Epitech curriculum structure
    importedFrom: editCursus?.importedFrom || '', // NEW: Source of import
    importedAt: editCursus?.importedAt || null, // NEW: Import timestamp
  });

  // Load quizzes when token is available
  useEffect(() => {
    const loadQuizzes = async () => {
      try {
        console.log('Loading quizzes...');
        const data = await apiService.request('/quizzes');
        console.log('Quizzes loaded:', data.length, 'quizzes');
        setQuizzes(data);
      } catch (err) {
        console.error('Error loading quizzes:', err);
        setQuizzes([]);
      }
    };

    if (token) {
      loadQuizzes();
    }
  }, [token]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium text-gray-900">
              {editCursus ? 'Modifier le cursus' : 'Nouveau cursus'}
            </h2>
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <FormField label="Nom du cursus" required>
            <Input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: Bachelor Informatique"
            />
          </FormField>

          <FormField label="Description" required>
            <Textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Décrivez le programme de formation..."
            />
          </FormField>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Durée" required>
              <Input
                type="text"
                required
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                placeholder="Ex: 3 ans"
              />
            </FormField>
            <FormField label="Niveau" required>
              <Select
                required
                value={formData.level}
                onChange={(e) => setFormData({...formData, level: e.target.value})}
                fullWidth
              >
                <option value="Foundation">Foundation</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Graduate">Graduate</option>
                <option value="Postgraduate">Postgraduate</option>
              </Select>
            </FormField>
          </div>

          <FormField label="Quiz technique d'admission">
            <Select
              value={formData.admissionQuizId || ''}
              onChange={(e) => setFormData({...formData, admissionQuizId: e.target.value})}
              fullWidth
            >
              <option value="">Aucun quiz</option>
              {quizzes.map(quiz => (
                <option key={quiz._id} value={quiz._id}>
                  {quiz.name} ({quiz.questions?.length || 0} questions)
                </option>
              ))}
            </Select>
            <p className="text-xs text-gray-400 mt-1">
              Quiz technique présenté aux candidats après le test d'anglais
            </p>
          </FormField>

          <FormField label="Diplôme requis pour l'admission">
            <Select
              value={formData.requiredDiploma || ''}
              onChange={(e) => setFormData({...formData, requiredDiploma: e.target.value})}
              fullWidth
            >
              <option value="">Aucun (carte d'identité uniquement)</option>
              <option value="bac">Baccalauréat</option>
              <option value="bachelor">Bachelor / Licence</option>
              <option value="master">Master</option>
            </Select>
            <p className="text-xs text-gray-400 mt-1">
              Document académique requis à l'étape administrative du portail candidat
            </p>
          </FormField>

          <FormField label="Couleur" required>
            <div className="grid grid-cols-4 gap-3">
              {CURSUS_COLORS.map(color => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setFormData({...formData, color: color.class})}
                  className={`p-3 rounded-lg border transition-all ${
                    formData.color === color.class
                      ? 'border-gray-900'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <div className={`w-full h-6 rounded ${color.class}`}></div>
                  <p className="text-xs text-gray-500 mt-1 text-center">{color.label}</p>
                </button>
              ))}
            </div>
          </FormField>

          <FormField label="Icône" required>
            <div className="grid grid-cols-5 gap-3">
              {CURSUS_ICONS.map(iconData => {
                const IconComponent = iconData.icon;
                return (
                  <button
                    key={iconData.label}
                    type="button"
                    onClick={() => setFormData({...formData, icon: iconData.iconName})}
                    className={`p-3 rounded-lg border transition-all ${
                      formData.icon === iconData.iconName
                        ? 'border-gray-900 bg-gray-50'
                        : 'border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <IconComponent size={20} strokeWidth={1.5} className="mx-auto text-gray-700" />
                    <p className="text-xs text-gray-500 mt-1 text-center">{iconData.label}</p>
                  </button>
                );
              })}
            </div>
          </FormField>

          {/* Epitech Import Section */}
          <div className="border-t border-gray-100 pt-4">
            <h3 className="text-sm font-medium text-gray-900 mb-3">Import de structure (Epitech)</h3>
            <div className="py-3 border-b border-gray-100">
              <p className="text-sm text-gray-600 mb-2">
                {formData.structure ? (
                  <span className="text-green-600 font-medium">
                    Structure importée {formData.importedAt && `le ${new Date(formData.importedAt).toLocaleDateString()}`}
                  </span>
                ) : (
                  'Aucune structure importée'
                )}
              </p>
              {formData.importedFrom && (
                <p className="text-xs text-gray-400">Source: {formData.importedFrom}</p>
              )}
              <input
                type="file"
                accept=".json"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      try {
                        const structure = JSON.parse(event.target.result);
                        setFormData({
                          ...formData,
                          structure,
                          importedFrom: file.name,
                          importedAt: new Date().toISOString(),
                        });
                      } catch {
                        alert('Erreur lors de la lecture du fichier JSON');
                      }
                    };
                    reader.readAsText(file);
                  }
                }}
                className="mt-2 block w-full text-sm text-gray-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gray-50 file:text-gray-700 hover:file:bg-gray-100"
              />
              <p className="text-xs text-gray-400 mt-2">Importer un fichier JSON de structure de cursus (ex: cursus-with-grading.json)</p>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-gray-100">
            <button
              type="submit"
              className="flex-1 px-3 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800"
            >
              {editCursus ? 'Enregistrer' : 'Créer le cursus'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
            >
              Annuler
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// DuplicateModuleModal Component
function DuplicateModuleModal({ module, cursus, currentCursusId, onClose, onDuplicate }) {
  const [selectedCursusId, setSelectedCursusId] = useState('');

  const availableCursus = cursus.filter(c => c.id !== currentCursusId);

  const handleDuplicate = () => {
    if (selectedCursusId) {
      onDuplicate(selectedCursusId);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-[2px] flex items-center justify-center z-50 p-4">
      <div className="bg-white border border-gray-100 rounded-lg max-w-lg w-full">
        <div className="px-5 py-4 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-medium text-gray-900">Dupliquer le module</h2>
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600 transition-colors">
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          <div className="py-3 border-b border-gray-100">
            <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">Module à dupliquer</p>
            <p className="text-sm font-medium text-gray-900">{module.code} - {module.name}</p>
          </div>

          <FormField label="Vers quel cursus dupliquer ?" required>
            <Select
              value={selectedCursusId}
              onChange={(e) => setSelectedCursusId(e.target.value)}
              fullWidth
            >
              <option value="">Sélectionner un cursus</option>
              {availableCursus.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
          </FormField>

          {availableCursus.length === 0 && (
            <div className="py-3 px-4 text-sm text-amber-700 border-l-2 border-amber-400">
              Aucun autre cursus disponible. Créez un nouveau cursus pour pouvoir dupliquer ce module.
            </div>
          )}

          <div className="py-3 px-4 text-sm text-blue-700 border-l-2 border-blue-400">
            <strong>Note :</strong> Le module sera copié avec toutes ses configurations (phases, TPs, soutenances, barème de notation).
          </div>
        </div>

        <div className="px-5 py-4 border-t border-gray-100 flex gap-3">
          <button
            onClick={handleDuplicate}
            disabled={!selectedCursusId}
            className="flex-1 px-3 py-2 text-sm bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Dupliquer
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Modules() {
  // API Store for modules and cursus
  const {
    modules,
    cursus,
    fetchModules,
    fetchCursus,
    addModule: apiAddModule,
    updateModule: apiUpdateModule,
    deleteModule: apiDeleteModule,
    addCursus,
    updateCursus,
    deleteCursus
  } = useApiStore();

  // Legacy store only for duplicateModule
  const {
    duplicateModule
  } = useAppStore();

  const [activeView, setActiveView] = useState('cursus'); // 'cursus' or 'modules'
  const [selectedCursus, setSelectedCursus] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [editModule, setEditModule] = useState(null);
  const [editCursus, setEditCursus] = useState(null);
  const [showAddModuleModal, setShowAddModuleModal] = useState(false);
  const [showAddCursusModal, setShowAddCursusModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [moduleToDuplicate, setModuleToDuplicate] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterSemester, setFilterSemester] = useState('all');
  const [draggedModuleIndex, setDraggedModuleIndex] = useState(null);

  // Load modules and cursus from API on mount
  useEffect(() => {
    fetchModules();
    fetchCursus();
  }, [fetchModules, fetchCursus]);

  // No initialization needed - data comes from API

  // Filter modules by selected cursus
  const displayModules = selectedCursus
    ? modules.filter(m => m.cursusId === (selectedCursus._id || selectedCursus.id))
    : modules;

  const filteredModules = displayModules.filter(m => {
    const matchesSearch = searchQuery === '' ||
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || m.category === filterCategory;
    const matchesSemester = filterSemester === 'all' || m.semester === filterSemester;
    return matchesSearch && matchesCategory && matchesSemester;
  }).sort((a, b) => {
    // Si un cursus est sélectionné, trier par moduleOrder
    if (selectedCursus) {
      const orderA = a.moduleOrder ?? 999;
      const orderB = b.moduleOrder ?? 999;
      return orderA - orderB;
    }
    return 0;
  });

  const handleAddOrUpdateModule = async (module) => {
    try {
      if (editModule) {
        await apiUpdateModule(editModule._id || editModule.id, module);
      } else {
        await apiAddModule(module);
      }
      setEditModule(null);
      setShowAddModuleModal(false);
    } catch (error) {
      console.error('Error saving module:', error);
      alert(`Erreur: ${error.message}`);
    }
  };

  const handleDeleteModule = async (id) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce module ?')) {
      try {
        await apiDeleteModule(id);
      } catch (error) {
        console.error('Error deleting module:', error);
        alert(`Erreur: ${error.message}`);
      }
    }
  };

  const handleAddOrUpdateCursus = (cursusData) => {
    if (editCursus) {
      updateCursus(editCursus._id, cursusData);
    } else {
      addCursus(cursusData);
    }
    setEditCursus(null);
    setShowAddCursusModal(false);
  };

  const handleDeleteCursus = (id) => {
    const moduleCount = modules.filter(m => m.cursusId === id).length;
    if (moduleCount > 0) {
      if (!confirm(`Ce cursus contient ${moduleCount} module(s). Tous les modules seront supprimés. Continuer ?`)) {
        return;
      }
    } else {
      if (!confirm('Êtes-vous sûr de vouloir supprimer ce cursus ?')) {
        return;
      }
    }
    deleteCursus(id);
    if (selectedCursus?.id === id) {
      setSelectedCursus(null);
    }
  };

  const handleDuplicateModule = (targetCursusId) => {
    if (moduleToDuplicate) {
      duplicateModule(moduleToDuplicate.id, targetCursusId);
      setShowDuplicateModal(false);
      setModuleToDuplicate(null);
    }
  };

  // Drag & Drop handlers for module reordering
  const handleModuleDragStart = (e, index) => {
    setDraggedModuleIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleModuleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleModuleDragLeave = (e) => {
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50');
  };

  const handleModuleDrop = async (e, dropIndex) => {
    e.preventDefault();
    e.currentTarget.classList.remove('border-primary-500', 'bg-primary-50');

    if (draggedModuleIndex === null || draggedModuleIndex === dropIndex) return;

    // Reorder modules
    const reorderedModules = [...filteredModules];
    const draggedModule = reorderedModules[draggedModuleIndex];
    reorderedModules.splice(draggedModuleIndex, 1);
    reorderedModules.splice(dropIndex, 0, draggedModule);

    // Update moduleOrder for all modules in this cursus
    try {
      await Promise.all(reorderedModules.map((mod, idx) =>
        apiUpdateModule(mod._id || mod.id, { ...mod, moduleOrder: idx })
      ));
    } catch (err) {
      console.error('Error reordering modules:', err);
    }

    setDraggedModuleIndex(null);
  };

  const handleModuleDragEnd = () => {
    setDraggedModuleIndex(null);
  };

  // Calculer les stats en fonction du cursus sélectionné
  const statsModules = selectedCursus
    ? modules.filter(m => m.cursusId === selectedCursus.id)
    : modules;

  const stats = {
    cursus: cursus.length,
    total: statsModules.length,
    active: statsModules.filter(m => m.status === 'active').length,
    totalCredits: statsModules.reduce((sum, m) => sum + (Number(m.credits) || 0), 0),
    totalHours: statsModules.reduce((sum, m) => sum + (Number(m.hours) || 0), 0),
  };

  return (
    <div className="space-y-6">
      {/* Header with tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Modules & Cursus</h1>
          <p className="text-sm text-gray-500 mt-1">Gestion des programmes et modules pédagogiques</p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => { setActiveView('cursus'); setSelectedCursus(null); }}
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors flex items-center gap-1.5 ${
              activeView === 'cursus'
                ? 'text-primary-600 bg-primary-50'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <FolderTree size={14} strokeWidth={1.5} />
            Cursus
          </button>
          <button
            onClick={() => setActiveView('modules')}
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors flex items-center gap-1.5 ${
              activeView === 'modules'
                ? 'text-primary-600 bg-primary-50'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <BookOpen size={14} strokeWidth={1.5} />
            Modules
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 py-4 border-b border-gray-100">
        <StatCard
          icon={FolderTree}
          label="Cursus"
          value={stats.cursus}
          color="blue"
        />
        <StatCard
          icon={BookOpen}
          label="Total modules"
          value={stats.total}
          color="blue"
        />
        <StatCard
          icon={CheckCircle}
          label="Modules actifs"
          value={stats.active}
          color="green"
        />
        <StatCard
          icon={Award}
          label="Crédits totaux"
          value={stats.totalCredits}
          color="purple"
        />
        <StatCard
          icon={Clock}
          label="Volume horaire"
          value={`${stats.totalHours}h`}
          color="orange"
        />
      </div>

      {/* View: Cursus */}
      {activeView === 'cursus' && (
        <>
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-medium text-gray-900">Liste des cursus</h2>
            <button
              onClick={() => { setEditCursus(null); setShowAddCursusModal(true); }}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5"
            >
              <Plus size={14} strokeWidth={1.5} />
              Nouveau cursus
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cursus.map(cur => {
              const cursusId = cur._id || cur.id;
              const curModules = modules.filter(m => m.cursusId === cursusId);
              const CursusIcon = ICON_MAP[cur.icon] || FolderTree;
              return (
                <div
                  key={cursusId}
                  className="py-4 border-b border-gray-100 hover:bg-gray-50/50 transition-colors cursor-pointer group"
                  onClick={() => { setSelectedCursus(cur); setActiveView('modules'); }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={`p-2 rounded-lg ${cur.color}`}>
                      <CursusIcon size={14} strokeWidth={1.5} className="text-white" />
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditCursus(cur); setShowAddCursusModal(true); }}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <Edit2 size={14} strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteCursus(cursusId); }}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-sm font-medium text-gray-900 mb-1">{cur.name}</h3>
                  <p className="text-xs text-gray-500 mb-3 line-clamp-2">{cur.description}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock size={12} strokeWidth={1.5} />
                      {cur.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <BookOpen size={12} strokeWidth={1.5} />
                      {curModules.length} module{curModules.length > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <span className="text-xs text-gray-500">
                      {cur.level}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {cursus.length === 0 && (
            <div className="py-12 text-center">
              <FolderTree className="mx-auto text-gray-300 mb-4" size={48} strokeWidth={1.5} />
              <h3 className="text-sm font-medium text-gray-900 mb-2">Aucun cursus</h3>
              <p className="text-sm text-gray-500 mb-4">Créez votre premier programme de formation.</p>
              <button
                onClick={() => { setEditCursus(null); setShowAddCursusModal(true); }}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5 mx-auto"
              >
                <Plus size={14} strokeWidth={1.5} />
                Nouveau cursus
              </button>
            </div>
          )}
        </>
      )}

      {/* View: Modules */}
      {activeView === 'modules' && (
        <>
          {/* Breadcrumb if cursus selected */}
          {selectedCursus && (
            <div className="flex items-center gap-2 text-sm">
              <button
                onClick={() => { setSelectedCursus(null); setActiveView('cursus'); }}
                className="text-primary-600 hover:text-primary-700"
              >
                Cursus
              </button>
              <span className="text-gray-400">/</span>
              <span className="text-gray-900 font-medium">{selectedCursus.name}</span>
            </div>
          )}

          {/* Toolbar */}
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between py-4 border-b border-gray-100">
            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
              <SearchInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un module..."
                className="flex-1 lg:w-72"
              />
              <Select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <option value="all">Toutes catégories</option>
                {MODULE_CATEGORIES.map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </Select>
              <Select
                value={filterSemester}
                onChange={(e) => setFilterSemester(e.target.value)}
              >
                <option value="all">Tous semestres</option>
                {SEMESTERS.map(s => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </Select>
            </div>
            <button
              onClick={() => { setEditModule(null); setShowAddModuleModal(true); }}
              className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5"
            >
              <Plus size={14} strokeWidth={1.5} />
              Nouveau module
            </button>
          </div>

          {/* Modules Display */}
          {selectedCursus ? (
            /* Liste avec drag & drop quand un cursus est sélectionné */
            <div className="space-y-1">
              <div className="py-3 px-4 text-xs text-blue-700 border-l-2 border-blue-400 mb-4">
                <strong>Ordre de démarrage :</strong> Glissez-déposez les modules pour définir leur ordre de démarrage dans le planning. Les modules peuvent se chevaucher mais commenceront dans cet ordre.
              </div>
              {filteredModules.map((module, index) => (
                <div
                  key={module._id || module.id}
                  draggable
                  onDragStart={(e) => handleModuleDragStart(e, index)}
                  onDragOver={(e) => handleModuleDragOver(e, index)}
                  onDragLeave={handleModuleDragLeave}
                  onDrop={(e) => handleModuleDrop(e, index)}
                  onDragEnd={handleModuleDragEnd}
                  className={`py-4 border-b border-gray-100 cursor-move ${
                    draggedModuleIndex === index ? 'opacity-50' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Grip handle */}
                    <div className="flex items-center justify-center flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
                      <GripVertical size={14} strokeWidth={1.5} />
                    </div>

                    {/* Order number */}
                    <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-50 text-gray-600 text-xs font-mono flex-shrink-0">
                      #{index + 1}
                    </div>

                    {/* Module info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-sm font-medium text-gray-900 truncate">{module.name}</h3>
                        <span className="text-xs text-gray-400 font-mono">{module.code}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>{module.semester}</span>
                        <span>{module.credits} crédits</span>
                        <span>{calculateModuleHours(module)}h</span>
                        {module.phases && (
                          <span>{module.phases.length} phase(s)</span>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => setSelectedModule(module)}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Voir détails"
                      >
                        <Eye size={14} strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={() => { setEditModule(module); setShowAddModuleModal(true); }}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Modifier"
                      >
                        <Edit2 size={14} strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={() => { setModuleToDuplicate(module); setShowDuplicateModal(true); }}
                        className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                        title="Dupliquer"
                      >
                        <Copy size={14} strokeWidth={1.5} />
                      </button>
                      <button
                        onClick={() => handleDeleteModule(module._id || module.id)}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Grille classique quand aucun cursus n'est sélectionné */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredModules.map(module => (
                <div key={module._id || module.id} className="relative group">
                  <ModuleCard
                    module={module}
                    onView={setSelectedModule}
                    onEdit={(module) => { setEditModule(module); setShowAddModuleModal(true); }}
                    onDelete={handleDeleteModule}
                  />
                  <button
                    onClick={() => { setModuleToDuplicate(module); setShowDuplicateModal(true); }}
                    className="absolute top-4 right-0 p-1 text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Dupliquer vers un autre cursus"
                  >
                    <Copy size={14} strokeWidth={1.5} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {filteredModules.length === 0 && (
            <div className="py-12 text-center">
              <BookOpen className="mx-auto text-gray-300 mb-4" size={48} strokeWidth={1.5} />
              <h3 className="text-sm font-medium text-gray-900 mb-2">Aucun module trouvé</h3>
              <p className="text-sm text-gray-500 mb-4">
                {selectedCursus ? `Aucun module dans ce cursus.` : 'Créez votre premier module pédagogique.'}
              </p>
              <button
                onClick={() => { setEditModule(null); setShowAddModuleModal(true); }}
                className="text-sm text-primary-600 hover:text-primary-700 flex items-center gap-1.5 mx-auto"
              >
                <Plus size={14} strokeWidth={1.5} />
                Nouveau module
              </button>
            </div>
          )}
        </>
      )}

      {/* Modals */}
      {selectedModule && (
        <ModuleDetailModal
          module={selectedModule}
          onClose={() => setSelectedModule(null)}
        />
      )}

      {showAddModuleModal && (
        <AddModuleModal
          editModule={editModule}
          cursus={cursus}
          onClose={() => { setShowAddModuleModal(false); setEditModule(null); }}
          onAdd={handleAddOrUpdateModule}
        />
      )}

      {showAddCursusModal && (
        <AddCursusModal
          editCursus={editCursus}
          onClose={() => { setShowAddCursusModal(false); setEditCursus(null); }}
          onSave={handleAddOrUpdateCursus}
        />
      )}

      {showDuplicateModal && moduleToDuplicate && (
        <DuplicateModuleModal
          module={moduleToDuplicate}
          cursus={cursus}
          currentCursusId={moduleToDuplicate.cursusId}
          onClose={() => { setShowDuplicateModal(false); setModuleToDuplicate(null); }}
          onDuplicate={handleDuplicateModule}
        />
      )}
    </div>
  );
}
