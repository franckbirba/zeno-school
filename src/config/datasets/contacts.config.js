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

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/contacts',
    fields: [
      // --- Informations de base ---
      { csvKey: 'Prenom', modelKey: 'firstName', label: 'Prenom', required: true },
      { csvKey: 'Nom', modelKey: 'lastName', label: 'Nom', required: true },
      { csvKey: 'Email', modelKey: 'email', label: 'Email', required: true },
      { csvKey: 'Telephone', modelKey: 'phone', label: 'Telephone' },
      { csvKey: 'Telephone Sec', modelKey: 'alternatePhone', label: 'Telephone secondaire' },
      { csvKey: 'WhatsApp', modelKey: 'whatsapp', label: 'WhatsApp' },
      { csvKey: 'Nom Prefere', modelKey: 'preferredName', label: 'Nom prefere / surnom' },
      // --- Classification ---
      { csvKey: 'Type', modelKey: 'type', label: 'Type (student, parent, candidate, lead, partner, alumni, staff)' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut (active, inactive, archived)' },
      { csvKey: 'Source', modelKey: 'source', label: 'Source (website, event, referral...)' },
      // --- Infos personnelles ---
      { csvKey: 'Genre', modelKey: 'gender', label: 'Genre (M, F)' },
      { csvKey: 'Date Naissance', modelKey: 'birthDate', label: 'Date de naissance' },
      { csvKey: 'Lieu Naissance', modelKey: 'birthPlace', label: 'Lieu de naissance' },
      { csvKey: 'Nationalite', modelKey: 'nationality', label: 'Nationalite' },
      { csvKey: 'Situation Familiale', modelKey: 'maritalStatus', label: 'Situation familiale' },
      { csvKey: 'Numero Etudiant', modelKey: 'studentNumber', label: 'Numero etudiant' },
      // --- Adresse ---
      { csvKey: 'Adresse', modelKey: 'address.street', label: 'Adresse' },
      { csvKey: 'Ville', modelKey: 'address.city', label: 'Ville' },
      { csvKey: 'Code Postal', modelKey: 'address.postalCode', label: 'Code postal' },
      { csvKey: 'Pays', modelKey: 'address.country', label: 'Pays' },
      // --- Professionnel ---
      { csvKey: 'Entreprise', modelKey: 'company', label: 'Entreprise' },
      { csvKey: 'Poste', modelKey: 'position', label: 'Poste / Fonction' },
      // --- Baccalaureat ---
      { csvKey: 'Bac Type', modelKey: 'bac.type', label: 'Type de bac' },
      { csvKey: 'Bac Serie', modelKey: 'bac.series', label: 'Serie du bac' },
      { csvKey: 'Bac Specialite', modelKey: 'bac.specialty', label: 'Specialite du bac' },
      { csvKey: 'Bac Numero', modelKey: 'bac.number', label: 'Numero de table' },
      { csvKey: 'Bac Annee', modelKey: 'bac.year', label: 'Annee du bac' },
      { csvKey: 'Bac Nationalite', modelKey: 'bac.nationality', label: 'Nationalite du bac' },
      { csvKey: 'Lycee Nom', modelKey: 'bac.highSchool.name', label: 'Nom du lycee' },
      { csvKey: 'Lycee Ville', modelKey: 'bac.highSchool.city', label: 'Ville du lycee' },
      { csvKey: 'Lycee Pays', modelKey: 'bac.highSchool.country', label: 'Pays du lycee' },
      // --- Etudes superieures ---
      { csvKey: 'Etudes Superieures', modelKey: 'higherEducation.hasStudies', label: 'A des etudes superieures (oui/non)' },
      { csvKey: 'Formation', modelKey: 'higherEducation.program', label: 'Formation / Programme' },
      { csvKey: 'Diplome', modelKey: 'higherEducation.diploma', label: 'Diplome obtenu' },
      { csvKey: 'Universite Nom', modelKey: 'higherEducation.university.name', label: 'Nom universite' },
      { csvKey: 'Universite Ville', modelKey: 'higherEducation.university.city', label: 'Ville universite' },
      { csvKey: 'Universite Pays', modelKey: 'higherEducation.university.country', label: 'Pays universite' },
      // --- Sante ---
      { csvKey: 'Allergies', modelKey: 'allergies', label: 'Allergies' },
      { csvKey: 'Sport', modelKey: 'sportsPreference', label: 'Preference sportive' },
      // --- Tuteur legal ---
      { csvKey: 'Tuteur Legal Prenom', modelKey: 'legalGuardian.firstName', label: 'Prenom tuteur legal' },
      { csvKey: 'Tuteur Legal Nom', modelKey: 'legalGuardian.lastName', label: 'Nom tuteur legal' },
      { csvKey: 'Tuteur Legal Relation', modelKey: 'legalGuardian.relation', label: 'Relation tuteur legal' },
      { csvKey: 'Tuteur Legal Profession', modelKey: 'legalGuardian.job', label: 'Profession tuteur legal' },
      { csvKey: 'Tuteur Legal Email', modelKey: 'legalGuardian.email', label: 'Email tuteur legal' },
      { csvKey: 'Tuteur Legal Telephone', modelKey: 'legalGuardian.phone', label: 'Telephone tuteur legal' },
      // --- Tuteur financier ---
      { csvKey: 'Tuteur Financier Prenom', modelKey: 'financialGuardian.firstName', label: 'Prenom tuteur financier' },
      { csvKey: 'Tuteur Financier Nom', modelKey: 'financialGuardian.lastName', label: 'Nom tuteur financier' },
      { csvKey: 'Tuteur Financier Relation', modelKey: 'financialGuardian.relation', label: 'Relation tuteur financier' },
      { csvKey: 'Tuteur Financier Profession', modelKey: 'financialGuardian.job', label: 'Profession tuteur financier' },
      { csvKey: 'Tuteur Financier Email', modelKey: 'financialGuardian.email', label: 'Email tuteur financier' },
      { csvKey: 'Tuteur Financier Telephone', modelKey: 'financialGuardian.phone', label: 'Telephone tuteur financier' },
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
