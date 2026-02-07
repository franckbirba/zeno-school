import {
  Settings as SettingsIcon,
  Users,
  Shield,
  Bell,
  Palette,
  Database,
  User,
  Check,
  FileJson,
  Plug,
  ClipboardCheck,
} from 'lucide-react';

export const ROLES = [
  { id: 'admin', label: 'Administrateur', description: 'Acces systeme complet', color: 'bg-red-100 text-red-700' },
  { id: 'director', label: 'Directeur', description: 'Acces complet a toutes les fonctionnalites', color: 'bg-purple-100 text-purple-700' },
  { id: 'pedagogy', label: 'Responsable Pedagogique', description: 'Gestion des modules, notes et assiduite', color: 'bg-blue-100 text-blue-700' },
  { id: 'admissions', label: 'Responsable Admissions', description: 'Gestion du pipeline candidats', color: 'bg-green-100 text-green-700' },
  { id: 'daf', label: 'Responsable Finance (DAF)', description: 'Gestion des paiements et facturation', color: 'bg-orange-100 text-orange-700' },
  { id: 'staff', label: 'Personnel', description: 'Acces au personnel et equipe pedagogique', color: 'bg-gray-100 text-gray-700' },
  { id: 'student', label: 'Etudiant', description: 'Acces au portail etudiant uniquement', color: 'bg-indigo-100 text-indigo-700' },
];

export const PERMISSION_MODULES = [
  {
    id: 'students',
    label: 'Etudiants',
    icon: Users,
    permissions: [
      { id: 'students.view', label: 'Consulter', description: 'Voir la liste des etudiants' },
      { id: 'students.create', label: 'Creer', description: 'Ajouter de nouveaux etudiants' },
      { id: 'students.edit', label: 'Modifier', description: 'Modifier les informations etudiants' },
      { id: 'students.delete', label: 'Supprimer', description: 'Supprimer des etudiants' },
    ]
  },
  {
    id: 'candidates',
    label: 'Candidats',
    icon: ClipboardCheck,
    permissions: [
      { id: 'candidates.view', label: 'Consulter', description: 'Voir les candidatures' },
      { id: 'candidates.create', label: 'Creer', description: 'Ajouter des candidats' },
      { id: 'candidates.edit', label: 'Modifier', description: 'Modifier les candidatures' },
      { id: 'candidates.delete', label: 'Supprimer', description: 'Supprimer des candidatures' },
      { id: 'candidates.pipeline', label: 'Pipeline', description: 'Gerer le pipeline admissions' },
    ]
  },
  {
    id: 'grades',
    label: 'Notes & Evaluations',
    icon: SettingsIcon,
    permissions: [
      { id: 'grades.view', label: 'Consulter', description: 'Voir les notes' },
      { id: 'grades.create', label: 'Saisir', description: 'Saisir des notes' },
      { id: 'grades.edit', label: 'Modifier', description: 'Modifier les notes' },
      { id: 'grades.delete', label: 'Supprimer', description: 'Supprimer des notes' },
      { id: 'grades.export', label: 'Exporter', description: 'Exporter les notes' },
    ]
  },
  {
    id: 'attendance',
    label: 'Assiduite',
    icon: Check,
    permissions: [
      { id: 'attendance.view', label: 'Consulter', description: 'Voir l\'assiduite' },
      { id: 'attendance.create', label: 'Saisir', description: 'Saisir les presences' },
      { id: 'attendance.edit', label: 'Modifier', description: 'Modifier les presences' },
      { id: 'attendance.perdiem', label: 'Per diem', description: 'Gerer les per diem' },
    ]
  },
  {
    id: 'modules',
    label: 'Modules & Cursus',
    icon: Database,
    permissions: [
      { id: 'modules.view', label: 'Consulter', description: 'Voir les modules' },
      { id: 'modules.create', label: 'Creer', description: 'Creer des modules' },
      { id: 'modules.edit', label: 'Modifier', description: 'Modifier les modules' },
      { id: 'modules.delete', label: 'Supprimer', description: 'Supprimer des modules' },
    ]
  },
  {
    id: 'planning',
    label: 'Planning',
    icon: SettingsIcon,
    permissions: [
      { id: 'planning.view', label: 'Consulter', description: 'Voir le planning' },
      { id: 'planning.create', label: 'Creer', description: 'Creer des sessions' },
      { id: 'planning.edit', label: 'Modifier', description: 'Modifier le planning' },
      { id: 'planning.delete', label: 'Supprimer', description: 'Supprimer des sessions' },
    ]
  },
  {
    id: 'finance',
    label: 'Finance',
    icon: SettingsIcon,
    permissions: [
      { id: 'finance.view', label: 'Consulter', description: 'Voir les finances' },
      { id: 'finance.payments', label: 'Paiements', description: 'Gerer les paiements' },
      { id: 'finance.validate', label: 'Valider', description: 'Valider les paiements' },
      { id: 'finance.reports', label: 'Rapports', description: 'Generer des rapports' },
    ]
  },
  {
    id: 'events',
    label: 'Evenements',
    icon: SettingsIcon,
    permissions: [
      { id: 'events.view', label: 'Consulter', description: 'Voir les evenements' },
      { id: 'events.create', label: 'Creer', description: 'Creer des evenements' },
      { id: 'events.edit', label: 'Modifier', description: 'Modifier les evenements' },
      { id: 'events.delete', label: 'Supprimer', description: 'Supprimer des evenements' },
    ]
  },
  {
    id: 'documents',
    label: 'Documents',
    icon: FileJson,
    permissions: [
      { id: 'documents.view', label: 'Consulter', description: 'Voir les documents' },
      { id: 'documents.upload', label: 'Uploader', description: 'Televerser des documents' },
      { id: 'documents.templates', label: 'Templates', description: 'Gerer les templates' },
      { id: 'documents.contracts', label: 'Contrats', description: 'Envoyer des contrats' },
    ]
  },
  {
    id: 'inventory',
    label: 'Inventaire',
    icon: Database,
    permissions: [
      { id: 'inventory.view', label: 'Consulter', description: 'Voir l\'inventaire' },
      { id: 'inventory.create', label: 'Creer', description: 'Ajouter des articles' },
      { id: 'inventory.edit', label: 'Modifier', description: 'Modifier l\'inventaire' },
      { id: 'inventory.delete', label: 'Supprimer', description: 'Supprimer des articles' },
    ]
  },
  {
    id: 'settings',
    label: 'Parametres',
    icon: SettingsIcon,
    permissions: [
      { id: 'settings.view', label: 'Consulter', description: 'Voir les parametres' },
      { id: 'settings.users', label: 'Utilisateurs', description: 'Gerer les utilisateurs' },
      { id: 'settings.roles', label: 'Roles', description: 'Gerer les roles' },
      { id: 'settings.integrations', label: 'Integrations', description: 'Gerer les integrations' },
    ]
  },
];

export const DEFAULT_ROLE_PERMISSIONS = {
  admin: ['all'],
  director: ['all'],
  pedagogy: [
    'students.view', 'students.create', 'students.edit',
    'candidates.view', 'candidates.edit',
    'grades.view', 'grades.create', 'grades.edit', 'grades.export',
    'attendance.view', 'attendance.create', 'attendance.edit', 'attendance.perdiem',
    'modules.view', 'modules.create', 'modules.edit',
    'planning.view', 'planning.create', 'planning.edit',
    'events.view', 'events.create', 'events.edit',
    'documents.view', 'documents.upload', 'documents.templates', 'documents.contracts',
  ],
  admissions: [
    'candidates.view', 'candidates.create', 'candidates.edit', 'candidates.delete', 'candidates.pipeline',
    'students.view',
    'events.view', 'events.create', 'events.edit',
    'documents.view', 'documents.upload', 'documents.contracts',
  ],
  daf: [
    'students.view',
    'finance.view', 'finance.payments', 'finance.validate', 'finance.reports',
    'documents.view', 'documents.upload',
  ],
  staff: [
    'students.view',
    'candidates.view',
    'grades.view',
    'attendance.view', 'attendance.create',
    'modules.view',
    'planning.view',
    'events.view', 'events.create',
    'documents.view', 'documents.upload',
    'inventory.view', 'inventory.create', 'inventory.edit',
  ],
  student: [
    'grades.view',
    'attendance.view',
    'planning.view',
    'events.view',
    'documents.view',
  ],
};

export const TABS = [
  { id: 'users', label: 'Utilisateurs', icon: Users },
  { id: 'roles', label: 'Roles & Permissions', icon: Shield },
  { id: 'admission', label: 'Admission', icon: User },
  { id: 'inscriptions', label: 'Inscriptions', icon: ClipboardCheck },
  { id: 'integrations', label: 'Integrations', icon: Plug },
  { id: 'migration', label: 'Migration MongoDB', icon: Database },
  { id: 'import-export', label: 'Import / Export', icon: FileJson },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Apparence', icon: Palette },
  { id: 'general', label: 'General', icon: SettingsIcon },
];

export const ENROLLMENT_STEP_ORDER = [
  'personal_info', 'documents', 'legal_guardian', 'financial_guardian',
  'first_payment', 'contract', 'final_validation',
];

export const STEP_LABELS = {
  personal_info: 'Informations personnelles',
  documents: 'Documents obligatoires',
  legal_guardian: 'Responsable legal',
  financial_guardian: 'Responsable financier',
  first_payment: 'Premier versement',
  contract: 'Signature du contrat',
  final_validation: 'Validation finale',
};

export const STEP_DESCRIPTIONS = {
  personal_info: 'Completer les informations personnelles du candidat',
  documents: 'Collecter les documents administratifs',
  legal_guardian: 'Informations du responsable legal (pedagogique)',
  financial_guardian: 'Informations du responsable financier',
  first_payment: 'Paiement de la premiere tranche',
  contract: 'Signature du contrat de scolarite via DocuSeal',
  final_validation: 'Validation administrative et creation du dossier etudiant',
};

export const REQUIRED_OPTIONS = [
  { value: true, label: 'Obligatoire' },
  { value: false, label: 'Desactive' },
  { value: 'if_minor', label: 'Si mineur' },
];

export const PIPELINE_STAGES = [
  { id: 'lead', label: 'Lead', description: 'Email de premiere prise de contact' },
  { id: 'preregistered', label: 'Pre-inscrit', description: 'Confirmation de pre-inscription' },
  { id: 'interview', label: 'Entretien', description: 'Confirmation de creneau d\'entretien' },
  { id: 'admitted', label: 'Admis', description: 'Annonce d\'admission' },
  { id: 'enrolled', label: 'Inscrit', description: 'Confirmation d\'inscription finale' },
  { id: 'rejected', label: 'Refuse', description: 'Annonce de refus' },
];
