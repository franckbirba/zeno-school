/**
 * Reference seed data - single source of truth
 * Used by both the CLI seed script and the /seed API endpoint
 *
 * Types:
 * - Career: company, jobTitle, sector, city, country, nationality
 * - Planning: eventType, deliveryMode, eventStatus
 * - Settings: currency, language
 * - Admissions: contactType
 * - Pedagogy: section, program
 */

const SEED_DATA = {
  // ═══════════════════════════════════════
  // CAREER DATA (existing)
  // ═══════════════════════════════════════

  // Secteurs d'activite courants
  sector: [
    'Tech / Startups',
    'Finance / Banque',
    'Telecom',
    'E-commerce',
    'Energie',
    'Conseil / Audit',
    'Education',
    'Sante',
    'Agroalimentaire',
    'Logistique / Transport',
    'Immobilier',
    'Assurance',
    'ONG / Humanitaire',
    'Administration publique',
    'Media / Communication',
    'Industrie',
    'BTP / Construction',
    'Commerce / Distribution',
    'Tourisme / Hotellerie',
  ],

  // Titres de postes courants
  jobTitle: [
    'Developpeur Full Stack',
    'Developpeur Frontend',
    'Developpeur Backend',
    'Developpeur Mobile',
    'Developpeur Web',
    'Ingenieur Logiciel',
    'Ingenieur DevOps',
    'Ingenieur Cloud',
    'Ingenieur Systeme',
    'Ingenieur Reseau',
    'Ingenieur Securite',
    'Ingenieur Data',
    'Ingenieur IA / Machine Learning',
    'Analyste de donnees',
    'Scientifique des donnees',
    'Architecte Logiciel',
    'Chef de projet IT',
    'Chef de projet Digital',
    'Chef de produit',
    'Responsable technique',
    'Directeur technique (CTO)',
    'Directeur general (CEO)',
    'Designer UX/UI',
    'Consultant IT',
    'Consultant Digital',
    'Administrateur systeme',
    'Administrateur base de donnees',
    'Analyste fonctionnel',
    'Testeur QA',
    'Scrum Master',
    'Product Owner',
    'Developpeur Blockchain',
    'Technicien support',
    'Formateur IT',
    'Entrepreneur',
    'Freelance',
  ],

  // Pays avec codes
  country: [
    { value: "Cote d'Ivoire", metadata: { code: 'CI' } },
    { value: 'Benin', metadata: { code: 'BJ' } },
    { value: 'Senegal', metadata: { code: 'SN' } },
    { value: 'Togo', metadata: { code: 'TG' } },
    { value: 'Burkina Faso', metadata: { code: 'BF' } },
    { value: 'Mali', metadata: { code: 'ML' } },
    { value: 'Niger', metadata: { code: 'NE' } },
    { value: 'Cameroun', metadata: { code: 'CM' } },
    { value: 'Gabon', metadata: { code: 'GA' } },
    { value: 'Congo', metadata: { code: 'CG' } },
    { value: 'Guinee', metadata: { code: 'GN' } },
    { value: 'Tchad', metadata: { code: 'TD' } },
    { value: 'Maroc', metadata: { code: 'MA' } },
    { value: 'France', metadata: { code: 'FR' } },
    { value: 'Canada', metadata: { code: 'CA' } },
    { value: 'Etats-Unis', metadata: { code: 'US' } },
    { value: 'Royaume-Uni', metadata: { code: 'GB' } },
    { value: 'Emirats Arabes Unis', metadata: { code: 'AE' } },
  ],

  // Nationalites
  nationality: [
    'Ivoirienne',
    'Beninoise',
    'Senegalaise',
    'Togolaise',
    'Burkinabe',
    'Malienne',
    'Nigerienne',
    'Camerounaise',
    'Gabonaise',
    'Congolaise',
    'Guineenne',
    'Tchadienne',
    'Marocaine',
    'Francaise',
    'Canadienne',
    'Americaine',
    'Britannique',
    'Emiratie',
    'Nigeriane',
    'Ghaneenne',
  ],

  // Villes principales
  city: [
    { value: 'Abidjan', metadata: { country: 'CI' } },
    { value: 'Cotonou', metadata: { country: 'BJ' } },
    { value: 'Dakar', metadata: { country: 'SN' } },
    { value: 'Lome', metadata: { country: 'TG' } },
    { value: 'Ouagadougou', metadata: { country: 'BF' } },
    { value: 'Bamako', metadata: { country: 'ML' } },
    { value: 'Niamey', metadata: { country: 'NE' } },
    { value: 'Douala', metadata: { country: 'CM' } },
    { value: 'Yaounde', metadata: { country: 'CM' } },
    { value: 'Libreville', metadata: { country: 'GA' } },
    { value: 'Brazzaville', metadata: { country: 'CG' } },
    { value: 'Conakry', metadata: { country: 'GN' } },
    { value: 'Casablanca', metadata: { country: 'MA' } },
    { value: 'Paris', metadata: { country: 'FR' } },
    { value: 'Montreal', metadata: { country: 'CA' } },
    { value: 'Dubai', metadata: { country: 'AE' } },
    { value: 'Lagos', metadata: { country: 'NG' } },
    { value: 'Accra', metadata: { country: 'GH' } },
  ],

  // Entreprises connues en Afrique et internationales
  company: [
    // Telecom
    { value: 'Orange', metadata: { sector: 'Telecom' } },
    { value: 'MTN', metadata: { sector: 'Telecom' } },
    { value: 'Moov Africa', metadata: { sector: 'Telecom' } },
    { value: 'Airtel', metadata: { sector: 'Telecom' } },
    // Finance / Banque
    { value: 'Wave', metadata: { sector: 'Finance / Banque' } },
    { value: 'Flutterwave', metadata: { sector: 'Finance / Banque' } },
    { value: 'Societe Generale', metadata: { sector: 'Finance / Banque' } },
    { value: 'Ecobank', metadata: { sector: 'Finance / Banque' } },
    { value: 'BICICI', metadata: { sector: 'Finance / Banque' } },
    { value: 'BIAO', metadata: { sector: 'Finance / Banque' } },
    { value: 'Coris Bank', metadata: { sector: 'Finance / Banque' } },
    { value: 'UBA', metadata: { sector: 'Finance / Banque' } },
    { value: 'BOA', metadata: { sector: 'Finance / Banque' } },
    { value: 'Orange Money', metadata: { sector: 'Finance / Banque' } },
    { value: 'MTN Mobile Money', metadata: { sector: 'Finance / Banque' } },
    // E-commerce
    { value: 'Jumia', metadata: { sector: 'E-commerce' } },
    { value: 'Glovo', metadata: { sector: 'E-commerce' } },
    { value: 'Yango', metadata: { sector: 'E-commerce' } },
    { value: 'Bolt', metadata: { sector: 'E-commerce' } },
    // Tech / Startups
    { value: 'Andela', metadata: { sector: 'Tech / Startups' } },
    { value: 'Microsoft', metadata: { sector: 'Tech / Startups' } },
    { value: 'Google', metadata: { sector: 'Tech / Startups' } },
    { value: 'Amazon', metadata: { sector: 'Tech / Startups' } },
    { value: 'Meta', metadata: { sector: 'Tech / Startups' } },
    { value: 'IBM', metadata: { sector: 'Tech / Startups' } },
    { value: 'Oracle', metadata: { sector: 'Tech / Startups' } },
    { value: 'SAP', metadata: { sector: 'Tech / Startups' } },
    { value: 'Huawei', metadata: { sector: 'Tech / Startups' } },
    // Conseil / Audit
    { value: 'Capgemini', metadata: { sector: 'Conseil / Audit' } },
    { value: 'Accenture', metadata: { sector: 'Conseil / Audit' } },
    { value: 'Deloitte', metadata: { sector: 'Conseil / Audit' } },
    { value: 'PWC', metadata: { sector: 'Conseil / Audit' } },
    { value: 'KPMG', metadata: { sector: 'Conseil / Audit' } },
    { value: 'EY', metadata: { sector: 'Conseil / Audit' } },
    { value: 'McKinsey', metadata: { sector: 'Conseil / Audit' } },
    { value: 'BCG', metadata: { sector: 'Conseil / Audit' } },
    // Assurance
    { value: 'NSIA', metadata: { sector: 'Assurance' } },
    { value: 'Allianz', metadata: { sector: 'Assurance' } },
    { value: 'AXA', metadata: { sector: 'Assurance' } },
    { value: 'Sanlam', metadata: { sector: 'Assurance' } },
    // Education
    { value: 'Epitech', metadata: { sector: 'Education' } },
    { value: 'Holberton School', metadata: { sector: 'Education' } },
    // Energie
    { value: 'CIE', metadata: { sector: 'Energie' } },
    { value: 'SODECI', metadata: { sector: 'Energie' } },
    { value: 'Total Energies', metadata: { sector: 'Energie' } },
    // Agroalimentaire
    { value: 'Nestle', metadata: { sector: 'Agroalimentaire' } },
    { value: 'SIFCA', metadata: { sector: 'Agroalimentaire' } },
    { value: 'Cemoi', metadata: { sector: 'Agroalimentaire' } },
    // Independant
    { value: 'Freelance / Independant', metadata: { sector: 'Tech / Startups' } },
    { value: 'Startup personnelle', metadata: { sector: 'Tech / Startups' } },
  ],

  // ═══════════════════════════════════════
  // PLANNING DATA (new)
  // ═══════════════════════════════════════

  eventType: [
    { value: 'kickoff', metadata: { label: 'Kickoff' } },
    { value: 'bootcamp', metadata: { label: 'Bootcamp' } },
    { value: 'course', metadata: { label: 'Cours' } },
    { value: 'tp', metadata: { label: 'TP' } },
    { value: 'defense', metadata: { label: 'Soutenance' } },
    { value: 'exam', metadata: { label: 'Examen' } },
    { value: 'meeting', metadata: { label: 'Reunion' } },
    { value: 'period', metadata: { label: 'Periode' } },
    { value: 'online', metadata: { label: 'En ligne' } },
    { value: 'recruitment', metadata: { label: 'Recrutement' } },
    { value: 'masterclass', metadata: { label: 'Masterclass' } },
    { value: 'intervention', metadata: { label: 'Intervention' } },
    { value: 'admission_campaign', metadata: { label: 'Campagne admission' } },
    { value: 'admission_interview', metadata: { label: 'Entretien admission' } },
    { value: 'meetup', metadata: { label: 'Meetup' } },
    { value: 'hackathon', metadata: { label: 'Hackathon' } },
    { value: 'demo_day', metadata: { label: 'Demo Day' } },
    { value: 'student_association', metadata: { label: 'Association Etudiante' } },
    { value: 'workshop', metadata: { label: 'Workshop' } },
    { value: 'conference', metadata: { label: 'Conference' } },
    { value: 'other', metadata: { label: 'Autre' } },
  ],

  deliveryMode: [
    { value: 'onsite', metadata: { label: 'Presentiel' } },
    { value: 'online', metadata: { label: 'En ligne' } },
    { value: 'hybrid', metadata: { label: 'Hybride' } },
  ],

  eventStatus: [
    { value: 'draft', metadata: { label: 'Brouillon' } },
    { value: 'tentative', metadata: { label: 'Provisoire' } },
    { value: 'confirmed', metadata: { label: 'Confirme' } },
  ],

  // ═══════════════════════════════════════
  // SETTINGS DATA (new)
  // ═══════════════════════════════════════

  currency: [
    { value: 'XOF', metadata: { label: 'FCFA (XOF)' } },
    { value: 'EUR', metadata: { label: 'Euro (EUR)' } },
    { value: 'USD', metadata: { label: 'Dollar US (USD)' } },
    { value: 'GBP', metadata: { label: 'Livre Sterling (GBP)' } },
  ],

  language: ['Francais', 'English', 'Arabe'],

  // ═══════════════════════════════════════
  // ADMISSIONS DATA (new)
  // ═══════════════════════════════════════

  contactType: ['Email', 'Telephone', 'WhatsApp', 'Reunion', 'SMS'],

  // ═══════════════════════════════════════
  // PEDAGOGY DATA (new)
  // ═══════════════════════════════════════

  section: ['Coding', 'Digital', 'MSc', 'Innovation & Entrepreneurship'],

  program: ['PGE', 'MSc Pro', 'Grande Ecole', 'Digital'],
};

export default SEED_DATA;
