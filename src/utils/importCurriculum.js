/**
 * Utilitaire d'import de cursus depuis JSON
 * Permet d'importer un cursus complet avec ses modules et phases
 */

const VALID_PHASE_TYPES = [
  'course', 'tp', 'defense', 'exam', 'meeting', 'period', 'online',
  'kickoff', 'bootcamp', 'masterclass', 'intervention', 'other'
];

const VALID_RECURRENCES = ['once', 'daily', 'weekly', 'biweekly', 'monthly'];

const VALID_WORK_MODES = ['individual', 'pair', 'small_group', 'large_group'];

const VALID_CATEGORIES = [
  'programming', 'security', 'data', 'cloud', 'devops', 'ai', 'web', 'mobile', 'project', 'soft_skills'
];

const VALID_GRADING_TYPES = ['tp', 'project', 'exam', 'defense', 'participation'];

const VALID_CRITERION_CATEGORIES = [
  'basic', 'intermediate', 'advanced', 'bonus', 'defense',
  'code_quality', 'robustness', 'functional'
];

const VALID_GRADING_SYSTEMS = [
  'epitech_tesseract', 'simple_percentage', 'weighted_criteria', 'pass_fail'
];

/**
 * Valide et nettoie le JSON importé
 * @param {Object} data - Données JSON importées
 * @returns {Object} - Données validées et nettoyées
 * @throws {Error} - Si les données sont invalides
 */
export const validateCurriculumData = (data) => {
  const errors = [];

  try {
    console.log('Validation: checking cursus field...');
    // Validation du cursus
    if (!data.cursus) {
      errors.push('Le champ "cursus" est requis');
    } else {
      if (!data.cursus.id) errors.push('cursus.id est requis');
      if (!data.cursus.code) errors.push('cursus.code est requis');
      if (!data.cursus.name) errors.push('cursus.name est requis');
    }
    console.log('Validation: cursus OK');

    console.log('Validation: checking modules field...');
    // Validation des modules
    if (!data.modules || !Array.isArray(data.modules)) {
      errors.push('Le champ "modules" doit être un tableau');
    } else if (data.modules.length === 0) {
      errors.push('Au moins un module est requis');
    } else {
      console.log(`Validation: found ${data.modules.length} modules`);
    data.modules.forEach((module, idx) => {
      const prefix = `modules[${idx}]`;

      // Champs requis
      if (!module.id) errors.push(`${prefix}.id est requis`);
      if (!module.code) errors.push(`${prefix}.code est requis`);
      if (!module.name) errors.push(`${prefix}.name est requis`);
      if (!module.cursusId) errors.push(`${prefix}.cursusId est requis`);

      // Validation de la catégorie
      if (module.category && !VALID_CATEGORIES.includes(module.category)) {
        errors.push(`${prefix}.category doit être une des valeurs: ${VALID_CATEGORIES.join(', ')}`);
      }

      // Validation du barème
      if (module.gradingScale && Array.isArray(module.gradingScale)) {
        const totalWeight = module.gradingScale.reduce((sum, item) => sum + (item.weight || 0), 0);
        if (Math.abs(totalWeight - 100) > 0.1) {
          errors.push(`${prefix}.gradingScale: La somme des poids doit être 100 (actuellement ${totalWeight})`);
        }

        module.gradingScale.forEach((item, gradeIdx) => {
          if (!VALID_GRADING_TYPES.includes(item.type)) {
            errors.push(`${prefix}.gradingScale[${gradeIdx}].type doit être une des valeurs: ${VALID_GRADING_TYPES.join(', ')}`);
          }
        });
      }

      // Validation des phases
      if (!module.phases || !Array.isArray(module.phases) || module.phases.length === 0) {
        errors.push(`${prefix}.phases est requis et doit contenir au moins une phase`);
      } else {
        module.phases.forEach((phase, phaseIdx) => {
          const phasePrefix = `${prefix}.phases[${phaseIdx}]`;

          if (!phase.name) errors.push(`${phasePrefix}.name est requis`);
          if (!phase.type) errors.push(`${phasePrefix}.type est requis`);
          // startDate est maintenant OPTIONNEL - si absent, sera calculé automatiquement
          if (phase.hours === undefined || phase.hours === null) {
            errors.push(`${phasePrefix}.hours est requis`);
          }

          // Validation du type de phase
          if (phase.type && !VALID_PHASE_TYPES.includes(phase.type)) {
            errors.push(`${phasePrefix}.type doit être une des valeurs: ${VALID_PHASE_TYPES.join(', ')}`);
          }

          // Validation de la récurrence
          if (phase.recurrence && !VALID_RECURRENCES.includes(phase.recurrence)) {
            errors.push(`${phasePrefix}.recurrence doit être une des valeurs: ${VALID_RECURRENCES.join(', ')}`);
          }

          // Validation du mode de travail
          if (phase.workMode && !VALID_WORK_MODES.includes(phase.workMode)) {
            errors.push(`${phasePrefix}.workMode doit être une des valeurs: ${VALID_WORK_MODES.join(', ')}`);
          }

          // Validation du pattern de récurrence
          if (phase.recurrence !== 'once' && !phase.recurrencePattern) {
            errors.push(`${phasePrefix}.recurrencePattern est requis pour les récurrences autres que "once"`);
          }

          if (phase.recurrencePattern) {
            if (!phase.recurrencePattern.occurrences) {
              errors.push(`${phasePrefix}.recurrencePattern.occurrences est requis`);
            }
            if (phase.recurrence === 'daily' || phase.recurrence === 'weekly') {
              if (!phase.recurrencePattern.weekdays || !Array.isArray(phase.recurrencePattern.weekdays)) {
                errors.push(`${phasePrefix}.recurrencePattern.weekdays est requis pour les récurrences daily/weekly`);
              }
            }
          }

          // Validation de la date (si fournie)
          if (phase.startDate && !isValidDate(phase.startDate)) {
            errors.push(`${phasePrefix}.startDate doit être au format YYYY-MM-DD (ou omis pour calcul automatique)`);
          }

          // Validation du gradingSchema (si présent)
          if (phase.gradingSchema) {
            validateGradingSchema(phase.gradingSchema, `${phasePrefix}.gradingSchema`, errors);
          }
        });
      }
    });
  }

    console.log('Validation: modules checked');

    if (errors.length > 0) {
      throw new Error(`Validation échouée:\n${errors.map(e => `- ${e}`).join('\n')}`);
    }

    console.log('Validation: cleaning data...');
    const cleaned = cleanData(data);
    console.log('Validation: complete!');
    return cleaned;
  } catch (err) {
    console.error('Validation error:', err);
    if (err.message.startsWith('Validation échouée')) {
      throw err;
    }
    throw new Error(`Erreur de validation: ${err.message}`);
  }
};

/**
 * Vérifie si une chaîne est une date valide au format YYYY-MM-DD
 */
const isValidDate = (dateString) => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;

  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

/**
 * Valide un gradingSchema (barème Epitech avec critères et compétences)
 * @param {Object} gradingSchema - Schema de notation à valider
 * @param {string} prefix - Préfixe pour les messages d'erreur
 * @param {Array} errors - Tableau pour collecter les erreurs
 */
const validateGradingSchema = (gradingSchema, prefix, errors) => {
  if (!gradingSchema) return;

  // Validation du système de notation
  if (gradingSchema.gradingSystem) {
    const { type } = gradingSchema.gradingSystem;
    if (type && !VALID_GRADING_SYSTEMS.includes(type)) {
      errors.push(`${prefix}.gradingSystem.type doit être une des valeurs: ${VALID_GRADING_SYSTEMS.join(', ')}`);
    }
  }

  // Validation des critères
  if (gradingSchema.criteria && Array.isArray(gradingSchema.criteria)) {
    gradingSchema.criteria.forEach((criterion, idx) => {
      const critPrefix = `${prefix}.criteria[${idx}]`;

      if (!criterion.name) {
        errors.push(`${critPrefix}.name est requis`);
      }

      if (criterion.category && !VALID_CRITERION_CATEGORIES.includes(criterion.category)) {
        errors.push(`${critPrefix}.category doit être une des valeurs: ${VALID_CRITERION_CATEGORIES.join(', ')}`);
      }

      if (typeof criterion.requiresValidation !== 'boolean') {
        errors.push(`${critPrefix}.requiresValidation doit être un booléen`);
      }

      if (typeof criterion.requiresValue !== 'boolean') {
        errors.push(`${critPrefix}.requiresValue doit être un booléen`);
      }
    });
  }

  // Validation des compétences
  if (gradingSchema.skills && Array.isArray(gradingSchema.skills)) {
    gradingSchema.skills.forEach((skill, idx) => {
      const skillPrefix = `${prefix}.skills[${idx}]`;

      if (!skill.name) {
        errors.push(`${skillPrefix}.name est requis`);
      }
    });
  }
};

/**
 * Nettoie les données en supprimant les champs de documentation
 */
const cleanData = (data) => {
  try {
    const cleaned = JSON.parse(JSON.stringify(data));

    // Supprimer les champs de documentation (préfixés par _)
    const removeDocFields = (obj) => {
      if (typeof obj !== 'object' || obj === null) return;

      Object.keys(obj).forEach(key => {
        if (key.startsWith('_')) {
          delete obj[key];
        } else if (typeof obj[key] === 'object' && obj[key] !== null) {
          removeDocFields(obj[key]);
        }
      });
    };

    removeDocFields(cleaned);
    return cleaned;
  } catch (err) {
    console.error('Error in cleanData:', err);
    throw new Error(`Erreur lors du nettoyage des données: ${err.message}`);
  }
};

/**
 * Importe un cursus dans le store
 * @param {Object} store - Instance du store Zustand
 * @param {Object} data - Données validées du cursus
 * @returns {Object} - Résumé de l'import
 */
export const importCurriculumToStore = (store, data) => {
  const { cursus, modules } = data;

  // Vérifier les conflits d'ID
  const existingCursus = store.cursus.find(c => c.id === cursus.id);
  if (existingCursus) {
    throw new Error(`Un cursus avec l'ID "${cursus.id}" existe déjà`);
  }

  const conflictingModules = modules.filter(m =>
    store.modules.some(existing => existing.id === m.id)
  );
  if (conflictingModules.length > 0) {
    throw new Error(
      `Les modules suivants existent déjà: ${conflictingModules.map(m => m.code).join(', ')}`
    );
  }

  // Enrichir les modules avec les champs par défaut
  const enrichedModules = modules.map(module => ({
    ...module,
    promotions: [], // Sera rempli lors de l'association à une promotion
    status: 'upcoming',
    enrolledStudents: 0,
    averageGrade: 0,
    pedagogos: [], // À assigner via l'UI
    instructor: '', // Sera généré depuis les pédagogos
  }));

  // Ajouter au store
  store.cursus.push(cursus);
  store.modules.push(...enrichedModules);

  return {
    success: true,
    cursus: cursus,
    modulesCount: enrichedModules.length,
    summary: {
      cursusId: cursus.id,
      cursusName: cursus.name,
      modulesImported: enrichedModules.map(m => ({
        code: m.code,
        name: m.name,
        phasesCount: m.phases.length,
      })),
    },
  };
};

/**
 * Exporte un cursus au format JSON
 * @param {Object} store - Instance du store Zustand
 * @param {string} cursusId - ID du cursus à exporter
 * @returns {Object} - Données du cursus au format JSON
 */
export const exportCurriculumFromStore = (store, cursusId) => {
  const cursus = store.cursus.find(c => c.id === cursusId);
  if (!cursus) {
    throw new Error(`Cursus "${cursusId}" introuvable`);
  }

  const modules = store.modules.filter(m => m.cursusId === cursusId);

  // Nettoyer les données pour l'export
  const cleanModules = modules.map(m => {
    const { promotions, status, enrolledStudents, averageGrade, pedagogos, instructor, ...rest } = m;
    return rest;
  });

  return {
    cursus: {
      id: cursus.id,
      code: cursus.code,
      name: cursus.name,
      description: cursus.description,
      duration: cursus.duration,
      level: cursus.level,
      color: cursus.color,
      createdAt: cursus.createdAt,
    },
    modules: cleanModules,
  };
};
