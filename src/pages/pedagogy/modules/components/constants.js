import {
  Code,
  Globe,
  Database,
  Cpu,
  Palette,
  Users,
  Target,
  Play,
  School,
  FileText,
  Monitor,
  Folder,
  FolderOpen,
  Wrench,
  Clock,
  Zap,
  Award,
  Calendar,
  GraduationCap,
  BookOpen,
  FolderTree,
} from 'lucide-react';

export const MODULE_CATEGORIES = [
  { id: 'programming', label: 'Programmation', icon: Code, color: 'text-blue-600' },
  { id: 'web', label: 'Web Development', icon: Globe, color: 'text-green-600' },
  { id: 'data', label: 'Data & IA', icon: Database, color: 'text-purple-600' },
  { id: 'systems', label: 'Systemes & Reseaux', icon: Cpu, color: 'text-orange-600' },
  { id: 'design', label: 'Design & UX', icon: Palette, color: 'text-pink-600' },
  { id: 'soft_skills', label: 'Soft Skills', icon: Users, color: 'text-amber-600' },
  { id: 'project', label: 'Projet', icon: Target, color: 'text-red-600' },
];

export const SEMESTERS = [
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

export const PHASE_TYPES = [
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
  { id: 'meeting', label: 'Reunion', icon: Users },
  { id: 'other', label: 'Autre', icon: Calendar },
];

export const RECURRENCE_TYPES = [
  { id: 'once', label: 'Une seule fois' },
  { id: 'daily', label: 'Quotidien' },
  { id: 'weekly', label: 'Hebdomadaire' },
  { id: 'biweekly', label: 'Toutes les 2 semaines' },
  { id: 'monthly', label: 'Mensuel' },
  { id: 'custom', label: 'Personnalise' },
];

export const WEEKDAYS = [
  { id: 1, label: 'Lun', full: 'Lundi' },
  { id: 2, label: 'Mar', full: 'Mardi' },
  { id: 3, label: 'Mer', full: 'Mercredi' },
  { id: 4, label: 'Jeu', full: 'Jeudi' },
  { id: 5, label: 'Ven', full: 'Vendredi' },
  { id: 6, label: 'Sam', full: 'Samedi' },
  { id: 0, label: 'Dim', full: 'Dimanche' },
];

export const WORK_MODES = [
  { id: 'individual', label: 'Individuel', icon: Users, groupSize: [1, 1] },
  { id: 'pair', label: 'Binome', icon: Users, groupSize: [2, 2] },
  { id: 'small_group', label: 'Petit groupe (3-6)', icon: Users, groupSize: [3, 6] },
  { id: 'large_group', label: 'Grand groupe (7+)', icon: Users, groupSize: [7, 12] },
  { id: 'custom', label: 'Personnalise', icon: Users, groupSize: [1, 20] },
];

export const ICON_MAP = {
  'Code': Code,
  'GraduationCap': GraduationCap,
  'Award': Award,
  'BookOpen': BookOpen,
  'FolderTree': FolderTree,
};

// Helper function to calculate total hours from phases
export const calculateModuleHours = (module) => {
  if (!module.phases || module.phases.length === 0) {
    if (typeof module.hours === 'object' && module.hours !== null) {
      return (module.hours.lecture || 0) + (module.hours.practical || 0) + (module.hours.project || 0);
    }
    return module.hours || 0;
  }
  const totalHours = module.phases.reduce((sum, phase) => {
    const phaseHours = phase.hours || 0;
    const occurrences = phase.recurrence === 'once' ? 1 : (phase.recurrencePattern?.occurrences || 1);
    return sum + (phaseHours * occurrences);
  }, 0);
  return Math.ceil(totalHours);
};
