/**
 * Template Variable Replacement Utility
 *
 * Replaces {{variable}} placeholders in templates with actual candidate data.
 * Supports nested objects (e.g., {{bac.year}}, {{legalGuardian.name}})
 * Supports all fields from the Candidate model.
 */

/**
 * Get value from nested object using dot notation
 * @param {Object} obj - The object to search in
 * @param {String} path - Dot notation path (e.g., 'bac.year')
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
 * Also converts line breaks to HTML <br> tags for email formatting
 * @param {String} template - The template string with {{variable}} placeholders
 * @param {Object} data - The data object (candidate, contact, event, etc.)
 * @param {Object} extraData - Additional data sources (e.g., event, registration)
 * @returns {String} The template with all variables replaced and formatted for HTML
 */
export function replaceTemplateVariables(template, data, extraData = {}) {
  if (!template || typeof template !== 'string') {
    return template;
  }

  if (!data && !extraData) {
    return template;
  }

  // Merge all data sources
  const allData = { ...data, ...extraData };

  // Find all {{variable}} patterns
  const variablePattern = /\{\{([a-zA-Z0-9_.]+)\}\}/g;

  let result = template.replace(variablePattern, (match, variablePath) => {
    // Get the value using dot notation
    const value = getNestedValue(allData, variablePath);
    return value;
  });

  // Convert line breaks to HTML <br> tags for email formatting
  result = result.replace(/\n/g, '<br>');

  return result;
}

/**
 * Prepare event data for template replacement
 * Formats dates and creates registration URLs
 * @param {Object} event - The event object
 * @param {Object} registration - Optional registration object
 * @param {String} baseUrl - Base URL for generating links
 * @returns {Object} Formatted event data for templates
 */
export function prepareEventTemplateData(event, registration = null, baseUrl = '') {
  const eventData = {
    event: {
      name: event.name || '',
      description: event.description || '',
      type: event.type || '',
      date: event.startDate ? new Date(event.startDate).toLocaleDateString('fr-FR', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      }) : '',
      startTime: event.startTime || '',
      endTime: event.endTime || '',
      location: event.location || event.venue || '',
      roomName: event.roomName || '',
      roomBuilding: event.roomBuilding || '',
      capacity: event.capacity || '',
      organizer: event.organizer || '',
    },
  };

  if (registration) {
    const regId = registration._id || registration.id;
    eventData.registration = {
      confirmUrl: baseUrl ? `${baseUrl}/events/${event._id}/confirm/${regId}` : '',
      cancelUrl: baseUrl ? `${baseUrl}/events/${event._id}/cancel/${regId}` : '',
      registeredAt: registration.registeredAt
        ? new Date(registration.registeredAt).toLocaleDateString('fr-FR')
        : '',
      status: registration.rsvpStatus || '',
    };
  }

  return eventData;
}

/**
 * Get all available template variables from a candidate object
 * This helps generate documentation or UI for available variables
 * @param {Object} candidate - Sample candidate object
 * @returns {Array} List of variable paths with sample values
 */
export function getAvailableVariables(candidate) {
  const variables = [];

  function traverse(obj, prefix = '') {
    if (!obj || typeof obj !== 'object') return;

    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        const value = obj[key];
        const path = prefix ? `${prefix}.${key}` : key;

        // Skip internal fields, arrays, and deep nested objects
        if (key.startsWith('_') || key === '__v' || Array.isArray(value)) {
          continue;
        }

        if (value && typeof value === 'object' && !(value instanceof Date)) {
          // Recurse into nested objects (limit depth to 2 levels)
          if (prefix.split('.').length < 2) {
            traverse(value, path);
          }
        } else {
          // Add this variable
          let displayValue = value;
          if (value instanceof Date) {
            displayValue = value.toLocaleDateString('fr-FR');
          } else if (value === null || value === undefined) {
            displayValue = '';
          }

          variables.push({
            path,
            value: String(displayValue),
            example: `{{${path}}}`,
          });
        }
      }
    }
  }

  traverse(candidate);
  return variables;
}

/**
 * Get a curated list of commonly used template variables
 * @returns {Array} List of common variables with labels and examples
 */
export function getCommonTemplateVariables() {
  return [
    // Informations personnelles
    { id: '{{firstName}}', label: 'Prénom', category: 'Identité' },
    { id: '{{lastName}}', label: 'Nom', category: 'Identité' },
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

    // Santé et préférences
    { id: '{{allergies}}', label: 'Allergies', category: 'Santé' },
    { id: '{{sportsPreference}}', label: 'Préférence sportive', category: 'Préférences' },

    // Niveau d'anglais
    { id: '{{englishLevel}}', label: 'Niveau d\'anglais', category: 'Compétences' },

    // Métadonnées
    { id: '{{source}}', label: 'Source de candidature', category: 'Métadonnées' },
    { id: '{{year}}', label: 'Année de candidature', category: 'Métadonnées' },
    { id: '{{priority}}', label: 'Priorité', category: 'Métadonnées' },

    // ===== ÉVÉNEMENTS =====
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

    // ===== CONTRATS / SIGNATURES =====
    { id: '{{contractName}}', label: 'Nom du contrat', category: 'Contrat' },
    { id: '{{templateName}}', label: 'Nom du template', category: 'Contrat' },
    { id: '{{signingUrl}}', label: 'URL de signature', category: 'Contrat' },
    { id: '{{signingLink}}', label: 'Lien de signature', category: 'Contrat' },
    { id: '{{signerName}}', label: 'Nom du signataire', category: 'Contrat' },
    { id: '{{signerEmail}}', label: 'Email du signataire', category: 'Contrat' },
    { id: '{{signerRole}}', label: 'Rôle du signataire', category: 'Contrat' },
    { id: '{{expiresAt}}', label: 'Date d\'expiration', category: 'Contrat' },
    { id: '{{customMessage}}', label: 'Message personnalisé', category: 'Contrat' },
  ];
}

export default {
  replaceTemplateVariables,
  getAvailableVariables,
  getCommonTemplateVariables,
  prepareEventTemplateData,
};
