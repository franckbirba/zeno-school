/**
 * Template Variable Replacement Utility (Frontend)
 *
 * Replaces {{variable}} placeholders in templates with actual data.
 * Supports nested objects (e.g., {{bac.year}}, {{legalGuardian.name}}, {{event.date}})
 *
 * Usage:
 *   import { replaceTemplateVariables, prepareContactData, prepareEventData } from '@/utils/templateUtils';
 *
 *   const contactData = prepareContactData(contact);
 *   const eventData = prepareEventData(event);
 *   const result = replaceTemplateVariables(template.body, contactData, eventData);
 */

/**
 * Get value from nested object using dot notation
 * @param {Object} obj - The object to search in
 * @param {String} path - Dot notation path (e.g., 'bac.year', 'event.name')
 * @returns {*} The value at the path, or empty string if not found
 */
function getNestedValue(obj, path) {
  if (!obj || !path) return '';

  const keys = path.split('.');
  let value = obj;

  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return '';
    }
  }

  // Convert dates to readable format
  if (value instanceof Date) {
    return value.toLocaleDateString('fr-FR');
  }

  // Return empty string for null/undefined
  if (value === null || value === undefined) {
    return '';
  }

  return String(value);
}

/**
 * Replace all {{variable}} placeholders in a template string
 * @param {String} template - The template string with {{variable}} placeholders
 * @param {Object} data - Primary data object (contact, candidate, etc.)
 * @param {Object} extraData - Additional data sources (event, registration, etc.)
 * @param {Object} options - Options: { convertLineBreaks: true }
 * @returns {String} The template with all variables replaced
 */
export function replaceTemplateVariables(template, data = {}, extraData = {}, options = {}) {
  if (!template || typeof template !== 'string') {
    return template || '';
  }

  // Merge all data sources
  const allData = { ...data, ...extraData };

  // Find all {{variable}} patterns and replace them
  const variablePattern = /\{\{([a-zA-Z0-9_.]+)\}\}/g;

  let result = template.replace(variablePattern, (match, variablePath) => {
    const value = getNestedValue(allData, variablePath);
    return value;
  });

  // Convert line breaks to HTML <br> tags if needed (for email preview)
  if (options.convertLineBreaks !== false) {
    result = result.replace(/\n/g, '<br>');
  }

  return result;
}

/**
 * Prepare contact/candidate data for template replacement
 * Normalizes field names and formats dates
 * @param {Object} contact - Contact or candidate object
 * @returns {Object} Normalized data ready for template replacement
 */
export function prepareContactData(contact) {
  if (!contact) return {};

  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR');
  };

  return {
    // Identité (correspond aux champs apiService.getContactFields())
    firstName: contact.firstName || '',
    lastName: contact.lastName || '',
    preferredName: contact.preferredName || '',
    name: `${contact.firstName || ''} ${contact.lastName || ''}`.trim(),
    fullName: `${contact.firstName || ''} ${contact.lastName || ''}`.trim(),
    email: contact.email || '',
    phone: contact.phone || '',
    alternatePhone: contact.alternatePhone || '',
    whatsapp: contact.whatsapp || '',
    gender: contact.gender || '',
    age: contact.age || '',
    dateOfBirth: formatDate(contact.dateOfBirth || contact.birthDate),
    birthDate: formatDate(contact.birthDate || contact.dateOfBirth),
    birthPlace: contact.birthPlace || '',
    nationality: contact.nationality || '',

    // Adresse (structure imbriquée pour correspondre à address.street, address.city, etc.)
    address: {
      street: contact.address?.street || contact.address || '',
      city: contact.address?.city || contact.city || '',
      country: contact.address?.country || contact.country || '',
      postalCode: contact.address?.postalCode || contact.postalCode || '',
    },
    // Aussi disponible en format plat pour compatibilité
    city: contact.address?.city || contact.city || '',
    country: contact.address?.country || contact.country || '',
    postalCode: contact.address?.postalCode || contact.postalCode || '',

    // Programme et admission (candidats)
    program: contact.program || '',
    intake: contact.intake || '',
    stage: contact.stage || '',
    decision: contact.decision || '',
    matricule: contact.matricule || '',

    // Baccalauréat (clés alignées avec apiService: bac.type, bac.series, etc.)
    bac: {
      type: contact.bac?.type || contact.bac?.bacType || '',
      bacType: contact.bac?.bacType || contact.bac?.type || '', // Alias pour compatibilité
      series: contact.bac?.series || '',
      specialty: contact.bac?.specialty || '',
      year: contact.bac?.year || '',
      number: contact.bac?.number || '',
      nationality: contact.bac?.nationality || '',
      highSchool: {
        name: contact.bac?.highSchool?.name || '',
        city: contact.bac?.highSchool?.city || '',
        country: contact.bac?.highSchool?.country || '',
      },
    },

    // Études supérieures
    higherEducation: {
      hasStudies: contact.higherEducation?.hasStudies || false,
      program: contact.higherEducation?.program || '',
      diploma: contact.higherEducation?.diploma || '',
      university: {
        name: contact.higherEducation?.university?.name || '',
        city: contact.higherEducation?.university?.city || '',
        country: contact.higherEducation?.university?.country || '',
      },
    },

    // Tuteur légal (clés alignées avec apiService: legalGuardian.job, etc.)
    legalGuardian: {
      name: contact.legalGuardian?.name || `${contact.legalGuardian?.firstName || ''} ${contact.legalGuardian?.lastName || ''}`.trim(),
      firstName: contact.legalGuardian?.firstName || '',
      lastName: contact.legalGuardian?.lastName || '',
      email: contact.legalGuardian?.email || '',
      phone: contact.legalGuardian?.phone || '',
      relation: contact.legalGuardian?.relation || contact.legalGuardian?.relationship || '',
      job: contact.legalGuardian?.job || contact.legalGuardian?.occupation || '',
      occupation: contact.legalGuardian?.occupation || contact.legalGuardian?.job || '', // Alias
    },

    // Référent financier (clés alignées avec apiService)
    financialGuardian: {
      name: contact.financialGuardian?.name || `${contact.financialGuardian?.firstName || ''} ${contact.financialGuardian?.lastName || ''}`.trim(),
      firstName: contact.financialGuardian?.firstName || '',
      lastName: contact.financialGuardian?.lastName || '',
      email: contact.financialGuardian?.email || '',
      phone: contact.financialGuardian?.phone || '',
      relation: contact.financialGuardian?.relation || contact.financialGuardian?.relationship || '',
      job: contact.financialGuardian?.job || contact.financialGuardian?.occupation || '',
      occupation: contact.financialGuardian?.occupation || contact.financialGuardian?.job || '', // Alias
    },

    // Parent (format simplifié)
    parentName: contact.parentName || '',
    parentEmail: contact.parentEmail || '',
    parentPhone: contact.parentPhone || '',

    // Santé et préférences
    allergies: contact.allergies || '',
    sportsPreference: contact.sportsPreference || '',

    // Compétences
    englishLevel: contact.englishLevel || '',

    // Métadonnées
    source: contact.source || '',
    year: contact.year || '',
    priority: contact.priority || '',

    // Études antérieures (format simplifié)
    previousSchool: contact.previousSchool || contact.lastSchool || '',
    lastDiploma: contact.lastDiploma || '',
    graduationYear: contact.graduationYear || '',
    currentSituation: contact.currentSituation || '',
    motivation: contact.motivation || '',

    // Fillout metadata
    fillout: {
      submissionId: contact.fillout?.submissionId || '',
      status: contact.fillout?.status || '',
      airtableRecordId: contact.fillout?.airtableRecordId || '',
    },
  };
}

/**
 * Prepare event data for template replacement
 * Formats dates and creates URLs
 * @param {Object} event - Event object
 * @param {Object} registration - Optional registration object
 * @param {String} baseUrl - Base URL for generating links (defaults to window.location.origin)
 * @returns {Object} Formatted event data for templates
 */
export function prepareEventData(event, registration = null, baseUrl = '') {
  if (!event) return {};

  const effectiveBaseUrl = baseUrl || (typeof window !== 'undefined' ? window.location.origin : '');

  const formatEventDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const eventData = {
    event: {
      name: event.name || '',
      description: event.description || '',
      type: event.type || '',
      date: formatEventDate(event.startDate),
      startDate: formatEventDate(event.startDate),
      endDate: formatEventDate(event.endDate),
      startTime: event.startTime || '',
      endTime: event.endTime || '',
      location: event.location || event.venue || '',
      venue: event.venue || event.location || '',
      roomName: event.roomName || '',
      roomCode: event.roomCode || '',
      roomBuilding: event.roomBuilding || '',
      roomFloor: event.roomFloor || '',
      capacity: event.capacity ? String(event.capacity) : '',
      organizer: event.organizer || '',
      status: event.status || '',
    },
  };

  if (registration) {
    const regId = registration._id || registration.id;
    eventData.registration = {
      confirmUrl: effectiveBaseUrl ? `${effectiveBaseUrl}/events/${event._id}/confirm/${regId}` : '',
      cancelUrl: effectiveBaseUrl ? `${effectiveBaseUrl}/events/${event._id}/cancel/${regId}` : '',
      registeredAt: registration.registeredAt
        ? new Date(registration.registeredAt).toLocaleDateString('fr-FR')
        : '',
      status: registration.rsvpStatus || registration.status || '',
    };
  }

  return eventData;
}

/**
 * Get preview of template with sample/actual data
 * Convenience function that combines contact + event data
 * @param {Object} template - Template with subject and body
 * @param {Object} contact - Contact/candidate data
 * @param {Object} event - Optional event data
 * @param {Object} registration - Optional registration data
 * @returns {Object} { subject, body } with variables replaced
 */
export function getTemplatePreview(template, contact, event = null, registration = null) {
  if (!template) return { subject: '', body: '' };

  const contactData = prepareContactData(contact);
  const eventData = event ? prepareEventData(event, registration) : {};

  return {
    subject: replaceTemplateVariables(template.subject || '', contactData, eventData, { convertLineBreaks: false }),
    body: replaceTemplateVariables(template.body || '', contactData, eventData),
  };
}

/**
 * Get a curated list of commonly used template variables
 * Useful for displaying available variables in UI
 * @returns {Array} List of common variables with labels and categories
 */
export function getCommonTemplateVariables() {
  return [
    // Informations personnelles
    { id: '{{firstName}}', label: 'Prénom', category: 'Identité' },
    { id: '{{lastName}}', label: 'Nom', category: 'Identité' },
    { id: '{{name}}', label: 'Nom complet', category: 'Identité' },
    { id: '{{preferredName}}', label: 'Prénom préféré', category: 'Identité' },
    { id: '{{email}}', label: 'Email', category: 'Contact' },
    { id: '{{phone}}', label: 'Téléphone', category: 'Contact' },
    { id: '{{gender}}', label: 'Genre', category: 'Identité' },
    { id: '{{age}}', label: 'Âge', category: 'Identité' },
    { id: '{{dateOfBirth}}', label: 'Date de naissance', category: 'Identité' },
    { id: '{{birthPlace}}', label: 'Lieu de naissance', category: 'Identité' },
    { id: '{{nationality}}', label: 'Nationalité', category: 'Identité' },

    // Adresse
    { id: '{{address}}', label: 'Adresse', category: 'Adresse' },
    { id: '{{city}}', label: 'Ville', category: 'Adresse' },
    { id: '{{country}}', label: 'Pays', category: 'Adresse' },
    { id: '{{postalCode}}', label: 'Code postal', category: 'Adresse' },

    // Programme et admission
    { id: '{{program}}', label: 'Programme souhaité', category: 'Admission' },
    { id: '{{intake}}', label: 'Rentrée souhaitée', category: 'Admission' },
    { id: '{{stage}}', label: 'Étape du parcours', category: 'Admission' },
    { id: '{{decision}}', label: 'Décision', category: 'Admission' },
    { id: '{{matricule}}', label: 'Matricule', category: 'Admission' },

    // Baccalauréat
    { id: '{{bac.bacType}}', label: 'Type de diplôme', category: 'Études' },
    { id: '{{bac.series}}', label: 'Série du bac', category: 'Études' },
    { id: '{{bac.specialty}}', label: 'Spécialité', category: 'Études' },
    { id: '{{bac.year}}', label: 'Année du bac', category: 'Études' },
    { id: '{{bac.highSchool.name}}', label: 'Lycée', category: 'Études' },
    { id: '{{bac.highSchool.city}}', label: 'Ville du lycée', category: 'Études' },

    // Études supérieures
    { id: '{{higherEducation.program}}', label: 'Programme supérieur', category: 'Études' },
    { id: '{{higherEducation.diploma}}', label: 'Diplôme obtenu', category: 'Études' },
    { id: '{{higherEducation.university.name}}', label: 'Université', category: 'Études' },

    // Tuteur légal
    { id: '{{legalGuardian.name}}', label: 'Nom tuteur légal', category: 'Tuteurs' },
    { id: '{{legalGuardian.firstName}}', label: 'Prénom tuteur légal', category: 'Tuteurs' },
    { id: '{{legalGuardian.lastName}}', label: 'Nom de famille tuteur légal', category: 'Tuteurs' },
    { id: '{{legalGuardian.email}}', label: 'Email tuteur légal', category: 'Tuteurs' },
    { id: '{{legalGuardian.phone}}', label: 'Téléphone tuteur légal', category: 'Tuteurs' },
    { id: '{{legalGuardian.relation}}', label: 'Lien de parenté', category: 'Tuteurs' },
    { id: '{{legalGuardian.occupation}}', label: 'Profession tuteur légal', category: 'Tuteurs' },

    // Référent financier
    { id: '{{financialGuardian.name}}', label: 'Nom référent financier', category: 'Tuteurs' },
    { id: '{{financialGuardian.email}}', label: 'Email référent financier', category: 'Tuteurs' },
    { id: '{{financialGuardian.phone}}', label: 'Téléphone référent financier', category: 'Tuteurs' },

    // Événements
    { id: '{{event.name}}', label: 'Nom de l\'événement', category: 'Événement' },
    { id: '{{event.description}}', label: 'Description de l\'événement', category: 'Événement' },
    { id: '{{event.type}}', label: 'Type d\'événement', category: 'Événement' },
    { id: '{{event.date}}', label: 'Date de l\'événement', category: 'Événement' },
    { id: '{{event.startTime}}', label: 'Heure de début', category: 'Événement' },
    { id: '{{event.endTime}}', label: 'Heure de fin', category: 'Événement' },
    { id: '{{event.location}}', label: 'Lieu', category: 'Événement' },
    { id: '{{event.roomName}}', label: 'Nom de la salle', category: 'Événement' },
    { id: '{{event.roomBuilding}}', label: 'Bâtiment', category: 'Événement' },
    { id: '{{event.capacity}}', label: 'Capacité', category: 'Événement' },
    { id: '{{event.organizer}}', label: 'Organisateur', category: 'Événement' },

    // Inscription événement
    { id: '{{registration.confirmUrl}}', label: 'URL de confirmation', category: 'Inscription' },
    { id: '{{registration.cancelUrl}}', label: 'URL d\'annulation', category: 'Inscription' },
    { id: '{{registration.registeredAt}}', label: 'Date d\'inscription', category: 'Inscription' },
    { id: '{{registration.status}}', label: 'Statut inscription', category: 'Inscription' },

    // Autres
    { id: '{{allergies}}', label: 'Allergies', category: 'Santé' },
    { id: '{{englishLevel}}', label: 'Niveau d\'anglais', category: 'Compétences' },
    { id: '{{source}}', label: 'Source de candidature', category: 'Métadonnées' },
  ];
}

/**
 * Extract variables used in a template
 * @param {String} template - Template string
 * @returns {Array} List of variable names found
 */
export function extractTemplateVariables(template) {
  if (!template) return [];

  const variablePattern = /\{\{([a-zA-Z0-9_.]+)\}\}/g;
  const variables = [];
  let match;

  while ((match = variablePattern.exec(template)) !== null) {
    if (!variables.includes(match[1])) {
      variables.push(match[1]);
    }
  }

  return variables;
}

export default {
  replaceTemplateVariables,
  prepareContactData,
  prepareEventData,
  getTemplatePreview,
  getCommonTemplateVariables,
  extractTemplateVariables,
};
