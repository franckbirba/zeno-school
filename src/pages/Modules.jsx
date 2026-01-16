import React, { useState, useEffect } from 'react';
import { useApiStore } from '../store/apiStore';
import { useAppStore } from '../store/appStore';
import { useAuthStore } from '../store/authStore';
import { useMoodleStore } from '../store/moodleStore';
import { MoodleService } from '../services/moodleService';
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
  { id: 'programming', label: 'Programmation', icon: Code, color: 'bg-blue-100 text-blue-600' },
  { id: 'web', label: 'Web Development', icon: Globe, color: 'bg-green-100 text-green-600' },
  { id: 'data', label: 'Data & IA', icon: Database, color: 'bg-purple-100 text-purple-600' },
  { id: 'systems', label: 'Systèmes & Réseaux', icon: Cpu, color: 'bg-orange-100 text-orange-600' },
  { id: 'design', label: 'Design & UX', icon: Palette, color: 'bg-pink-100 text-pink-600' },
  { id: 'soft_skills', label: 'Soft Skills', icon: Users, color: 'bg-yellow-100 text-yellow-600' },
  { id: 'project', label: 'Projet', icon: Target, color: 'bg-red-100 text-red-600' },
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

const initialCursus = [
  {
    id: 'CUR-CODING',
    name: 'Coding Academy',
    description: 'Formation accélérée en développement logiciel',
    duration: '12 mois',
    level: 'Foundation',
    color: 'bg-blue-500',
    icon: 'Code',
  },
  {
    id: 'CUR-BACHELOR',
    name: 'Bachelor Informatique',
    description: 'Programme Bachelor en 3 ans',
    duration: '3 ans',
    level: 'Undergraduate',
    color: 'bg-green-500',
    icon: 'GraduationCap',
  },
  {
    id: 'CUR-MASTER',
    name: 'Master Tech',
    description: 'Mastère spécialisé',
    duration: '2 ans',
    level: 'Graduate',
    color: 'bg-purple-500',
    icon: 'Award',
  },
];

// Extended mock modules data
const initialModules = [
  {
    id: 1,
    code: 'B-CPE-100',
    name: 'Programmation C',
    category: 'programming',
    semester: 'S1',
    credits: 6,
    hours: 42,
    description: 'Introduction à la programmation en langage C. Apprentissage des bases : variables, boucles, conditions, fonctions, pointeurs.',
    objectives: ['Maîtriser la syntaxe du C', 'Comprendre la gestion mémoire', 'Développer des programmes modulaires'],
    instructor: 'Dr. Koné Amadou',
    promotions: ['tek1-2024'],
    status: 'active',
    enrolledStudents: 45,
    averageGrade: 13.5,
    cursusId: 'CUR-CODING',
  },
  {
    id: 2,
    code: 'B-WEB-100',
    name: 'Introduction au Web',
    category: 'web',
    semester: 'S1',
    credits: 4,
    hours: 28,
    description: 'Fondamentaux du développement web : HTML5, CSS3, responsive design, et introduction à JavaScript.',
    objectives: ['Créer des pages web statiques', 'Maîtriser le CSS moderne', 'Comprendre le responsive design'],
    instructor: 'Mme Diabaté Fatou',
    promotions: ['tek1-2024'],
    status: 'active',
    enrolledStudents: 45,
    averageGrade: 14.2,
  },
  {
    id: 3,
    code: 'B-CPE-200',
    name: 'Programmation Orientée Objet',
    category: 'programming',
    semester: 'S2',
    credits: 6,
    hours: 42,
    description: 'Concepts de la POO avec C++ : classes, héritage, polymorphisme, templates, STL.',
    objectives: ['Maîtriser les concepts de la POO', 'Développer en C++', 'Utiliser la STL'],
    instructor: 'M. Traoré Ibrahim',
    promotions: ['tek1-2024'],
    status: 'active',
    enrolledStudents: 42,
    averageGrade: 12.8,
  },
  {
    id: 4,
    code: 'B-DAT-200',
    name: 'Introduction à Python & Data',
    category: 'data',
    semester: 'S2',
    credits: 4,
    hours: 35,
    description: 'Programmation Python pour l\'analyse de données : NumPy, Pandas, visualisation avec Matplotlib.',
    objectives: ['Maîtriser Python', 'Analyser des datasets', 'Créer des visualisations'],
    instructor: 'Dr. Coulibaly Marie',
    promotions: ['tek1-2024', 'tek2-2024'],
    status: 'active',
    enrolledStudents: 78,
    averageGrade: 14.5,
  },
  {
    id: 5,
    code: 'B-SYS-300',
    name: 'Administration Système Linux',
    category: 'systems',
    semester: 'S3',
    credits: 5,
    hours: 35,
    description: 'Administration système sous Linux : gestion utilisateurs, services, scripting shell, sécurité.',
    objectives: ['Administrer un serveur Linux', 'Automatiser avec le shell', 'Sécuriser un système'],
    instructor: 'M. Ouattara Paul',
    promotions: ['tek2-2024'],
    status: 'active',
    enrolledStudents: 38,
    averageGrade: 13.2,
  },
  {
    id: 6,
    code: 'B-WEB-300',
    name: 'Développement Full Stack',
    category: 'web',
    semester: 'S3',
    credits: 8,
    hours: 56,
    description: 'Développement d\'applications web complètes avec React, Node.js, bases de données.',
    objectives: ['Créer des APIs REST', 'Développer avec React', 'Déployer une application'],
    instructor: 'Mme Bamba Aïcha',
    promotions: ['tek2-2024'],
    status: 'active',
    enrolledStudents: 38,
    averageGrade: 13.8,
  },
  {
    id: 7,
    code: 'B-PRO-400',
    name: 'Projet de Fin d\'Année',
    category: 'project',
    semester: 'S4',
    credits: 12,
    hours: 120,
    description: 'Projet en équipe de 4-6 étudiants. Développement d\'une application complète de A à Z.',
    objectives: ['Travailler en équipe', 'Gérer un projet complet', 'Présenter devant un jury'],
    instructor: 'Équipe pédagogique',
    promotions: ['tek2-2024'],
    status: 'upcoming',
    enrolledStudents: 0,
    averageGrade: null,
  },
  {
    id: 8,
    code: 'B-SOF-100',
    name: 'Communication & Travail d\'équipe',
    category: 'soft_skills',
    semester: 'S1',
    credits: 2,
    hours: 14,
    description: 'Développer ses compétences en communication orale et écrite, et apprendre à travailler en équipe.',
    objectives: ['Présenter efficacement', 'Rédiger des rapports', 'Collaborer en équipe'],
    instructor: 'Mme Konaté Sarah',
    promotions: ['tek1-2024'],
    status: 'completed',
    enrolledStudents: 45,
    averageGrade: 15.2,
  },
];

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

function ModuleCard({ module, onView, onEdit, onDelete }) {
  // Handle both old and new module format
  if (!module) return null;

  // Provide default values for missing fields
  const moduleCategory = module.category || 'programming';
  const moduleObjectives = module.objectives || [];

  const category = MODULE_CATEGORIES.find(c => c.id === moduleCategory);
  const CategoryIcon = category?.icon || BookOpen;

  const statusConfig = {
    active: { label: 'En cours', color: 'bg-green-100 text-green-700' },
    upcoming: { label: 'À venir', color: 'bg-blue-100 text-blue-700' },
    completed: { label: 'Terminé', color: 'bg-gray-100 text-gray-700' },
  };
  const status = statusConfig[module.status] || statusConfig.upcoming;

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-all group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 ${category?.color || 'bg-gray-100 text-gray-600'} rounded-xl flex items-center justify-center`}>
            <CategoryIcon size={24} />
          </div>
          <div>
            <p className="text-xs font-mono text-gray-500">{module.code}</p>
            <h4 className="font-semibold text-gray-900 group-hover:text-primary-600 transition-colors">
              {module.name}
            </h4>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color}`}>
          {status.label}
        </span>
      </div>

      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{module.description}</p>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="text-center p-2 bg-gray-50 rounded-lg">
          <p className="text-lg font-bold text-primary-600">{module.credits || 0}</p>
          <p className="text-xs text-gray-500">Crédits</p>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-lg">
          <p className="text-lg font-bold text-gray-900">{calculateModuleHours(module)}h</p>
          <p className="text-xs text-gray-500">Heures</p>
        </div>
        <div className="text-center p-2 bg-gray-50 rounded-lg">
          <p className="text-lg font-bold text-gray-900">{module.enrolledStudents || 0}</p>
          <p className="text-xs text-gray-500">Étudiants</p>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
        <span>{category?.label || 'N/A'}</span>
        <span>{SEMESTERS.find(s => s.id === module.semester)?.label || module.semester}</span>
      </div>

      {module.averageGrade && (
        <div className="mb-3 p-2 bg-primary-50 rounded-lg flex items-center justify-between">
          <span className="text-sm text-primary-700">Moyenne classe</span>
          <span className="font-bold text-primary-700">{module.averageGrade}/20</span>
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <span className="text-xs text-gray-500">{module.instructor || 'N/A'}</span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onView(module)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Eye size={16} className="text-gray-500" />
          </button>
          <button
            onClick={() => onEdit(module)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Edit size={16} className="text-gray-500" />
          </button>
          <button
            onClick={() => onDelete(module.id)}
            className="p-2 hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 size={16} className="text-red-500" />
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 ${category?.color || 'bg-gray-100 text-gray-600'} rounded-2xl flex items-center justify-center`}>
                <CategoryIcon size={32} />
              </div>
              <div>
                <p className="text-sm font-mono text-gray-500">{module.code}</p>
                <h2 className="text-xl font-bold text-gray-900">{module.name}</h2>
                <p className="text-gray-500">{category?.label || 'N/A'} • {SEMESTERS.find(s => s.id === module.semester)?.label || module.semester}</p>
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center p-4 bg-primary-50 rounded-xl">
              <Award className="mx-auto text-primary-600 mb-2" size={24} />
              <p className="text-2xl font-bold text-primary-600">{module.credits || 0}</p>
              <p className="text-xs text-gray-500">Crédits ECTS</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <Clock className="mx-auto text-blue-600 mb-2" size={24} />
              <p className="text-2xl font-bold text-blue-600">{calculateModuleHours(module)}h</p>
              <p className="text-xs text-gray-500">Volume horaire</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <Users className="mx-auto text-green-600 mb-2" size={24} />
              <p className="text-2xl font-bold text-green-600">{module.enrolledStudents || 0}</p>
              <p className="text-xs text-gray-500">Inscrits</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-xl">
              <BarChart3 className="mx-auto text-orange-600 mb-2" size={24} />
              <p className="text-2xl font-bold text-orange-600">{module.averageGrade || '-'}</p>
              <p className="text-xs text-gray-500">Moyenne</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-2">Description</h4>
            <p className="text-gray-600">{module.description || 'Aucune description'}</p>
          </div>

          {module.objectives && module.objectives.length > 0 && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Objectifs pédagogiques</h4>
              <ul className="space-y-2">
                {module.objectives.map((obj, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle size={18} className="text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-gray-600">{obj}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-1">Responsable</p>
              <p className="font-medium text-gray-900">{module.instructor || 'N/A'}</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              <p className="text-sm text-gray-500 mb-1">Promotions</p>
              <div className="flex flex-wrap gap-1">
                {module.promotions && module.promotions.length > 0 ? (
                  module.promotions.map((p, i) => (
                    <span key={i} className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded text-xs font-medium">
                      {p}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-500">Aucune</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium">
              <FileText size={18} />
              Voir les notes
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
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
      } catch (error) {
        console.error('[Modules] Erreur chargement quiz:', error);
        setQuizzesError(error.message);
      } finally {
        setLoadingQuizzes(false);
      }
    };

    loadQuizzes();
  }, []); // Charger une seule fois au montage

  // Charger les templates de notation disponibles
  useEffect(() => {
    const loadGradingTemplates = async () => {
      setLoadingTemplates(true);
      try {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';
        const response = await fetch(`${API_URL}/grading-templates`);
        if (!response.ok) {
          throw new Error('Failed to load grading templates');
        }
        const templates = await response.json();
        setGradingTemplates(templates);
        console.log(`[Modules] ${templates.length} templates de notation chargés`);
      } catch (error) {
        console.error('[Modules] Erreur chargement templates:', error);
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
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                {editModule ? 'Modifier le module' : 'Nouveau module'}
              </h2>
              {editModule && formData.name && (
                <p className="text-sm text-gray-500 mt-1">
                  {formData.code} - {formData.name}
                </p>
              )}
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <X size={18} className="text-gray-500" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary-100 text-primary-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {/* Onglet Général */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Code module *</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    placeholder="Ex: B-CPE-100"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Semestre *</label>
                  <select
                    required
                    value={formData.semester}
                    onChange={(e) => setFormData({...formData, semester: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    {SEMESTERS.map(s => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cursus</label>
                <select
                  value={formData.cursusId || ''}
                  onChange={(e) => setFormData({...formData, cursusId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">Aucun (à définir plus tard)</option>
                  {cursus.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom du module *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Ex: Programmation C"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              {/* Nouveaux champs Epitech */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Titre complet (Epitech)</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="Ex: G1 - Unix System Programming"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">Titre complet incluant le code et la description</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Section (Epitech)</label>
                  <select
                    value={formData.section}
                    onChange={(e) => setFormData({...formData, section: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    <option value="bachelor">Bachelor</option>
                    <option value="master">Master</option>
                    <option value="foundation">Foundation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Template de notation</label>
                  {loadingTemplates ? (
                    <div className="w-full px-3 py-2 border border-gray-200 rounded-lg bg-gray-50 text-sm text-gray-500">
                      Chargement...
                    </div>
                  ) : (
                    <select
                      value={formData.defaultGradingTemplate}
                      onChange={(e) => setFormData({...formData, defaultGradingTemplate: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                    >
                      <option value="">Aucun (défaut)</option>
                      {gradingTemplates.map(template => (
                        <option key={template.name} value={template.name}>
                          {template.name} ({template.sourceModule || 'N/A'})
                        </option>
                      ))}
                    </select>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Template de critères et compétences Epitech
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie *</label>
                  <select
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  >
                    {MODULE_CATEGORIES.map(c => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Crédits ECTS *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="30"
                    value={formData.credits}
                    onChange={(e) => setFormData({...formData, credits: parseInt(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  rows={3}
                  placeholder="Description du contenu du module..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Objectifs pédagogiques</label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={newObjective}
                    onChange={(e) => setNewObjective(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addObjective())}
                    placeholder="Ajouter un objectif..."
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={addObjective}
                    className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    <Plus size={18} />
                  </button>
                </div>
                {formData.objectives.length > 0 && (
                  <ul className="space-y-1">
                    {formData.objectives.map((obj, i) => (
                      <li key={i} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm">
                        <span className="text-gray-700">{obj}</span>
                        <button type="button" onClick={() => removeObjective(i)} className="text-gray-400 hover:text-red-500">
                          <X size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Intervenants (Pedagogos) - Multi-select with chips */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Intervenants / Responsables</label>

                {/* Selected pedagogos as chips */}
                {formData.pedagogoIds.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-2">
                    {formData.pedagogoIds.map(pedagoId => {
                      const pedago = pedagogicalTeam.find(p => p.id === pedagoId);
                      if (!pedago) return null;

                      return (
                        <div
                          key={pedagoId}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary-100 text-primary-700 rounded-full text-sm font-medium"
                        >
                          <Users size={14} />
                          <span>{pedago.firstName} {pedago.lastName}</span>
                          <button
                            type="button"
                            onClick={() => removePedago(pedagoId)}
                            className="hover:bg-primary-200 rounded-full p-0.5 transition-colors"
                          >
                            <XCircle size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Add pedagogo selector */}
                <div className="flex gap-2">
                  <select
                    value={selectedPedagoToAdd}
                    onChange={(e) => setSelectedPedagoToAdd(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Ajouter un intervenant...</option>
                    {pedagogicalTeam
                      .filter(p => !formData.pedagogoIds.includes(p.id))
                      .map(p => (
                        <option key={p.id} value={p.id}>
                          {p.firstName} {p.lastName} ({p.role})
                        </option>
                      ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => addPedago(selectedPedagoToAdd)}
                    disabled={!selectedPedagoToAdd}
                    className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Plus size={18} />
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Statut</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({...formData, status: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="upcoming">À venir</option>
                  <option value="active">En cours</option>
                  <option value="completed">Terminé</option>
                </select>
              </div>

              {/* Moodle Integration Section */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <GraduationCap size={20} className="text-indigo-600" />
                  Intégration Moodle
                </h3>

                <div className="space-y-4">
                  {/* Avertissement si Moodle non configuré */}
                  {!isConfigured() && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
                      <p className="text-sm text-amber-800">
                        ⚠️ Moodle n'est pas configuré. Configurez Moodle dans Paramètres &gt; Intégrations pour récupérer automatiquement la liste des quiz.
                      </p>
                    </div>
                  )}

                  {/* Afficher une erreur si le chargement a échoué */}
                  {quizzesError && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
                      <p className="text-sm text-red-800">
                        ❌ Erreur lors du chargement des quiz : {quizzesError}
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center gap-2">
                        Quiz Moodle
                        {loadingQuizzes && (
                          <span className="text-xs text-gray-500">(Chargement...)</span>
                        )}
                      </label>
                      <select
                        value={formData.moodleQuizId}
                        onChange={(e) => setFormData({...formData, moodleQuizId: e.target.value})}
                        disabled={loadingQuizzes || !isConfigured()}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <option value="">-- Sélectionner un quiz --</option>
                        {availableQuizzes.map(quiz => (
                          <option key={quiz.id} value={quiz.id}>
                            {quiz.name} ({quiz.course}) - ID: {quiz.id}
                          </option>
                        ))}
                      </select>
                      <p className="text-xs text-gray-500 mt-1">
                        {availableQuizzes.length > 0
                          ? `${availableQuizzes.length} quiz disponible${availableQuizzes.length > 1 ? 's' : ''}`
                          : 'Aucun quiz disponible'}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Type de test
                      </label>
                      <select
                        value={formData.testType}
                        onChange={(e) => setFormData({...formData, testType: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="technical">Technique</option>
                        <option value="diagnostic">Diagnostic</option>
                        <option value="soft-skills">Soft Skills</option>
                        <option value="language">Langue</option>
                        <option value="project">Projet</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isAdmissionTest}
                        onChange={(e) => setFormData({...formData, isAdmissionTest: e.target.checked})}
                        className="w-4 h-4 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                      />
                      <span className="text-sm font-medium text-gray-700">
                        Utiliser comme test d'admission
                      </span>
                    </label>
                    <p className="text-xs text-gray-500 mt-1 ml-6">
                      Si activé, ce module pourra être proposé aux candidats dans le pipeline d'admission
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Onglet Phases & Planning */}
          {activeTab === 'phases' && (
            <div className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
                <p className="text-sm text-blue-800">
                  <strong>Nouveau:</strong> Configurez les phases du module avec récurrence. Les phases seront automatiquement planifiées lors de l'affectation à une promotion.
                </p>
                <p className="text-sm text-blue-700 flex items-center gap-1.5">
                  <GripVertical size={14} />
                  <strong>Astuce:</strong> L'ordre des phases détermine l'ordre chronologique dans le planning. Utilisez le glisser-déposer pour réorganiser.
                </p>
              </div>

              {/* Add Phase Button/Form */}
              {!showAddPhaseForm && editingPhaseIndex === null ? (
                <button
                  type="button"
                  onClick={() => setShowAddPhaseForm(true)}
                  className="w-full p-4 border-2 border-dashed border-gray-300 rounded-xl hover:border-primary-400 hover:bg-primary-50 transition-all group"
                >
                  <div className="flex items-center justify-center gap-2 text-gray-600 group-hover:text-primary-600">
                    <Plus size={20} />
                    <span className="font-medium">Ajouter une phase</span>
                  </div>
                </button>
              ) : (
                <div className={`p-4 border-2 ${editingPhaseIndex !== null ? 'border-primary-300 bg-primary-50' : 'border-primary-300 bg-white'} rounded-xl`}>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-semibold text-gray-900">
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
                      className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
                    >
                      <X size={16} />
                      Annuler
                    </button>
                  </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Type de phase</label>
                    <select
                      value={newPhase.type}
                      onChange={(e) => setNewPhase({...newPhase, type: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                    >
                      {PHASE_TYPES.map(type => (
                        <option key={type.id} value={type.id}>{type.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom de la phase</label>
                    <input
                      type="text"
                      value={newPhase.name}
                      onChange={(e) => setNewPhase({...newPhase, name: e.target.value})}
                      placeholder="Ex: Introduction au C"
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Durée (heures)</label>
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={newPhase.hours}
                      onChange={(e) => setNewPhase({...newPhase, hours: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Récurrence</label>
                    <select
                      value={newPhase.recurrence}
                      onChange={(e) => setNewPhase({...newPhase, recurrence: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                    >
                      {RECURRENCE_TYPES.map(type => (
                        <option key={type.id} value={type.id}>{type.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Work Mode - For TPs, defenses, exams, projects */}
                {(newPhase.type === 'tp' || newPhase.type === 'defense' || newPhase.type === 'exam' || newPhase.type === 'project' || newPhase.type === 'mini-project' || newPhase.type === 'workshop' || newPhase.type === 'bttf' || newPhase.type === 'rush' || newPhase.type === 'kickoff' || newPhase.type === 'bootcamp') && (
                  <div className="mb-4 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Mode de travail
                    </label>
                    <select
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
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm mb-3"
                    >
                      {WORK_MODES.map(mode => (
                        <option key={mode.id} value={mode.id}>{mode.label}</option>
                      ))}
                    </select>

                    {newPhase.workMode === 'custom' && (
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Taille min du groupe</label>
                          <input
                            type="number"
                            min="1"
                            max="20"
                            value={newPhase.groupSizeMin}
                            onChange={(e) => setNewPhase({
                              ...newPhase,
                              groupSizeMin: parseInt(e.target.value) || 1
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-600 mb-1">Taille max du groupe</label>
                          <input
                            type="number"
                            min="1"
                            max="20"
                            value={newPhase.groupSizeMax}
                            onChange={(e) => setNewPhase({
                              ...newPhase,
                              groupSizeMax: parseInt(e.target.value) || 1
                            })}
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                          />
                        </div>
                      </div>
                    )}

                    <p className="text-xs text-gray-500 mt-2">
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
                  <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Durée d'un créneau (minutes)
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min="10"
                        max="120"
                        step="5"
                        value={newPhase.defenseSlotDuration}
                        onChange={(e) => setNewPhase({...newPhase, defenseSlotDuration: parseInt(e.target.value) || 30})}
                        className="w-32 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                      />
                      <span className="text-sm text-gray-600">
                        minutes par {newPhase.type === 'defense' ? 'soutenance' : 'examen'}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Cette durée sera utilisée pour générer automatiquement les créneaux dans le planning.
                    </p>
                  </div>
                )}

                {/* Recurrence Pattern */}
                {newPhase.recurrence !== 'once' && (
                  <div className="mb-4 p-3 bg-gray-50 rounded-lg space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {newPhase.recurrence === 'custom' ? 'Tous les X jours' : 'Nombre d\'occurrences'}
                        </label>
                        <input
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
                          className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                        />
                      </div>
                      {newPhase.recurrence === 'custom' && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre de répétitions</label>
                          <input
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
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                          />
                        </div>
                      )}
                    </div>

                    {(newPhase.recurrence === 'weekly' || newPhase.recurrence === 'biweekly') && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Jour(s) de la semaine</label>
                        <div className="flex gap-2">
                          {WEEKDAYS.map(day => (
                            <button
                              key={day.id}
                              type="button"
                              onClick={() => toggleWeekday(day.id)}
                              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                                newPhase.recurrencePattern.weekdays.includes(day.id)
                                  ? 'bg-primary-600 text-white'
                                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                              }`}
                            >
                              {day.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description (optionnelle)</label>
                  <textarea
                    value={newPhase.description}
                    onChange={(e) => setNewPhase({...newPhase, description: e.target.value})}
                    rows={2}
                    placeholder="Détails de la phase..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 text-sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={addPhase}
                  className="w-full px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
                >
                  {editingPhaseIndex !== null ? (
                    <>
                      <CheckCircle size={18} className="inline mr-2" />
                      Enregistrer les modifications
                    </>
                  ) : (
                    <>
                      <Plus size={18} className="inline mr-2" />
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
                    <h4 className="font-semibold text-gray-900">Phases configurées ({formData.phases.length})</h4>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <GripVertical size={14} />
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
                        className={`flex items-start justify-between p-4 bg-white border-2 border-gray-200 rounded-lg hover:shadow-sm transition-all cursor-move ${
                          draggedPhaseIndex === i ? 'opacity-50 scale-95' : ''
                        }`}
                      >
                        {/* Drag Handle */}
                        <div className="flex items-center justify-center w-8 flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
                          <GripVertical size={20} />
                        </div>

                        <div className="flex items-start gap-3 flex-1">
                          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <PhaseIcon size={20} className="text-primary-600" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-gray-400">#{i + 1}</span>
                              <h5 className="font-semibold text-gray-900">{phase.name}</h5>
                            </div>
                            <p className="text-sm text-gray-500 mb-1">{phaseType?.label}</p>
                            <div className="flex items-center gap-3 text-xs text-gray-600">
                              <span className="flex items-center gap-1">
                                <Clock size={12} />
                                {phase.hours}h × {phase.recurrence === 'once' ? '1' : phase.recurrencePattern?.occurrences || 1} = {phaseTotal}h
                              </span>
                              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded">{recurrenceType?.label}</span>
                              {phase.recurrence === 'weekly' && phase.recurrencePattern.weekdays.length > 0 && (
                                <span className="text-gray-500">
                                  {phase.recurrencePattern.weekdays.map(d => WEEKDAYS.find(w => w.id === d)?.label).join(', ')}
                                </span>
                              )}
                              {(phase.type === 'defense' || phase.type === 'exam') && phase.defenseSlotDuration && (
                                <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded">
                                  {phase.defenseSlotDuration}min/créneau
                                </span>
                              )}
                              {phase.workMode && phase.workMode !== 'individual' && (
                                <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded">
                                  {WORK_MODES.find(m => m.id === phase.workMode)?.label || `Groupe ${phase.groupSizeMin}-${phase.groupSizeMax}`}
                                </span>
                              )}
                            </div>
                            {phase.description && (
                              <p className="text-sm text-gray-600 mt-1">{phase.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => editPhase(i)}
                            className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="Modifier"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => removePhase(i)}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Supprimer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Total Hours Summary */}
              <div className="p-4 bg-gradient-to-r from-primary-50 to-violet-50 rounded-xl border border-primary-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-primary-700 font-medium">Volume horaire total</p>
                    <p className="text-xs text-primary-600 mt-0.5">
                      {formData.phases.length} phase{formData.phases.length > 1 ? 's' : ''} configurée{formData.phases.length > 1 ? 's' : ''}
                    </p>
                  </div>
                  <span className="text-3xl font-bold text-primary-600">{totalHours}h</span>
                </div>
              </div>
            </div>
          )}

          {/* Onglet Barème */}
          {activeTab === 'grading' && (
            <div className="space-y-4">
              {/* Epitech Template Info */}
              {formData.defaultGradingTemplate && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={18} />
                    <div className="flex-1">
                      <h4 className="font-semibold text-green-900 text-sm mb-1">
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
              <div className="p-4 bg-blue-50 rounded-xl">
                <p className="text-sm text-blue-800">
                  {formData.defaultGradingTemplate
                    ? "Complétez avec un barème personnalisé (optionnel). Le total doit faire 100%."
                    : "Définissez le barème de notation du module. Le total doit faire 100%."}
                </p>
              </div>

              <div className="grid grid-cols-12 gap-2 mb-3">
                <input
                  type="text"
                  value={newGrading.name}
                  onChange={(e) => setNewGrading({...newGrading, name: e.target.value})}
                  placeholder="Nom de l'évaluation"
                  className="col-span-5 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={newGrading.weight || ''}
                  onChange={(e) => setNewGrading({...newGrading, weight: parseFloat(e.target.value) || 0})}
                  placeholder="Poids %"
                  className="col-span-2 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
                />
                <select
                  value={newGrading.type}
                  onChange={(e) => setNewGrading({...newGrading, type: e.target.value})}
                  className="col-span-2 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500"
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
                </select>
                <button
                  type="button"
                  onClick={addGrading}
                  className="col-span-3 px-3 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
                >
                  Ajouter
                </button>
              </div>

              {formData.gradingScale.length > 0 && (
                <>
                  <ul className="space-y-2">
                    {formData.gradingScale.map((grading, i) => (
                      <li key={i} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-4">
                          <div className="w-16 text-center">
                            <span className="text-2xl font-bold text-primary-600">{grading.weight}%</span>
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{grading.name}</p>
                            <p className="text-sm text-gray-500 capitalize">{grading.type}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeGrading(i)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded"
                        >
                          <Trash2 size={16} />
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className={`p-4 rounded-xl ${
                    Math.abs(totalWeight - 100) < 0.01 ? 'bg-green-50' : 'bg-orange-50'
                  }`}>
                    <div className="flex items-center justify-between">
                      <span className={`font-medium ${
                        Math.abs(totalWeight - 100) < 0.01 ? 'text-green-900' : 'text-orange-900'
                      }`}>
                        Total du barème
                      </span>
                      <span className={`text-2xl font-bold ${
                        Math.abs(totalWeight - 100) < 0.01 ? 'text-green-600' : 'text-orange-600'
                      }`}>
                        {totalWeight}%
                      </span>
                    </div>
                    {Math.abs(totalWeight - 100) >= 0.01 && (
                      <p className="text-sm text-orange-700 mt-1">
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
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              {editModule ? 'Enregistrer' : 'Créer le module'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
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
  console.log('🎯 AddCursusModal mounted');
  const { token } = useAuthStore();
  const [quizzes, setQuizzes] = useState([]);
  console.log('📝 Initial state - token:', token ? 'present' : 'missing', 'quizzes:', quizzes.length);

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
    if (token) {
      loadQuizzes();
    }
  }, [token]);

  const loadQuizzes = async () => {
    try {
      console.log('🔄 Loading quizzes with token:', token ? 'present' : 'missing');
      const response = await fetch('http://localhost:3001/api/quizzes', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      console.log('📡 Quiz response status:', response.status);
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Quizzes loaded:', data.length, 'quizzes');
        console.log('Quiz data:', data);
        setQuizzes(data);
      } else {
        console.error('❌ Failed to load quizzes:', response.status, response.statusText);
        const errorData = await response.json();
        console.error('Error details:', errorData);
      }
    } catch (error) {
      console.error('Error loading quizzes:', error);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 p-6 rounded-t-3xl">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {editCursus ? 'Modifier le cursus' : 'Nouveau cursus'}
            </h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nom du cursus *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder="Ex: Bachelor Informatique"
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              required
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              placeholder="Décrivez le programme de formation..."
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Durée *</label>
              <input
                type="text"
                required
                value={formData.duration}
                onChange={(e) => setFormData({...formData, duration: e.target.value})}
                placeholder="Ex: 3 ans"
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Niveau *</label>
              <select
                required
                value={formData.level}
                onChange={(e) => setFormData({...formData, level: e.target.value})}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="Foundation">Foundation</option>
                <option value="Undergraduate">Undergraduate</option>
                <option value="Graduate">Graduate</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Quiz technique d'admission</label>
            <select
              value={formData.admissionQuizId || ''}
              onChange={(e) => setFormData({...formData, admissionQuizId: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Aucun quiz</option>
              {quizzes.map(quiz => (
                <option key={quiz._id} value={quiz._id}>
                  {quiz.name} ({quiz.questions?.length || 0} questions)
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Quiz technique présenté aux candidats après le test d'anglais
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Diplôme requis pour l'admission</label>
            <select
              value={formData.requiredDiploma || ''}
              onChange={(e) => setFormData({...formData, requiredDiploma: e.target.value})}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Aucun (carte d'identité uniquement)</option>
              <option value="bac">Baccalauréat</option>
              <option value="bachelor">Bachelor / Licence</option>
              <option value="master">Master</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">
              Document académique requis à l'étape administrative du portail candidat
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Couleur *</label>
            <div className="grid grid-cols-4 gap-3">
              {CURSUS_COLORS.map(color => (
                <button
                  key={color.id}
                  type="button"
                  onClick={() => setFormData({...formData, color: color.class})}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    formData.color === color.class
                      ? 'border-primary-500 ring-2 ring-primary-200'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className={`w-full h-8 rounded ${color.class}`}></div>
                  <p className="text-xs text-gray-600 mt-2 text-center">{color.label}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Icône *</label>
            <div className="grid grid-cols-5 gap-3">
              {CURSUS_ICONS.map(iconData => {
                const IconComponent = iconData.icon;
                return (
                  <button
                    key={iconData.label}
                    type="button"
                    onClick={() => setFormData({...formData, icon: iconData.iconName})}
                    className={`p-4 rounded-lg border-2 transition-all ${
                      formData.icon === iconData.iconName
                        ? 'border-primary-500 ring-2 ring-primary-200 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <IconComponent size={24} className="mx-auto text-gray-700" />
                    <p className="text-xs text-gray-600 mt-1 text-center">{iconData.label}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Epitech Import Section */}
          <div className="border-t border-gray-100 pt-6">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Import de structure (Epitech)</h3>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-2">
                {formData.structure ? (
                  <span className="text-green-600 font-medium">
                    ✓ Structure importée {formData.importedAt && `le ${new Date(formData.importedAt).toLocaleDateString()}`}
                  </span>
                ) : (
                  'Aucune structure importée'
                )}
              </p>
              {formData.importedFrom && (
                <p className="text-xs text-gray-500">Source: {formData.importedFrom}</p>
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
                      } catch (error) {
                        alert('Erreur lors de la lecture du fichier JSON');
                      }
                    };
                    reader.readAsText(file);
                  }
                }}
                className="mt-2 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
              />
              <p className="text-xs text-gray-500 mt-2">Importer un fichier JSON de structure de cursus (ex: cursus-with-grading.json)</p>
            </div>
          </div>

          <div className="flex gap-3 pt-6 border-t border-gray-100">
            <button
              type="submit"
              className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium"
            >
              {editCursus ? 'Enregistrer' : 'Créer le cursus'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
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
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Dupliquer le module</h2>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl transition-colors">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-gray-50 rounded-xl p-4">
            <p className="text-sm text-gray-600 mb-1">Module à dupliquer :</p>
            <p className="font-semibold text-gray-900">{module.code} - {module.name}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Vers quel cursus dupliquer ? *
            </label>
            <select
              value={selectedCursusId}
              onChange={(e) => setSelectedCursusId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              <option value="">Sélectionner un cursus</option>
              {availableCursus.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {availableCursus.length === 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800">
                Aucun autre cursus disponible. Créez un nouveau cursus pour pouvoir dupliquer ce module.
              </p>
            </div>
          )}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Note :</strong> Le module sera copié avec toutes ses configurations (phases, TPs, soutenances, barème de notation).
            </p>
          </div>
        </div>

        <div className="p-6 border-t border-gray-100 flex gap-3">
          <button
            onClick={handleDuplicate}
            disabled={!selectedCursusId}
            className="flex-1 bg-primary-600 text-white py-2.5 rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Dupliquer
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2.5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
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
    loading,
    errors,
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

  const handleModuleDragOver = (e, index) => {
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
      await Promise.all(reorderedModules.map((module, index) =>
        apiUpdateModule(module._id || module.id, { ...module, moduleOrder: index })
      ));
    } catch (error) {
      console.error('Error reordering modules:', error);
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
          <h1 className="text-2xl font-bold text-gray-900">Modules & Cursus</h1>
          <p className="text-gray-500 mt-1">Gestion des programmes et modules pédagogiques</p>
        </div>
        <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
          <button
            onClick={() => { setActiveView('cursus'); setSelectedCursus(null); }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeView === 'cursus'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FolderTree size={18} className="inline mr-2" />
            Cursus
          </button>
          <button
            onClick={() => setActiveView('modules')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              activeView === 'modules'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <BookOpen size={18} className="inline mr-2" />
            Modules
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          icon={FolderTree}
          label="Cursus"
          value={stats.cursus}
          color="bg-indigo-100 text-indigo-600"
        />
        <StatCard
          icon={BookOpen}
          label="Total modules"
          value={stats.total}
          color="bg-blue-100 text-blue-600"
        />
        <StatCard
          icon={CheckCircle}
          label="Modules actifs"
          value={stats.active}
          color="bg-green-100 text-green-600"
        />
        <StatCard
          icon={Award}
          label="Crédits totaux"
          value={stats.totalCredits}
          color="bg-purple-100 text-purple-600"
        />
        <StatCard
          icon={Clock}
          label="Volume horaire"
          value={`${stats.totalHours}h`}
          color="bg-orange-100 text-orange-600"
        />
      </div>

      {/* View: Cursus */}
      {activeView === 'cursus' && (
        <>
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">Liste des cursus</h2>
            <button
              onClick={() => { setEditCursus(null); setShowAddCursusModal(true); }}
              className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
            >
              <Plus size={18} />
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
                  className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => { setSelectedCursus(cur); setActiveView('modules'); }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl ${cur.color}`}>
                      <CursusIcon size={24} className="text-white" />
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={(e) => { e.stopPropagation(); setEditCursus(cur); setShowAddCursusModal(true); }}
                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteCursus(cursusId); }}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{cur.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">{cur.description}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {cur.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <BookOpen size={14} />
                      {curModules.length} module{curModules.length > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-600 bg-gray-100 px-2 py-1 rounded">
                      {cur.level}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {cursus.length === 0 && (
            <div className="bg-white rounded-2xl p-12 text-center">
              <FolderTree className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun cursus</h3>
              <p className="text-gray-500 mb-4">Créez votre premier programme de formation.</p>
              <button
                onClick={() => { setEditCursus(null); setShowAddCursusModal(true); }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
              >
                <Plus size={18} />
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
                className="text-primary-600 hover:underline"
              >
                Cursus
              </button>
              <span className="text-gray-400">/</span>
              <span className="text-gray-900 font-medium">{selectedCursus.name}</span>
            </div>
          )}

          {/* Toolbar */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                <div className="relative flex-1 lg:w-72">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                  <input
                    type="text"
                    placeholder="Rechercher un module..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoComplete="off"
                    data-form-type="other"
                    className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="all">Toutes catégories</option>
                  {MODULE_CATEGORIES.map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
                <select
                  value={filterSemester}
                  onChange={(e) => setFilterSemester(e.target.value)}
                  className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="all">Tous semestres</option>
                  {SEMESTERS.map(s => (
                    <option key={s.id} value={s.id}>{s.label}</option>
                  ))}
                </select>
              </div>
              <button
                onClick={() => { setEditModule(null); setShowAddModuleModal(true); }}
                className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium w-full lg:w-auto justify-center"
              >
                <Plus size={18} />
                Nouveau module
              </button>
            </div>
          </div>

          {/* Modules Display */}
          {selectedCursus ? (
            /* Liste avec drag & drop quand un cursus est sélectionné */
            <div className="space-y-3">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-sm text-blue-800">
                <strong>💡 Ordre de démarrage :</strong> Glissez-déposez les modules pour définir leur ordre de démarrage dans le planning. Les modules peuvent se chevaucher mais commenceront dans cet ordre.
              </div>
              {filteredModules.map((module, index) => (
                <div
                  key={module.id}
                  draggable
                  onDragStart={(e) => handleModuleDragStart(e, index)}
                  onDragOver={(e) => handleModuleDragOver(e, index)}
                  onDragLeave={handleModuleDragLeave}
                  onDrop={(e) => handleModuleDrop(e, index)}
                  onDragEnd={handleModuleDragEnd}
                  className={`bg-white rounded-xl border-2 border-gray-200 p-4 hover:shadow-md transition-all cursor-move ${
                    draggedModuleIndex === index ? 'opacity-50 scale-95' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Grip handle */}
                    <div className="flex items-center justify-center flex-shrink-0 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing">
                      <GripVertical size={24} />
                    </div>

                    {/* Order number */}
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary-100 text-primary-700 font-bold flex-shrink-0">
                      #{index + 1}
                    </div>

                    {/* Module info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900 truncate">{module.name}</h3>
                        <span className="text-sm text-gray-500 font-mono">{module.code}</span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>{module.semester}</span>
                        <span>•</span>
                        <span>{module.credits} crédits</span>
                        <span>•</span>
                        <span>{calculateModuleHours(module)}h</span>
                        {module.phases && (
                          <>
                            <span>•</span>
                            <span>{module.phases.length} phase(s)</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => setSelectedModule(module)}
                        className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                        title="Voir détails"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        onClick={() => { setEditModule(module); setShowAddModuleModal(true); }}
                        className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Modifier"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button
                        onClick={() => { setModuleToDuplicate(module); setShowDuplicateModal(true); }}
                        className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                        title="Dupliquer"
                      >
                        <Copy size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteModule(module.id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Supprimer"
                      >
                        <Trash2 size={18} />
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
                <div key={module.id} className="relative">
                  <ModuleCard
                    module={module}
                    onView={setSelectedModule}
                    onEdit={(module) => { setEditModule(module); setShowAddModuleModal(true); }}
                    onDelete={handleDeleteModule}
                  />
                  <button
                    onClick={() => { setModuleToDuplicate(module); setShowDuplicateModal(true); }}
                    className="absolute top-2 right-2 p-2 bg-white rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
                    title="Dupliquer vers un autre cursus"
                  >
                    <Copy size={14} className="text-gray-600" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {filteredModules.length === 0 && (
            <div className="bg-white rounded-2xl p-12 text-center">
              <BookOpen className="mx-auto text-gray-300 mb-4" size={48} />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun module trouvé</h3>
              <p className="text-gray-500 mb-4">
                {selectedCursus ? `Aucun module dans ce cursus.` : 'Créez votre premier module pédagogique.'}
              </p>
              <button
                onClick={() => { setEditModule(null); setShowAddModuleModal(true); }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors font-medium"
              >
                <Plus size={18} />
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
