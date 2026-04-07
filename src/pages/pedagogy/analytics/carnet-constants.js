import {
  MessageSquare, AlertTriangle, UserX, Calendar, Users,
  ClipboardCheck, Scale,
} from 'lucide-react';

export const TYPE_CONFIG = {
  comments: { label: 'Commentaire', color: 'var(--accent-info)', icon: MessageSquare, variant: 'info' },
  sanctions: { label: 'Sanction', color: 'var(--accent-error)', icon: UserX, variant: 'error' },
  alerts: { label: 'Alerte', color: 'var(--accent-warning)', icon: AlertTriangle, variant: 'warning' },
  tracking: { label: 'Suivi', color: 'var(--accent-purple, #8b5cf6)', icon: Users, variant: 'purple' },
  tig: { label: 'TIG', color: 'var(--accent-info)', icon: ClipboardCheck, variant: 'info' },
  decisions: { label: 'Decision', color: 'var(--accent-primary)', icon: Scale, variant: 'default' },
  convocations: { label: 'Convocation', color: 'var(--text-secondary)', icon: Calendar, variant: 'default' },
};

export const ENTRY_TYPES = [
  { id: 'comments', label: 'Commentaire', icon: MessageSquare, emoji: '💬' },
  { id: 'alerts', label: 'Alerte', icon: AlertTriangle, emoji: '⚠️' },
  { id: 'sanctions', label: 'Sanction', icon: UserX, emoji: '🚫' },
  { id: 'convocations', label: 'Convocation', icon: Calendar, emoji: '📅' },
  { id: 'tracking', label: 'Suivi', icon: Users, emoji: '👥' },
  { id: 'tig', label: 'TIG', icon: ClipboardCheck, emoji: '🔧' },
  { id: 'decisions', label: 'Decision', icon: Scale, emoji: '⚖️' },
];

export const FILTER_GROUPS = [
  { id: 'all', label: 'Tout' },
  { id: 'alerts', label: 'Alertes', types: ['alerts'] },
  { id: 'sanctions', label: 'Sanctions', types: ['sanctions', 'tig'] },
  { id: 'suivi', label: 'Suivi', types: ['tracking', 'convocations', 'decisions'] },
];

export const IMMUTABLE_TYPES = ['sanctions', 'decisions'];

export const COMMENT_CATEGORIES = [
  { value: 'general', label: 'General' },
  { value: 'academic', label: 'Academique' },
  { value: 'behavior', label: 'Comportement' },
  { value: 'progress', label: 'Progres' },
  { value: 'warning', label: 'Avertissement' },
  { value: 'positive', label: 'Positif' },
];

export const VISIBILITY_OPTIONS = [
  { value: 'staff', label: 'Personnel uniquement' },
  { value: 'teachers', label: 'Enseignants' },
  { value: 'all', label: 'Tous' },
];

export const ALERT_TYPE_OPTIONS = [
  { value: 'attendance', label: 'Assiduite' },
  { value: 'grades', label: 'Notes' },
  { value: 'behavior', label: 'Comportement' },
  { value: 'health', label: 'Sante' },
  { value: 'financial', label: 'Financier' },
  { value: 'social', label: 'Social' },
];

export const SEVERITY_OPTIONS = [
  { value: 'low', label: 'Basse' },
  { value: 'medium', label: 'Moyenne' },
  { value: 'high', label: 'Haute' },
  { value: 'critical', label: 'Critique' },
];

export const SANCTION_TYPE_OPTIONS = [
  { value: 'warning', label: 'Avertissement' },
  { value: 'exclusion_temporary', label: 'Exclusion temporaire' },
  { value: 'exclusion_definitive', label: 'Exclusion definitive' },
  { value: 'work_service', label: 'Travail d\'interet general' },
  { value: 'other', label: 'Autre' },
];

export const TRACKING_TYPE_OPTIONS = [
  { value: 'meeting', label: 'Reunion' },
  { value: 'tutoring', label: 'Tutorat' },
  { value: 'counseling', label: 'Accompagnement' },
  { value: 'mentoring', label: 'Mentorat' },
  { value: 'workshop', label: 'Atelier' },
];

export const CONVOCATION_TYPE_OPTIONS = [
  { value: 'disciplinary', label: 'Disciplinaire' },
  { value: 'academic', label: 'Academique' },
  { value: 'administrative', label: 'Administratif' },
  { value: 'orientation', label: 'Orientation' },
  { value: 'other', label: 'Autre' },
];

export const COUNCIL_TYPE_OPTIONS = [
  { value: 'class_council', label: 'Conseil de classe' },
  { value: 'disciplinary_council', label: 'Conseil de discipline' },
];

export const DECISION_OPTIONS = [
  { value: 'pass', label: 'Passage' },
  { value: 'repeat', label: 'Redoublement' },
  { value: 'conditional_pass', label: 'Passage conditionnel' },
  { value: 'honors', label: 'Felicitations' },
  { value: 'warning_academic', label: 'Avertissement travail' },
  { value: 'warning', label: 'Avertissement' },
  { value: 'blame', label: 'Blame' },
  { value: 'temporary_exclusion', label: 'Exclusion temporaire' },
  { value: 'definitive_exclusion', label: 'Exclusion definitive' },
  { value: 'tig', label: 'TIG' },
  { value: 'other', label: 'Autre' },
];

export function getDateGroup(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const entryDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const diffDays = Math.floor((today - entryDay) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Aujourd'hui";
  if (diffDays === 1) return 'Hier';
  if (diffDays <= 7) return 'Cette semaine';
  if (diffDays <= 30) return 'Ce mois';
  if (diffDays <= 90) return 'Ce trimestre';
  return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
}

export function buildFeedEntries(record) {
  if (!record) return [];
  const entries = [];

  const add = (items, type, dateField = 'createdAt') => {
    if (!Array.isArray(items)) return;
    items.forEach(item => {
      entries.push({
        type,
        date: item[dateField] || item.date || item.createdAt,
        data: item,
        id: item._id || item.id,
      });
    });
  };

  add(record.comments, 'comments');
  add(record.sanctions, 'sanctions');
  add(record.alerts, 'alerts');
  add(record.tracking, 'tracking', 'date');
  add(record.tig, 'tig');
  add(record.councilDecisions, 'decisions', 'sessionDate');
  add(record.convocations, 'convocations', 'date');

  entries.sort((a, b) => new Date(b.date) - new Date(a.date));
  return entries;
}

export function getEntryDetails(type, data) {
  let title = '';
  let description = '';
  let author = '';

  switch (type) {
    case 'comments': {
      const cats = { general: 'General', academic: 'Academique', behavior: 'Comportement', progress: 'Progres', warning: 'Avertissement', positive: 'Positif' };
      title = cats[data.category] || 'General';
      description = data.content;
      author = data.author;
      break;
    }
    case 'sanctions': {
      const types = { warning: 'Avertissement', exclusion_temporary: 'Exclusion temporaire', exclusion_definitive: 'Exclusion definitive', work_service: 'TIG', other: 'Autre' };
      title = types[data.type] || data.type;
      description = data.reason;
      author = data.author;
      break;
    }
    case 'alerts':
      title = data.title || 'Alerte';
      description = data.description;
      author = data.reportedBy;
      break;
    case 'tracking': {
      const types = { meeting: 'Reunion', tutoring: 'Tutorat', counseling: 'Accompagnement', mentoring: 'Mentorat', workshop: 'Atelier' };
      title = types[data.type] || data.type;
      description = data.description;
      author = data.recordedBy;
      break;
    }
    case 'tig':
      title = 'Travail d\'interet general';
      description = data.reason;
      author = data.assignedBy;
      break;
    case 'decisions': {
      title = data.councilType === 'class_council' ? 'Conseil de Classe' : 'Conseil de Discipline';
      description = data.details;
      author = '';
      break;
    }
    case 'convocations': {
      title = data.reason || 'Convocation';
      description = data.notes;
      author = '';
      break;
    }
  }

  return { title, description, author };
}
