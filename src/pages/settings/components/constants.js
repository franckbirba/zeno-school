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
  ArrowUpDown,
  Activity,
} from 'lucide-react';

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
    id: 'import-export',
    label: 'Import / Export',
    icon: ArrowUpDown,
    permissions: [
      { id: 'import-export', label: 'Acceder', description: 'Importer et exporter des donnees depuis les datasets accessibles' },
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
  pedagogical_manager: [
    'students.view', 'students.create', 'students.edit',
    'candidates.view', 'candidates.edit',
    'grades.view', 'grades.create', 'grades.edit', 'grades.export',
    'attendance.view', 'attendance.create', 'attendance.edit', 'attendance.perdiem',
    'modules.view', 'modules.create', 'modules.edit',
    'planning.view', 'planning.create', 'planning.edit',
    'events.view', 'events.create', 'events.edit',
    'documents.view', 'documents.upload', 'documents.templates', 'documents.contracts',
    'import-export',
  ],
  admissions: [
    'candidates.view', 'candidates.create', 'candidates.edit', 'candidates.delete', 'candidates.pipeline',
    'students.view',
    'events.view', 'events.create', 'events.edit',
    'documents.view', 'documents.upload', 'documents.contracts',
    'import-export',
  ],
  daf: [
    'students.view',
    'finance.view', 'finance.payments', 'finance.validate', 'finance.reports',
    'documents.view', 'documents.upload',
    'import-export',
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
  { id: 'monitoring', label: 'Monitoring', icon: Activity },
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

// Note: TEAMS, RIGHTS, DEFAULT_ROLE_TEAMS, DEFAULT_ROLE_RIGHTS are now stored in MongoDB.
// Fetch via apiStore.fetchTeams() → apiStore.teams

export const PIPELINE_STAGES = [
  { id: 'lead', label: 'Lead', description: 'Email de premiere prise de contact' },
  { id: 'preregistered', label: 'Pre-inscrit', description: 'Confirmation de pre-inscription' },
  { id: 'interview', label: 'Entretien', description: 'Confirmation de creneau d\'entretien' },
  { id: 'admitted', label: 'Admis', description: 'Annonce d\'admission' },
  { id: 'enrolled', label: 'Inscrit', description: 'Confirmation d\'inscription finale' },
  { id: 'rejected', label: 'Refuse', description: 'Annonce de refus' },
];
