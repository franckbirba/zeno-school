import apiService from '../../services/apiService';

/**
 * Grades Import Dataset Configuration
 * Tesseract CSV import — sends raw CSV to server for processing
 */
export const gradesImportConfig = {
  // === IDENTITY ===
  id: 'grades-import',
  entityType: 'grade',
  label: 'Notes',
  labelPlural: 'Notes',
  icon: 'ClipboardCheck',

  // === ROUTES ===
  basePath: '/grades',

  // === IMPORT CONFIG ===
  importConfig: {
    fields: [
      { csvKey: 'login', modelKey: 'login', label: 'Login etudiant', required: true, example: 'jean.dupont@epitech' },
      { csvKey: 'grade', modelKey: 'grade', label: 'Note (A/B/C/D/Echec)', required: true, example: 'B' },
      { csvKey: 'instance', modelKey: 'instance', label: 'Instance', example: 'T-WEB-001' },
    ],
    // Extra parameters the user must fill before importing (Tesseract context)
    importParams: [
      { key: 'moduleId', label: 'ID du module', required: true, placeholder: 'Ex: 664a3b...' },
      { key: 'moduleName', label: 'Nom du module', required: false, placeholder: 'Ex: B-CPE-100' },
      { key: 'promotionId', label: 'ID de la promotion', required: true, placeholder: 'Ex: 664b2c...' },
      { key: 'academicYear', label: 'Annee academique', required: false, placeholder: 'Ex: 2024-2025' },
    ],
    // Custom handler — sends raw CSV to server endpoint
    importHandler: async (validRows, { fileText, importParams }) => {
      try {
        const response = await apiService.request('/grades/import', {
          method: 'POST',
          body: JSON.stringify({
            csvContent: fileText,
            moduleId: importParams.moduleId,
            moduleName: importParams.moduleName || '',
            moduleCode: importParams.moduleName || '',
            promotionId: importParams.promotionId,
            academicYear: importParams.academicYear || '',
          }),
        });

        return {
          success: true,
          message: `Import Tesseract termine: ${response.imported?.length || 0} note(s) importee(s)`,
          imported: response.imported?.length || 0,
          rejected: response.errors?.length > 0 ? response.errors.map((e, i) => ({
            line: i + 1,
            data: e.record || {},
            errors: [e.error || 'Erreur inconnue'],
          })) : null,
          skipped: response.skipped?.length > 0 ? response.skipped.map((s, i) => ({
            line: i + 1,
            student: s.login || '',
            reason: s.reason || 'Doublon',
          })) : null,
        };
      } catch (err) {
        return {
          success: false,
          message: `Erreur d'import Tesseract: ${err.message}`,
          imported: 0,
          rejected: [{ line: 0, data: {}, errors: [err.message] }],
        };
      }
    },
  },
};
