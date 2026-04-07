/**
 * Achievements Dataset Configuration
 * Student achievements, badges, and gamification tracking
 */
export const achievementsConfig = {
  // === IDENTITY ===
  id: 'achievements',
  entityType: 'achievement',
  label: 'Achievement',
  labelPlural: 'Achievements',
  icon: 'Trophy',

  // === ROUTES ===
  basePath: '/achievements',
  detailPath: '/achievements/:id',
  createPath: '/achievements/new',
  editPath: '/achievements/:id/edit',

  // === DATA SOURCE ===
  dataSource: {
    store: 'apiStore',
    dataKey: 'achievements',
    fetchAction: 'fetchAchievements',
    createAction: 'addAchievement',
    updateAction: 'updateAchievement',
    deleteAction: 'deleteAchievement',
    // Dependencies for student and badge lookup
    dependencies: [
      { dataKey: 'students', fetchAction: 'fetchStudents', store: 'apiStore' },
      { dataKey: 'badges', fetchAction: 'fetchBadges', store: 'apiStore' },
    ],
    // Enrich achievements with student and badge info
    enricher: (achievement, store) => {
      const students = store.students || [];
      const badges = store.badges || [];

      const student = students.find(s =>
        String(s.id || s._id) === String(achievement.studentId)
      );
      const badge = badges.find(b =>
        String(b.id || b._id) === String(achievement.badgeId)
      );

      return {
        ...achievement,
        studentName: student ? `${student.firstName} ${student.lastName}` : 'Inconnu',
        studentPromo: student?.promoName || '',
        badgeName: badge?.name || 'Badge inconnu',
        badgeRarity: badge?.rarity || 'common',
        xp: badge?.xp || 0,
      };
    },
  },

  // === STATS ===
  stats: [
    {
      id: 'total',
      label: 'Achievements',
      icon: 'Trophy',
      color: 'orange',
      compute: (data) => data.length,
    },
    {
      id: 'xp',
      label: 'XP Total',
      icon: 'Zap',
      color: 'purple',
      compute: (data) => data.reduce((sum, a) => sum + (a.xp || 0), 0),
    },
    {
      id: 'badges',
      label: 'Badges uniques',
      icon: 'Award',
      color: 'blue',
      compute: (data) => [...new Set(data.map(a => a.badgeId))].length,
    },
    {
      id: 'students',
      label: 'Etudiants recompenses',
      icon: 'Users',
      color: 'green',
      compute: (data) => [...new Set(data.map(a => a.studentId))].length,
    },
  ],

  // === AVAILABLE VIEWS ===
  views: [
    { id: 'table', label: 'Liste', component: 'TableView' },
    { id: 'grid', label: 'Grille', component: 'GridView', default: true },
  ],

  // === TABLE COLUMNS ===
  columns: [
    {
      key: 'studentName',
      label: 'Etudiant',
      sortable: true,
      render: 'titleWithSubtitle',
      renderConfig: {
        titleField: 'studentName',
        subtitleField: 'studentPromo',
      },
    },
    {
      key: 'title',
      label: 'Achievement',
      sortable: true,
    },
    {
      key: 'badgeName',
      label: 'Badge',
      sortable: true,
    },
    {
      key: 'type',
      label: 'Type',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        HACKATHON: { label: 'Hackathon', variant: 'purple' },
        COMPETITION: { label: 'Competition', variant: 'warning' },
        CERTIFICATION: { label: 'Certification', variant: 'info' },
        CHALLENGE: { label: 'Challenge', variant: 'success' },
        MILESTONE: { label: 'Jalon', variant: 'default' },
      },
    },
    {
      key: 'badgeRarity',
      label: 'Rarete',
      align: 'center',
      render: 'statusBadge',
      renderConfig: {
        common: { label: 'Commun', variant: 'default' },
        uncommon: { label: 'Rare', variant: 'success' },
        rare: { label: 'Tres Rare', variant: 'info' },
        epic: { label: 'Epique', variant: 'purple' },
        legendary: { label: 'Legendaire', variant: 'warning' },
      },
    },
    {
      key: 'xp',
      label: 'XP',
      align: 'center',
      render: 'xpPoints',
    },
    {
      key: 'date',
      label: 'Date',
      align: 'center',
      format: 'date',
      sortable: true,
    },
    {
      key: 'result',
      label: 'Resultat',
      sortable: true,
    },
  ],

  // === GRID CARD ===
  gridCard: {
    template: 'achievementCard',
    titleField: 'title',
    subtitleField: 'studentName',
    badgeField: 'type',
    badgeConfig: {
      HACKATHON: { label: 'Hackathon', variant: 'purple', icon: 'Code' },
      COMPETITION: { label: 'Competition', variant: 'warning', icon: 'Trophy' },
      CERTIFICATION: { label: 'Certification', variant: 'info', icon: 'FileCheck' },
      CHALLENGE: { label: 'Challenge', variant: 'success', icon: 'Crosshair' },
      MILESTONE: { label: 'Jalon', variant: 'default', icon: 'Star' },
    },
    infoFields: [
      { key: 'badgeName', icon: 'Award' },
      { key: 'result', icon: 'Target' },
      { key: 'date', icon: 'Calendar', format: 'date' },
    ],
    xpField: 'xp',
    rarityField: 'badgeRarity',
  },

  // === FILTERS ===
  filters: [
    {
      id: 'type',
      label: 'Type',
      field: 'type',
      type: 'select',
      optionsFromData: true,
      allLabel: 'Tous les types',
      labelMap: {
        HACKATHON: 'Hackathon',
        COMPETITION: 'Competition',
        CERTIFICATION: 'Certification',
        CHALLENGE: 'Challenge',
        MILESTONE: 'Jalon',
      },
    },
    {
      id: 'badgeRarity',
      label: 'Rarete',
      field: 'badgeRarity',
      type: 'select',
      options: [
        { value: '', label: 'Toutes raretes' },
        { value: 'common', label: 'Commun' },
        { value: 'uncommon', label: 'Rare' },
        { value: 'rare', label: 'Tres Rare' },
        { value: 'epic', label: 'Epique' },
        { value: 'legendary', label: 'Legendaire' },
      ],
    },
  ],

  // === SEARCH ===
  search: {
    placeholder: 'Rechercher un achievement...',
    fields: ['title', 'studentName', 'badgeName', 'result', 'description'],
  },

  // === ACTIONS ===
  actions: {
    header: [
      {
        id: 'import',
        label: 'Importer',
        icon: 'Upload',
        variant: 'secondary',
        navigateTo: '/achievements/import',
      },
      {
        id: 'add',
        label: 'Nouvel achievement',
        icon: 'Plus',
        variant: 'primary-solid',
        navigateTo: '/achievements/new',
      },
    ],
    row: [],
  },

  // === IMPORT CONFIG ===
  importConfig: {
    apiEndpoint: '/achievements',
    fields: [
      { csvKey: 'Titre', modelKey: 'title', label: 'Titre', required: true, example: 'Hackathon Abidjan 2025' },
      { csvKey: 'Etudiant ID', modelKey: 'studentId', label: 'ID Etudiant', required: true, example: 'stu_001' },
      { csvKey: 'Badge ID', modelKey: 'badgeId', label: 'ID Badge', required: false, example: 'badge_001' },
      { csvKey: 'Type', modelKey: 'type', label: 'Type', required: true, example: 'HACKATHON' },
      { csvKey: 'Date', modelKey: 'date', label: 'Date', required: false, example: '2025-06-15' },
      { csvKey: 'Resultat', modelKey: 'result', label: 'Resultat', required: false, example: '1er prix' },
      { csvKey: 'Description', modelKey: 'description', label: 'Description', required: false, example: 'Victoire au hackathon IA' },
    ],
  },

};
