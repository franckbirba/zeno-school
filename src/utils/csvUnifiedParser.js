/**
 * Unified CSV Parser for Fillout Inscription imports
 *
 * Handles:
 * - RFC 4180 CSV parsing (quoted fields, embedded commas/newlines)
 * - Auto-detection of separator (comma vs semicolon)
 * - Fillout inscription column mapping to Student/Candidate model fields
 * - Guardian combined name splitting (West African convention)
 * - Data normalization (gender, dates, booleans)
 */

// ═══════════════════════════════════════════════════════════
// FILLOUT INSCRIPTION COLUMN MAPPING
// ═══════════════════════════════════════════════════════════

/**
 * Maps CSV column headers (from Fillout inscription forms) to internal model field paths.
 * Uses case-insensitive matching. Keys are normalized (trimmed, lowercased) at match time.
 */
export const FILLOUT_INSCRIPTION_MAP = {
  // ── Fillout Metadata ──
  'Submission ID': 'fillout.submissionId',
  'Last updated': 'fillout.lastUpdated',
  'Submission started': 'fillout.submissionStarted',
  'Status': 'fillout.status',
  'Current step': 'fillout.currentStep',
  'Created records': 'fillout.airtableRecordId',
  'Url': 'fillout.url',
  'Network ID': 'fillout.networkId',
  'Errors': 'fillout.errors',

  // ── Consent (not stored, just skipped) ──
  'Cochez les cases': '_consent',

  // ── Personal Identity ──
  'Nom': 'lastName',
  'Prénoms': 'firstName',
  'Sous quel prénom préférez vous être appelé(e) à l\'école ?': 'preferredName',
  'Sous quel prénom préférez-vous être appelé(e) à l\'école ?': 'preferredName',
  'Date de naissance': 'birthDate',
  'Lieu de naissance': 'birthPlace',
  'Nationalité': 'nationality',
  'Genre': 'gender',
  'Âge de l\'étudiant(e) à l\'inscription à Epitech campus Côte d\'Ivoire': '_ageAtEnrollment',
  'Âge de l\'étudiant(e) à l\'inscription': '_ageAtEnrollment',

  // ── Address ──
  'Adresse de résidence': 'address',
  'Ville de résidence': 'city',
  'Pays de résidence': 'country',

  // ── Contact ──
  'Adresse mail personnelle': 'email',
  'Numéro de téléphone de l\'étudiant(e)': 'phone',
  'Numéro de téléphone': 'phone',

  // ── Baccalauréat ──
  'Quel diplôme du Bac avez vous ? :': 'bac.type',
  'Quel diplôme du Bac avez-vous ? :': 'bac.type',
  'Quel diplôme du Bac avez vous ?': 'bac.type',
  'Précisez en la série': 'bac.series',
  'Précisez-en la série': 'bac.series',
  'Précisez le type et la spécialité liée': 'bac.specialty',
  'Numéro de table ou d\'inscription': 'bac.number',
  'Année d\'obtention du Bac ou du diplôme équivalent': 'bac.year',
  'Année d\'obtention du Bac': 'bac.year',
  'Précisez la nationalité du Bac, ou son équivalent, obtenu': 'bac.nationality',
  'Précisez la nationalité du Bac': 'bac.nationality',
  'Nom du lycée où vous avez eu votre Bac ou équivalent': 'bac.highSchool.name',
  'Nom du lycée': 'bac.highSchool.name',
  'Ville du lycée': 'bac.highSchool.city',
  'Pays du lycée': 'bac.highSchool.country',

  // ── Higher Education ──
  'Avez-vous suivi des études supérieures après l\'obtention de votre baccalauréat ou équivalent ?': 'higherEducation.hasStudies',
  'Avez-vous suivi des études supérieures': 'higherEducation.hasStudies',
  'Dénomination de la formation': 'higherEducation.program',
  'Diplôme obtenu': 'higherEducation.diploma',
  'Nom de l\'université': 'higherEducation.university.name',
  'Ville de l\'université': 'higherEducation.university.city',
  'Pays de l\'université': 'higherEducation.university.country',

  // ── Health & Preferences ──
  'Souffrez-vous d\'une allergie particulière ?': 'allergies',
  'Souffrez-vous d\'une allergie particulière': 'allergies',
  'Quelle est votre préférence pour la pratique d\'activités sportives ?': 'sportsPreference',
  'Quelle est votre préférence pour la pratique d\'activités sportives': 'sportsPreference',

  // ── Financial Guardian (combined name format) ──
  'Nom et prénom du référent financier': 'financialGuardian._combinedName',
  'Nom et prénoms du référent financier': 'financialGuardian._combinedName',
  // (separate name format from older Fillout forms)
  'Nom du référent financier': 'financialGuardian.lastName',
  'Prénom du référent financier': 'financialGuardian.firstName',
  'Nature de la relation avec l\'étudiant(e) inscrit(e)': 'financialGuardian.relation',
  'Emploi/Fonction du référent financier': 'financialGuardian.job',
  'Numéro de téléphone du référent financier': 'financialGuardian.phone',
  'Adresse mail du référent financier': 'financialGuardian.email',

  // ── Legal/Pedagogical Guardian (combined name format) ──
  'Nom et prénom du référent pédagogique': 'legalGuardian._combinedName',
  'Nom et prénoms du référent pédagogique': 'legalGuardian._combinedName',
  // (separate name format from older Fillout forms)
  'Nom du référent pédagogique': 'legalGuardian.lastName',
  'Prénom du référent pédagogique': 'legalGuardian.firstName',
  'Nature de la relation avec l\'étudiant(e) inscrit(e) (1)': 'legalGuardian.relation',
  'Emploi/Fonction du référent pédagogique': 'legalGuardian.job',
  'Numéro de téléphone du référent pédagogique': 'legalGuardian.phone',
  'Adresse mail fonctionnelle du référent pédagogique': 'legalGuardian.email',
};


// ═══════════════════════════════════════════════════════════
// CSV PARSING (RFC 4180)
// ═══════════════════════════════════════════════════════════

/**
 * Detect separator by counting unquoted occurrences in the first line.
 */
function detectSeparator(headerLine) {
  let inQuotes = false;
  let commas = 0;
  let semicolons = 0;

  for (const ch of headerLine) {
    if (ch === '"') inQuotes = !inQuotes;
    if (!inQuotes && ch === ',') commas++;
    if (!inQuotes && ch === ';') semicolons++;
  }

  return semicolons > commas ? ';' : ',';
}

/**
 * Parse CSV text following RFC 4180 rules.
 * Handles quoted fields with embedded separators, newlines, and escaped quotes ("").
 *
 * @param {string} text - Raw CSV text
 * @returns {{ headers: string[], rows: Object[], separator: string }}
 */
export function parseCSVRobust(text) {
  // Remove BOM
  const clean = text.replace(/^\uFEFF/, '');

  // Detect separator from first line
  const firstLineEnd = clean.indexOf('\n');
  const firstLine = firstLineEnd > -1 ? clean.substring(0, firstLineEnd) : clean;
  const separator = detectSeparator(firstLine);

  // State-machine parser
  const records = [];
  let currentField = '';
  let currentRecord = [];
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const char = clean[i];

    if (inQuotes) {
      if (char === '"') {
        if (i + 1 < clean.length && clean[i + 1] === '"') {
          // Escaped quote ""
          currentField += '"';
          i++;
        } else {
          // End quoted field
          inQuotes = false;
        }
      } else {
        currentField += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === separator) {
        currentRecord.push(currentField.trim());
        currentField = '';
      } else if (char === '\n' || char === '\r') {
        currentRecord.push(currentField.trim());
        if (currentRecord.some(f => f !== '')) {
          records.push(currentRecord);
        }
        currentRecord = [];
        currentField = '';
        // Skip \r\n pair
        if (char === '\r' && i + 1 < clean.length && clean[i + 1] === '\n') {
          i++;
        }
      } else {
        currentField += char;
      }
    }
  }

  // Handle last field/record
  if (currentField || currentRecord.length > 0) {
    currentRecord.push(currentField.trim());
    if (currentRecord.some(f => f !== '')) {
      records.push(currentRecord);
    }
  }

  // Filter comment lines
  const dataRecords = records.filter(r => !r[0]?.startsWith('#'));

  if (dataRecords.length < 2) {
    throw new Error('Le fichier CSV doit contenir au moins un en-tête et une ligne de données');
  }

  const headers = dataRecords[0];
  const rows = dataRecords.slice(1).map(values => {
    const row = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx] || '';
    });
    return row;
  });

  return { headers, rows, separator };
}


// ═══════════════════════════════════════════════════════════
// GUARDIAN NAME SPLITTING
// ═══════════════════════════════════════════════════════════

/**
 * Split a combined guardian name into firstName and lastName.
 * West African convention: first word(s) = lastName (family name), remaining = firstName.
 *
 * Examples:
 *   "Soumahoro Abdoulaye" → { lastName: "Soumahoro", firstName: "Abdoulaye" }
 *   "Bah aïssatou" → { lastName: "Bah", firstName: "aïssatou" }
 *   "Kouakou née Séri Valérie Cynthia" → { lastName: "Kouakou née Séri", firstName: "Valérie Cynthia" }
 *   "Doe" → { lastName: "Doe", firstName: "" }
 *
 * @param {string} combinedName
 * @returns {{ firstName: string, lastName: string }}
 */
export function splitGuardianName(combinedName) {
  if (!combinedName || !combinedName.trim()) {
    return { firstName: '', lastName: '' };
  }

  const trimmed = combinedName.trim();
  const parts = trimmed.split(/\s+/);

  if (parts.length === 1) {
    return { lastName: parts[0], firstName: '' };
  }

  // Handle "née" particle (married names): "Kouakou née Séri Valérie Cynthia"
  const neeIndex = parts.findIndex(p => p.toLowerCase() === 'née' || p.toLowerCase() === 'nee');
  if (neeIndex > 0 && neeIndex + 1 < parts.length) {
    // Everything up to and including the née + next word is the lastName
    const lastNameParts = parts.slice(0, neeIndex + 2);
    const firstNameParts = parts.slice(neeIndex + 2);
    return {
      lastName: lastNameParts.join(' '),
      firstName: firstNameParts.join(' '),
    };
  }

  // Default: first word = lastName, rest = firstName
  return {
    lastName: parts[0],
    firstName: parts.slice(1).join(' '),
  };
}


// ═══════════════════════════════════════════════════════════
// COLUMN MAPPING HELPERS
// ═══════════════════════════════════════════════════════════

/**
 * Build a reverse map from CSV column headers to internal field paths.
 * Uses case-insensitive, trim-based matching against the FILLOUT_INSCRIPTION_MAP.
 */
function buildColumnToFieldMap(headers) {
  const result = {};

  // Build lowercase lookup from the mapping
  const lowerMap = {};
  for (const [csvCol, fieldPath] of Object.entries(FILLOUT_INSCRIPTION_MAP)) {
    lowerMap[csvCol.toLowerCase().trim()] = fieldPath;
  }

  for (const header of headers) {
    const headerLower = header.toLowerCase().trim();
    if (lowerMap[headerLower]) {
      result[header] = lowerMap[headerLower];
    }
  }

  return result;
}

/**
 * Set a nested value on an object using dot-notation path.
 * e.g. setNestedValue(obj, 'bac.highSchool.name', 'Lycée X')
 */
function setNestedValue(obj, path, value) {
  const keys = path.split('.');
  let current = obj;
  for (let i = 0; i < keys.length - 1; i++) {
    if (!current[keys[i]] || typeof current[keys[i]] !== 'object') {
      current[keys[i]] = {};
    }
    current = current[keys[i]];
  }
  current[keys[keys.length - 1]] = value;
}

/**
 * Get a nested value from an object using dot-notation path.
 */
export function getNestedValue(obj, path) {
  return path.split('.').reduce((curr, key) => curr?.[key], obj);
}


// ═══════════════════════════════════════════════════════════
// MAIN PARSER
// ═══════════════════════════════════════════════════════════

/**
 * Parse a Fillout inscription CSV and return structured person objects
 * ready for the Student/Candidate API.
 *
 * @param {string} text - Raw CSV content
 * @returns {{
 *   persons: Object[],
 *   errors: string[],
 *   rejected: Array<{ line: number, data: Object, errors: string[] }>,
 *   warnings: string[],
 *   headers: string[],
 *   unmappedColumns: string[]
 * }}
 */
export function parseFilloutInscriptionCSV(text) {
  const { headers, rows } = parseCSVRobust(text);
  const columnToField = buildColumnToFieldMap(headers);
  const errors = [];
  const rejected = [];
  const warnings = [];
  const persons = [];

  // Report unmapped columns
  const unmappedColumns = headers.filter(h => !columnToField[h]);
  if (unmappedColumns.length > 0) {
    warnings.push(`Colonnes non mappées (ignorées) : ${unmappedColumns.join(', ')}`);
  }

  for (let idx = 0; idx < rows.length; idx++) {
    const row = rows[idx];
    const lineNum = idx + 2; // +1 for header, +1 for 1-based
    const rowErrors = [];

    // Map CSV columns to internal structure
    const person = {};
    for (const [csvCol, value] of Object.entries(row)) {
      const fieldPath = columnToField[csvCol];
      if (fieldPath && value && value.trim() !== '') {
        // Skip internal-only fields
        if (fieldPath.startsWith('_')) {
          continue;
        }
        setNestedValue(person, fieldPath, value.trim());
      }
    }

    // ── Post-Processing ──

    // 1. Handle combined guardian names → split into firstName/lastName
    if (person.financialGuardian?._combinedName) {
      const split = splitGuardianName(person.financialGuardian._combinedName);
      person.financialGuardian.firstName = split.firstName;
      person.financialGuardian.lastName = split.lastName;
      person.financialGuardian.name = person.financialGuardian._combinedName;
      delete person.financialGuardian._combinedName;
    }
    if (person.legalGuardian?._combinedName) {
      const split = splitGuardianName(person.legalGuardian._combinedName);
      person.legalGuardian.firstName = split.firstName;
      person.legalGuardian.lastName = split.lastName;
      person.legalGuardian.name = person.legalGuardian._combinedName;
      delete person.legalGuardian._combinedName;
    }

    // Build full name for guardians with separate first/last (old format)
    if (person.financialGuardian?.firstName && person.financialGuardian?.lastName && !person.financialGuardian.name) {
      person.financialGuardian.name = `${person.financialGuardian.lastName} ${person.financialGuardian.firstName}`;
    }
    if (person.legalGuardian?.firstName && person.legalGuardian?.lastName && !person.legalGuardian.name) {
      person.legalGuardian.name = `${person.legalGuardian.lastName} ${person.legalGuardian.firstName}`;
    }

    // 2. Convert higherEducation.hasStudies to boolean
    if (person.higherEducation?.hasStudies !== undefined) {
      const val = String(person.higherEducation.hasStudies).toLowerCase().trim();
      person.higherEducation.hasStudies = val === 'oui' || val === 'yes' || val === 'true';
    }

    // 3. Normalize gender
    if (person.gender) {
      const g = person.gender.toLowerCase().trim();
      if (g === 'masculin' || g === 'm' || g === 'm.') {
        person.gender = 'M';
      } else if (g === 'féminin' || g === 'feminin' || g === 'f' || g === 'f.' || g.includes('mme') || g.includes('mlle')) {
        person.gender = 'F';
      }
    }

    // 4. Normalize birthDate (DD/MM/YYYY → YYYY-MM-DD, or keep YYYY-MM-DD as-is)
    if (person.birthDate) {
      const ddmmyyyy = person.birthDate.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
      if (ddmmyyyy) {
        person.birthDate = `${ddmmyyyy[3]}-${ddmmyyyy[2]}-${ddmmyyyy[1]}`;
      }
      // YYYY-MM-DD is already correct
    }

    // 5. Normalize email to lowercase
    if (person.email) {
      person.email = person.email.toLowerCase().trim();
    }

    // 6. Trim all string values
    if (person.firstName) person.firstName = person.firstName.trim();
    if (person.lastName) person.lastName = person.lastName.trim();

    // ── Validation ──
    if (!person.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(person.email)) {
      rowErrors.push('Email invalide ou manquant');
    }
    if (!person.firstName && !person.lastName) {
      rowErrors.push('Nom et prénom manquants');
    }

    if (rowErrors.length > 0) {
      rejected.push({ line: lineNum, data: row, errors: rowErrors });
      errors.push(`Ligne ${lineNum}: ${rowErrors.join(', ')}`);
      continue;
    }

    persons.push(person);
  }

  return { persons, errors, rejected, warnings, headers, unmappedColumns };
}


// ═══════════════════════════════════════════════════════════
// MERGE HELPER
// ═══════════════════════════════════════════════════════════

/**
 * Non-destructive merge: new data fills empty fields only.
 * Existing non-empty values are preserved.
 *
 * @param {Object} existing - Current record from database
 * @param {Object} newData - Parsed CSV data
 * @returns {Object} - Fields to update (only changed fields)
 */
export function mergePersonData(existing, newData) {
  const updates = {};

  function mergeLevel(existingObj, newObj, prefix = '') {
    for (const [key, newValue] of Object.entries(newObj)) {
      if (key.startsWith('_')) continue;
      if (newValue === null || newValue === undefined || newValue === '') continue;

      const fullKey = prefix ? `${prefix}.${key}` : key;
      const existingValue = existingObj?.[key];

      if (typeof newValue === 'object' && !Array.isArray(newValue) && newValue !== null) {
        // Recurse into nested objects
        if (!existingObj?.[key] || typeof existingObj[key] !== 'object') {
          // Entire sub-object is new
          updates[fullKey] = newValue;
        } else {
          mergeLevel(existingObj[key], newValue, fullKey);
        }
      } else {
        // Only fill if existing value is empty/null/undefined/N/A
        if (existingValue === null || existingValue === undefined ||
            existingValue === '' || existingValue === 'N/A') {
          updates[fullKey] = newValue;
        }
      }
    }
  }

  mergeLevel(existing, newData);
  return updates;
}


// ═══════════════════════════════════════════════════════════
// EXPORT COLUMN DEFINITIONS
// ═══════════════════════════════════════════════════════════

/**
 * Unified column definitions for exporting students with all enriched fields.
 * Used by exportUtils to generate comprehensive CSV/Excel exports.
 */
export const EXPORT_COLUMNS = [
  // Identity
  { key: 'matricule', header: 'Login' },
  { key: 'lastName', header: 'Nom' },
  { key: 'firstName', header: 'Prénoms' },
  { key: 'preferredName', header: "Prénom d'usage" },
  { key: 'email', header: 'Email' },
  { key: 'phone', header: 'Téléphone' },
  { key: 'gender', header: 'Genre' },
  // Personal
  { key: 'birthDate', header: 'Date de naissance' },
  { key: 'birthPlace', header: 'Lieu de naissance' },
  { key: 'nationality', header: 'Nationalité' },
  { key: 'address', header: 'Adresse' },
  { key: 'city', header: 'Ville' },
  { key: 'country', header: 'Pays' },
  // Academic
  { key: 'promoName', header: 'Promotion' },
  { key: 'section', header: 'Section' },
  { key: 'status', header: 'Statut' },
  // Bac
  { key: 'bac.type', header: 'Type de Bac' },
  { key: 'bac.series', header: 'Série Bac' },
  { key: 'bac.specialty', header: 'Spécialité Bac' },
  { key: 'bac.number', header: 'Numéro de table' },
  { key: 'bac.year', header: 'Année du Bac' },
  { key: 'bac.nationality', header: 'Nationalité du Bac' },
  { key: 'bac.highSchool.name', header: 'Lycée' },
  { key: 'bac.highSchool.city', header: 'Ville du lycée' },
  { key: 'bac.highSchool.country', header: 'Pays du lycée' },
  // Higher Education
  { key: 'higherEducation.hasStudies', header: 'Études supérieures' },
  { key: 'higherEducation.program', header: 'Formation' },
  { key: 'higherEducation.diploma', header: 'Diplôme' },
  { key: 'higherEducation.university.name', header: 'Université' },
  { key: 'higherEducation.university.city', header: 'Ville université' },
  { key: 'higherEducation.university.country', header: 'Pays université' },
  // Health & Preferences
  { key: 'allergies', header: 'Allergies' },
  { key: 'sportsPreference', header: 'Préférence sportive' },
  // Financial Guardian
  { key: 'financialGuardian.name', header: 'Réf. financier (nom)' },
  { key: 'financialGuardian.relation', header: 'Réf. financier (relation)' },
  { key: 'financialGuardian.job', header: 'Réf. financier (emploi)' },
  { key: 'financialGuardian.phone', header: 'Réf. financier (tél)' },
  { key: 'financialGuardian.email', header: 'Réf. financier (email)' },
  // Legal Guardian
  { key: 'legalGuardian.name', header: 'Réf. pédagogique (nom)' },
  { key: 'legalGuardian.relation', header: 'Réf. pédagogique (relation)' },
  { key: 'legalGuardian.job', header: 'Réf. pédagogique (emploi)' },
  { key: 'legalGuardian.phone', header: 'Réf. pédagogique (tél)' },
  { key: 'legalGuardian.email', header: 'Réf. pédagogique (email)' },
  // Fillout Metadata
  { key: 'fillout.submissionId', header: 'Fillout ID' },
];
