/**
 * demoScript.js — Act definitions per persona for the cinematic demo
 *
 * 6 acts × 3 personas (admission, student, parent)
 * Each act has steps with navigation, spotlight selectors, wait times, and optional actions.
 * When a persona is inactive during an act, `waiting: true` is set.
 */

export const PERSONAS = {
  admission: {
    id: 'admission',
    label: 'Équipe Admission',
    emoji: '🎓',
    role: 'admin',
    teams: ['admission', 'admissions', 'pedagogy', 'crm', 'marketing', 'campus', 'career', 'finance', 'project-mgmt'],
    rights: ['crm', 'projects', 'documents', 'reports', 'marketing'],
    user: {
      _id: 'demo-staff-001',
      firstName: 'Fatou',
      lastName: 'Diallo',
      email: 'fatou.diallo@epitech.africa',
      role: 'admin',
    },
  },
  student: {
    id: 'student',
    label: 'Étudiante',
    emoji: '👩‍🎓',
    role: 'student',
    teams: [],
    rights: [],
    user: {
      _id: 'demo-student-001',
      firstName: 'Aminata',
      lastName: 'Koné',
      email: 'aminata.kone@epitech.africa',
      role: 'student',
    },
  },
  parent: {
    id: 'parent',
    label: 'Parent',
    emoji: '👨‍👩‍👧',
    role: 'parent',
    teams: [],
    rights: [],
    user: {
      _id: 'demo-parent-001',
      firstName: 'Ibrahim',
      lastName: 'Koné',
      email: 'ibrahim.kone@gmail.com',
      role: 'parent',
    },
  },
};

export const DEMO_SCRIPT = {
  // ========== ADMISSION PERSONA ==========
  admission: [
    {
      act: 1,
      label: 'Communication',
      narration: "L'équipe Com lance une campagne de recrutement",
      steps: [
        { navigate: '/marketing/dashboard', wait: 4000, spotlight: '[data-page-id]' },
        { navigate: '/marketing/funnels', wait: 4000, spotlight: '.recharts-responsive-container' },
        { navigate: '/marketing/pipeline', wait: 4000, spotlight: '[data-page-id]' },
        { navigate: '/crm', wait: 3000, spotlight: '[data-page-id]' },
        { broadcastAct: 2 },
      ],
    },
    {
      act: 2,
      label: 'Admission',
      narration: "L'équipe admission traite la candidature d'Aminata Koné",
      steps: [
        { navigate: '/admissions', wait: 4000, spotlight: '[data-page-id]' },
        { navigate: '/admissions-dashboard', wait: 4000, spotlight: '[data-page-id]' },
        { navigate: '/enrollments', wait: 3000, spotlight: '[data-page-id]' },
        { broadcastAct: 3 },
      ],
    },
    {
      act: 3,
      label: 'Pédagogie',
      narration: "Planification des modules et affectation des enseignants",
      steps: [
        { navigate: '/modules', wait: 3000, spotlight: '[data-page-id]' },
        { navigate: '/teachers', wait: 3000, spotlight: '[data-page-id]' },
        { navigate: '/planning', wait: 4000, spotlight: '[data-page-id]' },
        { navigate: '/promotions', wait: 3000, spotlight: '[data-page-id]' },
        { broadcastAct: 4 },
      ],
    },
    {
      act: 4,
      label: 'Campus',
      narration: "Suivi de présence, notes et commentaires pédagogiques",
      steps: [
        { navigate: '/attendance', wait: 4000, spotlight: '[data-page-id]' },
        { navigate: '/grades', wait: 4000, spotlight: '[data-page-id]' },
        { navigate: '/students', wait: 3000, spotlight: '[data-page-id]' },
        { broadcastAct: 5 },
      ],
    },
    {
      act: 5,
      label: 'Carrière',
      narration: "Création de conventions de stage et offres partenaires",
      steps: [
        { navigate: '/internships', wait: 4000, spotlight: '[data-page-id]' },
        { navigate: '/career', wait: 4000, spotlight: '[data-page-id]' },
        { navigate: '/partners', wait: 3000, spotlight: '[data-page-id]' },
        { broadcastAct: 6 },
      ],
    },
    {
      act: 6,
      label: 'Alumni',
      waiting: true,
      narration: "Les étudiants diplômés rejoignent le réseau Alumni...",
    },
  ],

  // ========== STUDENT PERSONA ==========
  student: [
    {
      act: 1,
      label: 'Communication',
      waiting: true,
      narration: "La campagne de recrutement est en cours...",
    },
    {
      act: 2,
      label: 'Admission',
      narration: "Aminata découvre son espace étudiant",
      portalPath: '/student',
      steps: [
        { navigate: '/', wait: 4000, spotlight: '[data-portal]' },
        { navigate: '/student/modules', wait: 4000, spotlight: null },
        { navigate: '/student/documents', wait: 3000, spotlight: null },
      ],
    },
    {
      act: 3,
      label: 'Pédagogie',
      narration: "Aminata consulte son planning et ses modules",
      portalPath: '/student',
      steps: [
        { navigate: '/student/planning', wait: 4000, spotlight: null },
        { navigate: '/student/modules', wait: 4000, spotlight: null },
        { navigate: '/student/grades', wait: 3000, spotlight: null },
      ],
    },
    {
      act: 4,
      label: 'Campus',
      narration: "Aminata voit ses présences et ses notes mises à jour",
      portalPath: '/student',
      steps: [
        { navigate: '/student/attendance', wait: 4000, spotlight: null },
        { navigate: '/student/grades', wait: 4000, spotlight: null },
        { navigate: '/student/profile', wait: 3000, spotlight: null },
      ],
    },
    {
      act: 5,
      label: 'Carrière',
      narration: "Aminata signe sa convention et explore les offres d'emploi",
      portalPath: '/student',
      steps: [
        { navigate: '/student/career', wait: 4000, spotlight: null },
        { navigate: '/student/documents', wait: 4000, spotlight: null },
      ],
    },
    {
      act: 6,
      label: 'Alumni',
      narration: "Aminata diplômée rejoint le réseau Alumni et active le mentorat",
      portalPath: '/alumni-portal',
      steps: [
        { navigate: '/alumni-portal', wait: 4000, spotlight: null },
        { navigate: '/alumni-portal/mentoring', wait: 4000, spotlight: null },
        { navigate: '/alumni-portal/profile', wait: 3000, spotlight: null },
      ],
    },
  ],

  // ========== PARENT PERSONA ==========
  parent: [
    {
      act: 1,
      label: 'Communication',
      waiting: true,
      narration: "La campagne de recrutement est en cours...",
    },
    {
      act: 2,
      label: 'Admission',
      narration: "Ibrahim reçoit une notification et une invitation à un rendez-vous",
      portalPath: '/parent-portal',
      steps: [
        { navigate: '/parent-portal', wait: 4000, spotlight: null },
        { navigate: '/parent-portal/meetings', wait: 4000, spotlight: null },
      ],
    },
    {
      act: 3,
      label: 'Pédagogie',
      narration: "Ibrahim consulte l'emploi du temps et les événements à venir",
      portalPath: '/parent-portal',
      steps: [
        { navigate: '/parent-portal', wait: 4000, spotlight: null },
        { navigate: '/parent-portal/planning', wait: 4000, spotlight: null },
      ],
    },
    {
      act: 4,
      label: 'Campus',
      narration: "Ibrahim vérifie les présences, consulte les notes et réserve un RDV parent",
      portalPath: '/parent-portal',
      steps: [
        { navigate: '/parent-portal/attendance', wait: 4000, spotlight: null },
        { navigate: '/parent-portal/grades', wait: 4000, spotlight: null },
        { navigate: '/parent-portal/meetings', wait: 3000, spotlight: null },
      ],
    },
    {
      act: 5,
      label: 'Carrière',
      waiting: true,
      narration: "Aminata gère son parcours professionnel...",
    },
    {
      act: 6,
      label: 'Alumni',
      waiting: true,
      narration: "Les étudiants diplômés rejoignent le réseau Alumni...",
    },
  ],
};

/**
 * Get total number of acts
 */
export const TOTAL_ACTS = 6;

/**
 * Get act info for a persona
 */
export function getActForPersona(persona, actNumber) {
  const script = DEMO_SCRIPT[persona];
  if (!script) return null;
  return script.find((a) => a.act === actNumber) || null;
}

/**
 * Get total steps count for a persona across all acts
 */
export function getTotalSteps(persona) {
  const script = DEMO_SCRIPT[persona];
  if (!script) return 0;
  return script.reduce((sum, act) => sum + (act.steps?.length || 0), 0);
}

/**
 * Get steps completed up to (but not including) the given act
 */
export function getStepsBeforeAct(persona, actNumber) {
  const script = DEMO_SCRIPT[persona];
  if (!script) return 0;
  return script
    .filter((a) => a.act < actNumber)
    .reduce((sum, act) => sum + (act.steps?.length || 0), 0);
}
