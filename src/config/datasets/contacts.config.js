import { FILLOUT_INSCRIPTION_MAP, splitGuardianName } from '../../utils/csvUnifiedParser';

/**
 * Unflatten dot-notation keys into nested objects.
 */
function unflattenObject(flat) {
  const result = {};
  for (const [key, value] of Object.entries(flat)) {
    if (key.startsWith('_')) continue;
    const parts = key.split('.');
    let current = result;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!current[parts[i]] || typeof current[parts[i]] !== 'object') {
        current[parts[i]] = {};
      }
      current = current[parts[i]];
    }
    current[parts[parts.length - 1]] = value;
  }
  return result;
}

/**
 * Contacts Dataset Configuration
 * CRM contacts — import from Fillout CSVs or standard format
 */
export const contactsConfig = {
  // === IDENTITY ===
  id: 'contacts',
  entityType: 'contact',
  label: 'Contact',
  labelPlural: 'Contacts',
  icon: 'Users',

  // === ROUTES ===
  basePath: '/crm',
  detailPath: '/crm/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'contacts',
    fetchAction: 'fetchContacts',
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
    { id: 'grid', label: 'Grille', component: 'GridView' },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'contactCard',
  },

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'fullName',
      label: 'Nom',
      sortable: true,
      primary: true,
      width: '20%',
      render: 'custom',
      renderFn: (item) => `${item.firstName || ''} ${item.lastName || ''}`.trim() || '-',
    },
    {
      key: 'email',
      label: 'Email',
      width: '20%',
      muted: true,
    },
    {
      key: 'phone',
      label: 'Telephone',
      width: '12%',
      muted: true,
    },
    {
      key: 'type',
      label: 'Type',
      width: '10%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        student: { label: 'Etudiant', variant: 'info' },
        parent: { label: 'Parent', variant: 'purple' },
        candidate: { label: 'Candidat', variant: 'warning' },
        lead: { label: 'Lead', variant: 'default' },
        partner: { label: 'Partenaire', variant: 'success' },
        alumni: { label: 'Alumni', variant: 'info' },
        staff: { label: 'Staff', variant: 'primary' },
        company: { label: 'Entreprise', variant: 'default' },
        contact: { label: 'Contact', variant: 'default' },
      },
    },
    {
      key: 'status',
      label: 'Statut',
      width: '10%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        active: { label: 'Actif', variant: 'success' },
        inactive: { label: 'Inactif', variant: 'default' },
        archived: { label: 'Archive', variant: 'error' },
      },
    },
    {
      key: 'company',
      label: 'Entreprise',
      width: '14%',
      muted: true,
    },
    {
      key: 'source',
      label: 'Source',
      width: '10%',
      muted: true,
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      options: [
        { value: '', label: 'Tous les types' },
        { value: 'student', label: 'Etudiant' },
        { value: 'parent', label: 'Parent' },
        { value: 'candidate', label: 'Candidat' },
        { value: 'lead', label: 'Lead' },
        { value: 'partner', label: 'Partenaire' },
        { value: 'alumni', label: 'Alumni' },
        { value: 'staff', label: 'Staff' },
        { value: 'company', label: 'Entreprise' },
      ],
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      options: [
        { value: '', label: 'Tous les statuts' },
        { value: 'active', label: 'Actif' },
        { value: 'inactive', label: 'Inactif' },
        { value: 'archived', label: 'Archive' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un contact...',
    fields: ['firstName', 'lastName', 'email', 'phone', 'company'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'import',
        label: 'Importer',
        icon: 'Upload',
        variant: 'secondary',
        navigateTo: '/crm/contacts/import',
      },
      {
        id: 'export',
        label: 'Exporter',
        icon: 'Download',
        variant: 'secondary',
        handler: 'exportToExcel',
      },
      {
        id: 'create',
        label: 'Ajouter un Contact',
        icon: 'UserPlus',
        variant: 'primary',
        navigateTo: '/crm/new',
      },
    ],
    row: [
      {
        id: 'view',
        label: 'Voir',
        icon: 'Eye',
        navigateTo: '/crm/:id',
      },
    ],
  },

  // === STATS ===
  stats: [
    { key: 'total', label: 'Total Contacts', icon: 'Users', color: 'blue' },
    {
      key: 'custom',
      label: 'Etudiants',
      icon: 'GraduationCap',
      color: 'blue',
      compute: (data) => data.filter((c) => c.type === 'student').length,
    },
    {
      key: 'custom',
      label: 'Parents',
      icon: 'UserCircle',
      color: 'purple',
      compute: (data) => data.filter((c) => c.type === 'parent').length,
    },
    {
      key: 'custom',
      label: 'Partenaires',
      icon: 'Briefcase',
      color: 'orange',
      compute: (data) => data.filter((c) => c.type === 'partner').length,
    },
  ],

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/contacts',
    fields: [
      // --- Informations de base ---
      { csvKey: 'Prenom', modelKey: 'firstName', label: 'Prenom', required: true, example: 'Aminata' },
      { csvKey: 'Nom', modelKey: 'lastName', label: 'Nom', required: true, example: 'Kouassi' },
      { csvKey: 'Email', modelKey: 'email', label: 'Email', required: true, example: 'aminata@email.com' },
      { csvKey: 'Telephone', modelKey: 'phone', label: 'Telephone', example: '+225 07 00 00 00' },
      { csvKey: 'Telephone Sec', modelKey: 'alternatePhone', label: 'Telephone secondaire', example: '+225 05 00 00 00' },
      { csvKey: 'WhatsApp', modelKey: 'whatsapp', label: 'WhatsApp', example: '+225 07 00 00 00' },
      { csvKey: 'Nom Prefere', modelKey: 'preferredName', label: 'Nom prefere / surnom', example: 'Ami' },
      // --- Classification ---
      { csvKey: 'Type', modelKey: 'type', label: 'Type (student, parent, candidate, lead, partner, alumni, staff)', example: 'student' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut (active, inactive, archived)', example: 'active' },
      { csvKey: 'Source', modelKey: 'source', label: 'Source (website, event, referral...)', example: 'website' },
      // --- Infos personnelles ---
      { csvKey: 'Genre', modelKey: 'gender', label: 'Genre (M, F)', example: 'F' },
      { csvKey: 'Date Naissance', modelKey: 'birthDate', label: 'Date de naissance', example: '1998-05-20' },
      { csvKey: 'Lieu Naissance', modelKey: 'birthPlace', label: 'Lieu de naissance', example: 'Abidjan' },
      { csvKey: 'Nationalite', modelKey: 'nationality', label: 'Nationalite', example: 'Ivoirienne' },
      { csvKey: 'Situation Familiale', modelKey: 'maritalStatus', label: 'Situation familiale', example: 'Celibataire' },
      { csvKey: 'Numero Etudiant', modelKey: 'studentNumber', label: 'Numero etudiant', example: 'ETU-2025-001' },
      // --- Adresse ---
      { csvKey: 'Adresse', modelKey: 'address.street', label: 'Adresse', example: 'Rue 12, Cocody' },
      { csvKey: 'Ville', modelKey: 'address.city', label: 'Ville', example: 'Abidjan' },
      { csvKey: 'Code Postal', modelKey: 'address.postalCode', label: 'Code postal', example: '01 BP 1234' },
      { csvKey: 'Pays', modelKey: 'address.country', label: 'Pays', example: 'Cote d\'Ivoire' },
      // --- Professionnel ---
      { csvKey: 'Entreprise', modelKey: 'company', label: 'Entreprise', example: 'Tech Corp' },
      { csvKey: 'Poste', modelKey: 'position', label: 'Poste / Fonction', example: 'Stagiaire' },
      // --- Baccalaureat ---
      { csvKey: 'Bac Type', modelKey: 'bac.type', label: 'Type de bac', example: 'General' },
      { csvKey: 'Bac Serie', modelKey: 'bac.series', label: 'Serie du bac', example: 'C' },
      { csvKey: 'Bac Specialite', modelKey: 'bac.specialty', label: 'Specialite du bac', example: 'Mathematiques' },
      { csvKey: 'Bac Numero', modelKey: 'bac.number', label: 'Numero de table', example: '12345' },
      { csvKey: 'Bac Annee', modelKey: 'bac.year', label: 'Annee du bac', example: '2020' },
      { csvKey: 'Bac Nationalite', modelKey: 'bac.nationality', label: 'Nationalite du bac', example: 'Ivoirien' },
      { csvKey: 'Lycee Nom', modelKey: 'bac.highSchool.name', label: 'Nom du lycee', example: 'Lycee Classique Abidjan' },
      { csvKey: 'Lycee Ville', modelKey: 'bac.highSchool.city', label: 'Ville du lycee', example: 'Abidjan' },
      { csvKey: 'Lycee Pays', modelKey: 'bac.highSchool.country', label: 'Pays du lycee', example: 'Cote d\'Ivoire' },
      // --- Etudes superieures ---
      { csvKey: 'Etudes Superieures', modelKey: 'higherEducation.hasStudies', label: 'A des etudes superieures (oui/non)', example: 'oui' },
      { csvKey: 'Formation', modelKey: 'higherEducation.program', label: 'Formation / Programme', example: 'Licence Informatique' },
      { csvKey: 'Diplome', modelKey: 'higherEducation.diploma', label: 'Diplome obtenu', example: 'Licence' },
      { csvKey: 'Universite Nom', modelKey: 'higherEducation.university.name', label: 'Nom universite', example: 'Universite Felix Houphouet-Boigny' },
      { csvKey: 'Universite Ville', modelKey: 'higherEducation.university.city', label: 'Ville universite', example: 'Abidjan' },
      { csvKey: 'Universite Pays', modelKey: 'higherEducation.university.country', label: 'Pays universite', example: 'Cote d\'Ivoire' },
      // --- Sante ---
      { csvKey: 'Allergies', modelKey: 'allergies', label: 'Allergies', example: 'Aucune' },
      { csvKey: 'Sport', modelKey: 'sportsPreference', label: 'Preference sportive', example: 'Football' },
      // --- Tuteur legal ---
      { csvKey: 'Tuteur Legal Prenom', modelKey: 'legalGuardian.firstName', label: 'Prenom tuteur legal', example: 'Kouame' },
      { csvKey: 'Tuteur Legal Nom', modelKey: 'legalGuardian.lastName', label: 'Nom tuteur legal', example: 'Kouassi' },
      { csvKey: 'Tuteur Legal Relation', modelKey: 'legalGuardian.relation', label: 'Relation tuteur legal', example: 'Pere' },
      { csvKey: 'Tuteur Legal Profession', modelKey: 'legalGuardian.job', label: 'Profession tuteur legal', example: 'Ingenieur' },
      { csvKey: 'Tuteur Legal Email', modelKey: 'legalGuardian.email', label: 'Email tuteur legal', example: 'kouame.kouassi@email.com' },
      { csvKey: 'Tuteur Legal Telephone', modelKey: 'legalGuardian.phone', label: 'Telephone tuteur legal', example: '+225 07 11 22 33' },
      // --- Tuteur financier ---
      { csvKey: 'Tuteur Financier Prenom', modelKey: 'financialGuardian.firstName', label: 'Prenom tuteur financier', example: 'Awa' },
      { csvKey: 'Tuteur Financier Nom', modelKey: 'financialGuardian.lastName', label: 'Nom tuteur financier', example: 'Kouassi' },
      { csvKey: 'Tuteur Financier Relation', modelKey: 'financialGuardian.relation', label: 'Relation tuteur financier', example: 'Mere' },
      { csvKey: 'Tuteur Financier Profession', modelKey: 'financialGuardian.job', label: 'Profession tuteur financier', example: 'Commercante' },
      { csvKey: 'Tuteur Financier Email', modelKey: 'financialGuardian.email', label: 'Email tuteur financier', example: 'awa.kouassi@email.com' },
      { csvKey: 'Tuteur Financier Telephone', modelKey: 'financialGuardian.phone', label: 'Telephone tuteur financier', example: '+225 05 44 55 66' },
    ],
    // Fillout CSV column aliases
    aliases: FILLOUT_INSCRIPTION_MAP,
    transform: (mapped) => {
      const result = { ...mapped };
      // Normalize gender
      if (result.gender) {
        const g = result.gender.trim().toLowerCase();
        if (g === 'masculin' || g === 'homme' || g === 'male' || g === 'm') result.gender = 'M';
        else if (g === 'féminin' || g === 'feminin' || g === 'femme' || g === 'female' || g === 'f') result.gender = 'F';
      }
      // Normalize dates (DD/MM/YYYY → YYYY-MM-DD)
      if (result.birthDate) {
        const match = result.birthDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
        if (match) result.birthDate = `${match[3]}-${match[2]}-${match[1]}`;
      }
      // Lowercase email
      if (result.email) result.email = result.email.toLowerCase().trim();
      // Convert boolean strings
      if (result['higherEducation.hasStudies']) {
        const val = result['higherEducation.hasStudies'].toLowerCase();
        result['higherEducation.hasStudies'] = val === 'oui' || val === 'yes' || val === 'true';
      }
      // Process guardian combined names
      for (const prefix of ['financialGuardian', 'legalGuardian']) {
        const combinedKey = `${prefix}._combinedName`;
        if (result[combinedKey]) {
          const { firstName, lastName } = splitGuardianName(result[combinedKey]);
          result[`${prefix}.firstName`] = firstName;
          result[`${prefix}.lastName`] = lastName;
          delete result[combinedKey];
        }
      }
      // Default type to 'contact' if not set
      if (!result.type) result.type = 'contact';
      // Unflatten dot-notation keys into nested objects
      const flat = {};
      const nested = {};
      for (const [key, value] of Object.entries(result)) {
        if (key.includes('.')) {
          flat[key] = value;
        } else {
          nested[key] = value;
        }
      }
      return { ...nested, ...unflattenObject(flat) };
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'firstName', label: 'Prenom' },
      { key: 'lastName', label: 'Nom' },
      { key: 'email', label: 'Email' },
      { key: 'phone', label: 'Telephone' },
      { key: 'whatsapp', label: 'WhatsApp' },
      { key: 'type', label: 'Type' },
      { key: 'status', label: 'Statut' },
      { key: 'gender', label: 'Genre' },
      { key: 'birthDate', label: 'Date de naissance', format: 'date' },
      { key: 'birthPlace', label: 'Lieu de naissance' },
      { key: 'nationality', label: 'Nationalite' },
      { key: 'address.street', label: 'Adresse' },
      { key: 'address.city', label: 'Ville' },
      { key: 'address.postalCode', label: 'Code Postal' },
      { key: 'address.country', label: 'Pays' },
      { key: 'company', label: 'Entreprise' },
      { key: 'position', label: 'Poste' },
      { key: 'source', label: 'Source' },
    ],
    filename: 'contacts',
    sheetName: 'Contacts',
  },
};
