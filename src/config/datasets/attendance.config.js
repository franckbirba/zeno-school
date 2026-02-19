/**
 * Attendance Dataset Configuration
 *
 * Used for import/export of attendance records.
 * The main attendance page remains a custom interactive grid,
 * but this config enables CSV import and Excel export.
 */
export const attendanceConfig = {
  // === IDENTITY ===
  id: 'attendance',
  entityType: 'attendance',
  label: 'Presence',
  labelPlural: 'Presences',
  icon: 'CalendarCheck',

  // === ROUTES ===
  basePath: '/attendance',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'attendance',
    fetchAction: 'fetchAttendance',
    createAction: 'addAttendance',
    updateAction: 'updateAttendance',
    deleteAction: 'deleteAttendance',
    // Enrich with student and promotion names
    dependencies: [
      { dataKey: 'students', fetchAction: 'fetchStudents' },
      { dataKey: 'promotions', fetchAction: 'fetchPromotions' },
      { dataKey: 'modules', fetchAction: 'fetchModules' },
    ],
    enricher: (record, store) => {
      const students = store.students || [];
      const promotions = store.promotions || [];
      const modules = store.modules || [];
      const student = students.find(s => String(s._id || s.id) === String(record.studentId));
      const promotion = promotions.find(p => String(p._id || p.id) === String(record.promotionId));
      const module = record.moduleId ? modules.find(m => String(m._id || m.id) === String(record.moduleId)) : null;
      return {
        ...record,
        studentName: student ? `${student.firstName} ${student.lastName}` : '',
        matricule: student?.matricule || '',
        promotionName: promotion?.name || '',
        moduleName: module?.name || '',
      };
    },
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/attendance',
    fields: [
      { csvKey: 'Matricule', modelKey: 'matricule', label: 'Matricule etudiant', required: true, example: 'john.doe@epitech' },
      { csvKey: 'Date', modelKey: 'date', label: 'Date (YYYY-MM-DD)', required: true, example: '2026-01-15' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut (present, absent, late, excused)', required: true, example: 'present' },
      { csvKey: 'Promotion', modelKey: 'promotionName', label: 'Nom de la promotion', example: 'Promo 2026' },
      { csvKey: 'Type Session', modelKey: 'sessionType', label: 'Type (course, project, exam, event, other)', example: 'course' },
      { csvKey: 'Module', modelKey: 'moduleName', label: 'Nom du module', example: 'Developpement Web' },
      { csvKey: 'Notes', modelKey: 'notes', label: 'Notes / commentaire', example: 'Arrive 10 min en retard' },
    ],
    // Resolve matricule → studentId and promotionName → promotionId before sending
    transform: (mapped, { getStore } = {}) => {
      const result = { ...mapped };
      // Status aliases
      const statusMap = {
        present: 'present', p: 'present', P: 'present',
        absent: 'absent', a: 'absent', A: 'absent',
        late: 'late', retard: 'late', r: 'late', R: 'late',
        excused: 'excused', justifie: 'excused', j: 'excused', J: 'excused',
      };
      if (result.status) {
        result.status = statusMap[result.status] || result.status;
      }
      // Clean up display-only fields (resolved server-side or by useImport)
      delete result.promotionName;
      delete result.moduleName;
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'matricule', label: 'Matricule' },
      { key: 'studentName', label: 'Etudiant' },
      { key: 'promotionName', label: 'Promotion' },
      { key: 'date', label: 'Date', format: 'date' },
      { key: 'status', label: 'Statut' },
      { key: 'sessionType', label: 'Type de session' },
      { key: 'moduleName', label: 'Module' },
      { key: 'notes', label: 'Notes' },
    ],
    filename: 'presences',
    sheetName: 'Presences',
  },
};
