/**
 * Payments Dataset Configuration
 * Financial payments tracking with student association
 */
export const paymentsConfig = {
  // === IDENTITY ===
  id: 'payments',
  entityType: 'payment',
  label: 'Paiement',
  labelPlural: 'Paiements',
  icon: 'Receipt',

  // === ROUTES ===
  basePath: '/finance',
  detailPath: '/finance/payments/:id',
  createPath: '/finance/payments/new',
  editPath: '/finance/payments/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'payments',
    fetchAction: 'fetchPayments',
    createAction: 'addPayment',
    updateAction: 'updatePayment',
    deleteAction: null, // Payments typically cannot be deleted
    // Dependencies needed for enrichment
    dependencies: [
      { dataKey: 'students', fetchAction: 'fetchStudents' },
      { dataKey: 'promotions', fetchAction: 'fetchPromotions' },
    ],
    // Enrich payments with student information
    enricher: (payment, store) => {
      const students = store.students || [];
      const promotions = store.promotions || [];

      // Find the student for this payment
      const student = students.find(s =>
        String(s._id || s.id) === String(payment.studentId)
      );

      // Get promotion info
      const promotion = student ? promotions.find(p =>
        String(p._id || p.id) === String(student.promotionId)
      ) : null;

      return {
        ...payment,
        studentName: student ? `${student.firstName} ${student.lastName}` : 'N/A',
        studentMatricule: student?.matricule || 'N/A',
        studentEmail: student?.email || '',
        promotionId: student?.promotionId,
        promotionName: promotion?.name || student?.promoName || 'N/A',
      };
    },
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'date',
      label: 'Date',
      width: '10%',
      sortable: true,
      format: 'date',
    },
    {
      key: 'studentName',
      label: 'Etudiant',
      width: '22%',
      sortable: true,
      truncate: false,
      link: {
        entityType: 'student',
        idField: 'studentId',
      },
    },
    {
      key: 'promotionName',
      label: 'Promotion',
      width: '18%',
      sortable: true,
      link: {
        entityType: 'promotion',
        idField: 'promotionId',
      },
      responsive: 'md',
    },
    {
      key: 'amount',
      label: 'Montant',
      width: '12%',
      align: 'right',
      sortable: true,
      render: 'currency',
      renderConfig: {
        currency: 'FCFA',
        locale: 'fr-FR',
      },
    },
    {
      key: 'method',
      label: 'Mode',
      width: '11%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        mobile_money: { label: 'Mobile Money', variant: 'info' },
        bank_transfer: { label: 'Virement', variant: 'default' },
        cash: { label: 'Especes', variant: 'warning' },
        card: { label: 'Carte', variant: 'success' },
      },
      responsive: 'lg',
    },
    {
      key: 'reference',
      label: 'Reference',
      width: '12%',
      muted: true,
      responsive: 'lg',
    },
    {
      key: 'status',
      label: 'Statut',
      width: '9%',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        validated: { label: 'Valide', variant: 'success' },
        pending: { label: 'En attente', variant: 'warning' },
        rejected: { label: 'Rejete', variant: 'error' },
      },
      responsive: 'xl',
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'promotion',
      label: 'Promotion',
      field: 'promotionId',
      type: 'select',
      optionsSource: {
        store: 'apiStore',
        dataKey: 'promotions',
        valueField: '_id',
        labelField: 'name',
      },
    },
    {
      id: 'method',
      label: 'Mode de paiement',
      field: 'method',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les modes',
      labelMap: {
        mobile_money: 'Mobile Money',
        bank_transfer: 'Virement',
        cash: 'Especes',
        card: 'Carte',
      },
    },
    {
      id: 'status',
      label: 'Statut',
      field: 'status',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les statuts',
      labelMap: {
        validated: 'Valide',
        pending: 'En attente',
        rejected: 'Rejete',
      },
    },
    {
      id: 'amount',
      label: 'Montant',
      field: 'amount',
      filterType: 'range',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher par reference, etudiant...',
    fields: ['reference', 'studentName', 'studentMatricule', 'notes'],
  },

  // === ACTIONS ===
  actions: {
    header: [], // Header actions handled by wrapper page
    row: [
      { id: 'validate', icon: 'CheckCircle', handler: 'validatePayment' },
    ],
  },

  // === DEEP LINKS ===
  links: {
    student: {
      idField: 'studentId',
      labelField: 'studentName',
    },
    promotion: {
      idField: 'promotionId',
      labelField: 'promotionName',
    },
  },

  // === DETAIL PAGE CONFIG ===
  detail: {
    header: {
      titleField: 'reference',
      subtitleField: 'studentName',
    },
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/payments',
    fields: [
      { csvKey: 'Matricule', modelKey: 'studentId', label: 'Matricule etudiant', required: true, example: 'john.doe@epitech' },
      { csvKey: 'Montant', modelKey: 'amount', label: 'Montant', required: true, example: '500000' },
      { csvKey: 'Methode', modelKey: 'method', label: 'Methode : cash, bank_transfer, mobile_money, check, card, other', required: true, example: 'bank_transfer' },
      { csvKey: 'Date', modelKey: 'date', label: 'Date (YYYY-MM-DD)', example: '2026-01-15' },
      { csvKey: 'Reference', modelKey: 'reference', label: 'Reference du paiement', example: 'VIR-2026-001' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type : tuition, registration, exam, certificate, other', example: 'tuition' },
      { csvKey: 'Statut', modelKey: 'status', label: 'Statut : pending, validated, rejected, cancelled', example: 'validated' },
      { csvKey: 'Notes', modelKey: 'notes', label: 'Notes', example: '' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', example: 'Tranche 1' },
    ],
    transform: (mapped) => {
      const result = { ...mapped };
      if (result.amount) result.amount = Number(String(result.amount).replace(/\s/g, '')) || 0;
      return result;
    },
  },

  // === EXPORT CONFIG ===
  exportConfig: {
    fields: [
      { key: 'date', label: 'Date', format: 'date' },
      { key: 'studentName', label: 'Etudiant' },
      { key: 'studentMatricule', label: 'Matricule' },
      { key: 'promotionName', label: 'Promotion' },
      { key: 'amount', label: 'Montant' },
      { key: 'method', label: 'Mode de paiement' },
      { key: 'reference', label: 'Reference' },
      { key: 'type', label: 'Type' },
      { key: 'status', label: 'Statut' },
      { key: 'notes', label: 'Notes' },
    ],
    filename: 'paiements',
    sheetName: 'Paiements',
  },
};

/**
 * Student Tuition Dataset Configuration
 * For viewing students with their tuition status (aggregated view)
 */
export const studentTuitionConfig = {
  // === IDENTITY ===
  id: 'studentTuition',
  entityType: 'student',
  label: 'Etudiant',
  labelPlural: 'Situation Financiere Etudiants',
  icon: 'Users',

  // === ROUTES ===
  basePath: '/finance/students',
  detailPath: '/finance/students/:id',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'students',
    fetchAction: 'fetchStudents',
    // Dependencies
    dependencies: [
      { dataKey: 'promotions', fetchAction: 'fetchPromotions' },
    ],
    // Enrich with promotion names
    enricher: (student, store) => {
      const promotions = store.promotions || [];
      const promotion = promotions.find(p =>
        String(p._id || p.id) === String(student.promotionId)
      );
      return {
        ...student,
        promoName: promotion?.name || student.promoName || 'N/A',
        tuitionRemaining: (student.tuitionTotal || 0) - (student.tuitionPaid || 0),
        tuitionProgress: student.tuitionTotal > 0
          ? Math.round((student.tuitionPaid / student.tuitionTotal) * 100)
          : 0,
      };
    },
  },

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'student',
      label: 'Etudiant',
      sortKey: 'lastName',
      render: 'avatarText',
      renderConfig: {
        firstNameField: 'firstName',
        lastNameField: 'lastName',
        subtitleField: 'matricule',
      },
    },
    {
      key: 'promoName',
      label: 'Promotion',
      sortable: true,
      link: {
        entityType: 'promotion',
        idField: 'promotionId',
      },
    },
    {
      key: 'tuitionProgress',
      label: 'Progression',
      align: 'center',
      render: 'progressBar',
      renderConfig: {
        valueField: 'tuitionPaid',
        maxField: 'tuitionTotal',
        showPercent: true,
      },
    },
    {
      key: 'tuitionPaid',
      label: 'Paye',
      align: 'right',
      render: 'currency',
      renderConfig: {
        currency: 'FCFA',
        locale: 'fr-FR',
        short: true,
      },
    },
    {
      key: 'tuitionRemaining',
      label: 'Reste du',
      align: 'right',
      render: 'currencyBadge',
      renderConfig: {
        currency: 'FCFA',
        locale: 'fr-FR',
        short: true,
        variant: 'error',
        hideIfZero: true,
      },
    },
    {
      key: 'tuitionStatus',
      label: 'Statut',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        paid: { label: 'Solde', variant: 'success' },
        partial: { label: 'Partiel', variant: 'warning' },
        late: { label: 'En retard', variant: 'error' },
      },
    },
  ],

  // === FILTERS ===
  filters: [
    {
      id: 'promotion',
      label: 'Promotion',
      field: 'promotionId',
      type: 'select',
      optionsSource: {
        store: 'apiStore',
        dataKey: 'promotions',
        valueField: '_id',
        labelField: 'name',
      },
    },
    {
      id: 'tuitionStatus',
      label: 'Statut paiement',
      field: 'tuitionStatus',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les statuts',
      labelMap: {
        paid: 'Solde',
        partial: 'Partiel',
        late: 'En retard',
      },
    },
    {
      id: 'tuitionPaid',
      label: 'Montant paye',
      field: 'tuitionPaid',
      filterType: 'range',
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un etudiant...',
    fields: ['firstName', 'lastName', 'matricule', 'email'],
  },

  // === ACTIONS ===
  actions: {
    header: [], // Header actions handled by wrapper page
    row: [
      { id: 'addPayment', icon: 'Plus', navigateTo: '/finance/payments/new' },
      { id: 'sendReminder', icon: 'Bell', handler: 'sendPaymentReminder', showIf: { field: 'tuitionStatus', value: 'late' } },
    ],
  },

  // === DEEP LINKS ===
  links: {
    promotion: {
      idField: 'promotionId',
      labelField: 'promoName',
    },
  },
};
