import {
  UserPlus, GraduationCap, Building2, Wallet, Briefcase, Crown,
  CalendarRange, Settings,
} from 'lucide-react';

/**
 * Team registry — maps each Zeno app to its team, icon, and planning context.
 * Used by the Universal Planning System to scope plannings per team.
 */
export const TEAMS = {
  admissions: {
    id: 'admissions',
    label: 'Admissions',
    icon: UserPlus,
    appPath: '/admissions',
    color: '#3B82F6', // blue
  },
  pedagogy: {
    id: 'pedagogy',
    label: 'Pédagogie',
    icon: GraduationCap,
    appPath: '/pedagogy',
    color: '#3A675C', // primary teal
  },
  campus: {
    id: 'campus',
    label: 'Campus Life',
    icon: Building2,
    appPath: '/campus',
    color: '#8B5CF6', // violet
  },
  finances: {
    id: 'finances',
    label: 'Finances',
    icon: Wallet,
    appPath: '/finance',
    color: '#F59E0B', // amber
  },
  career: {
    id: 'career',
    label: 'Career',
    icon: Briefcase,
    appPath: '/career',
    color: '#10B981', // emerald
  },
  direction: {
    id: 'direction',
    label: 'Direction',
    icon: Crown,
    appPath: '/direction',
    color: '#F43F5E', // rose
  },
};

/**
 * Planning types supported by the Universal Planning System.
 */
export const PLANNING_TYPES = {
  team: { id: 'team', label: 'Planning équipe', icon: CalendarRange },
  event: { id: 'event', label: 'Événements', icon: CalendarRange },
  resource: { id: 'resource', label: 'Ressources', icon: Settings },
};

/**
 * Period types for retro-planning scoping.
 */
export const PERIOD_TYPES = [
  { value: 'month', label: 'Mensuel' },
  { value: 'trimester', label: 'Trimestriel' },
  { value: 'semester', label: 'Semestriel' },
  { value: 'year', label: 'Annuel' },
  { value: 'custom', label: 'Personnalisé' },
];

/**
 * Get team by app path (e.g., '/pedagogy' → pedagogy team)
 */
export function getTeamByPath(path) {
  return Object.values(TEAMS).find(t => path.startsWith(t.appPath)) || null;
}

/**
 * Get team ID from current location
 */
export function getTeamIdFromPath(pathname) {
  const team = getTeamByPath(pathname);
  return team?.id || null;
}
