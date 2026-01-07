// Données mock pour le module Admissions
// Illustre toutes les fonctionnalités : pipeline, rendez-vous, WhatsApp, tests, etc.

// Générateur de dates relatives
const daysAgo = (days) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split('T')[0];
};

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const hoursAgo = (hours) => {
  const date = new Date();
  date.setHours(date.getHours() - hours);
  return date.toISOString();
};

// ===== PEOPLE (Personnes physiques) =====
// Données uniques par personne (pas de duplication)
export const mockPeople = [
  {
    id: 'PERSON-001',
    firstName: 'Marie',
    lastName: 'KOUASSI',
    email: 'marie.kouassi@yahoo.fr',
    phone: '+225 01 23 45 67 89',
    birthDate: '1998-05-15',
    birthPlace: 'Abidjan, Côte d\'Ivoire',
    gender: 'F',
    nationality: 'Ivoirienne',
    address: 'Cocody, Rue des Jardins',
    city: 'Abidjan',
    country: 'Côte d\'Ivoire',
    createdAt: daysAgo(8),
  },
  {
    id: 'PERSON-002',
    firstName: 'Kouadio',
    lastName: 'YAO',
    email: 'k.yao@outlook.com',
    phone: '+225 05 98 76 54 32',
    birthDate: '1995-11-20',
    birthPlace: 'Yamoussoukro, Côte d\'Ivoire',
    gender: 'M',
    nationality: 'Ivoirienne',
    address: 'Plateau, Avenue Franchet d\'Espérey',
    city: 'Abidjan',
    country: 'Côte d\'Ivoire',
    createdAt: daysAgo(3),
  },
];

// ===== APPLICATIONS (Candidatures à des programmes) =====
// Une personne peut avoir plusieurs candidatures (programmes différents, pipelines indépendants)
export const mockCandidates = [
  // LEADS - Nouveaux prospects
  {
    id: 'CAND-001',
    firstName: 'Aminata',
    lastName: 'DIALLO',
    email: 'aminata.diallo@gmail.com',
    phone: '+225 07 12 34 56 78',
    program: 'bachelor_info',
    source: 'website',
    status: 'lead',
    stage: 'lead',
    appliedAt: daysAgo(2),
    createdAt: daysAgo(2),
    lastContactDate: daysAgo(2),
    notes: 'Intéressée par le Bachelor Info, souhaite plus d\'infos sur les débouchés',
    tags: ['web-dev', 'reconversion'],
  },
  // Kouadio YAO - Candidature 1 : MSc Cybersecurity (status: lead)
  {
    id: 'CAND-002',
    personId: 'PERSON-002',
    firstName: 'Kouadio',
    lastName: 'YAO',
    email: 'k.yao@outlook.com',
    phone: '+225 05 98 76 54 32',
    program: 'msc_cybersecurity',
    source: 'linkedin',
    status: 'lead',
    stage: 'lead',
    appliedAt: daysAgo(1),
    createdAt: daysAgo(1),
    lastContactDate: daysAgo(1),
    notes: 'Profil LinkedIn solide, background en réseau informatique. Priorité MSc Cyber.',
    tags: ['cybersecurity', 'experienced'],
  },
  // Kouadio YAO - Candidature 2 : Bachelor Info (status: qualified)
  // ⚠️ MULTI-CANDIDATURE : En backup si refusé au MSc, candidat au Bachelor
  {
    id: 'CAND-002-B',
    personId: 'PERSON-002', // Même personne que CAND-002
    firstName: 'Kouadio',
    lastName: 'YAO',
    email: 'k.yao@outlook.com',
    phone: '+225 05 98 76 54 32',
    program: 'bachelor_info',
    source: 'website',
    status: 'qualified',
    stage: 'qualified',
    appliedAt: daysAgo(3),
    createdAt: daysAgo(3),
    lastContactDate: daysAgo(2),
    documents: ['CV', 'Diplôme', 'Photo'],
    notes: 'Candidature Bachelor en parallèle. Dossier qualifié. Attente validation finale.',
    tags: ['backup-option', 'complete-file'],
  },

  // CONTACTED - Prospects contactés
  // Marie KOUASSI - Candidature 1 : Bachelor Info (status: contacted)
  {
    id: 'CAND-003',
    personId: 'PERSON-001', // Même personne pour les 2 candidatures
    firstName: 'Marie',
    lastName: 'KOUASSI',
    email: 'marie.kouassi@yahoo.fr',
    phone: '+225 01 23 45 67 89',
    program: 'bachelor_info',
    source: 'facebook',
    status: 'contacted',
    stage: 'contacted',
    appliedAt: daysAgo(5),
    createdAt: daysAgo(5),
    lastContactDate: daysAgo(3),
    notes: 'Appelée le 13/12, très motivée pour le Bachelor. Doit nous envoyer son CV.',
    tags: ['motivated', 'young-graduate'],
  },
  // Marie KOUASSI - Candidature 2 : MSc Data Science (status: test_completed)
  // ⚠️ EXEMPLE DE MULTI-CANDIDATURE : Même personne, autre programme, pipeline indépendant
  {
    id: 'CAND-003-B',
    personId: 'PERSON-001', // Même personne que CAND-003
    firstName: 'Marie',
    lastName: 'KOUASSI',
    email: 'marie.kouassi@yahoo.fr',
    phone: '+225 01 23 45 67 89',
    program: 'msc_data',
    source: 'website',
    status: 'test_completed',
    stage: 'test_completed',
    appliedAt: daysAgo(8), // Postulé 3 jours avant le Bachelor
    createdAt: daysAgo(8),
    lastContactDate: daysAgo(1),
    testScore: 92,
    notes: 'Test technique MSc Data réussi avec brio (92/100). Background mathématiques. En attente d\'entretien.',
    tags: ['high-score', 'math-background'],
  },
  {
    id: 'CAND-004',
    firstName: 'Sébastien',
    lastName: 'KOFFI',
    email: 'sebastien.k@gmail.com',
    phone: '+225 07 88 99 00 11',
    program: 'msc_ai',
    source: 'referral',
    status: 'contacted',
    stage: 'contacted',
    appliedAt: daysAgo(4),
    createdAt: daysAgo(4),
    lastContactDate: daysAgo(2),
    notes: 'Référé par un alumni. Background mathématiques.',
    tags: ['referral', 'high-potential'],
  },

  // QUALIFIED - Dossiers complets et qualifiés
  {
    id: 'CAND-005',
    firstName: 'Fatoumata',
    lastName: 'TRAORE',
    email: 'ftraore@gmail.com',
    phone: '+225 05 44 55 66 77',
    program: 'bachelor_info',
    source: 'jpo',
    status: 'qualified',
    stage: 'qualified',
    appliedAt: daysAgo(10),
    createdAt: daysAgo(10),
    lastContactDate: daysAgo(1),
    documents: ['CV', 'Diplôme Bac', 'Photo'],
    notes: 'Dossier complet. Bac S mention Bien. A participé à la JPO.',
    tags: ['complete-file', 'jpo-attendee'],
  },
  {
    id: 'CAND-006',
    firstName: 'Ibrahim',
    lastName: 'TOURE',
    email: 'ibrahim.toure@epitech.com',
    phone: '+225 07 11 22 33 44',
    program: 'msc_data',
    source: 'google',
    status: 'qualified',
    stage: 'qualified',
    appliedAt: daysAgo(8),
    createdAt: daysAgo(8),
    lastContactDate: daysAgo(1),
    documents: ['CV', 'Licence Info', 'Lettre motivation', 'Photo'],
    notes: 'Excellent profil. Licence en informatique obtenue avec distinction.',
    tags: ['strong-academic', 'data-science'],
  },

  // PRE_REGISTERED - Préinscrits SANS TEST (pour alerte prioritaire)
  {
    id: 'CAND-007',
    firstName: 'Aya',
    lastName: 'KONE',
    email: 'aya.kone@gmail.com',
    phone: '+225 01 99 88 77 66',
    program: 'bachelor_info',
    source: 'website',
    status: 'pre_registered',
    stage: 'pre_registered',
    appliedAt: daysAgo(15),
    createdAt: daysAgo(15),
    lastContactDate: daysAgo(8),
    documents: ['CV', 'Diplôme Bac', 'Photo', 'Paiement frais inscription'],
    notes: '⚠️ A payé les frais mais n\'a PAS encore fait le test technique !',
    tags: ['payment-done', 'test-pending'],
    // Pas de testScore pour déclencher l'alerte
  },
  {
    id: 'CAND-008',
    firstName: 'Mohamed',
    lastName: 'SANGARE',
    email: 'm.sangare@yahoo.com',
    phone: '+225 05 33 22 11 00',
    program: 'msc_cybersecurity',
    source: 'linkedin',
    status: 'pre_registered',
    stage: 'pre_registered',
    appliedAt: daysAgo(12),
    createdAt: daysAgo(12),
    lastContactDate: daysAgo(10),
    documents: ['CV', 'Master 1', 'Certifications', 'Photo', 'Paiement'],
    notes: '⚠️ Préinscrit depuis 12 jours, relancé plusieurs fois pour le test.',
    tags: ['payment-done', 'test-pending', 'needs-follow-up'],
    // Pas de testScore
  },

  // TEST_SCHEDULED - Tests programmés
  {
    id: 'CAND-009',
    firstName: 'Adjoua',
    lastName: 'N\'GUESSAN',
    email: 'adjoua.ng@gmail.com',
    phone: '+225 07 55 66 77 88',
    program: 'bachelor_info',
    source: 'facebook',
    status: 'test_scheduled',
    stage: 'test_scheduled',
    appliedAt: daysAgo(6),
    createdAt: daysAgo(6),
    lastContactDate: daysAgo(1),
    testDate: daysFromNow(2),
    notes: 'Test programmé pour dans 2 jours. Confirmation envoyée par email.',
    tags: ['test-upcoming'],
  },

  // TEST_COMPLETED - Tests effectués avec scores
  {
    id: 'CAND-010',
    firstName: 'Yves',
    lastName: 'BAMBA',
    email: 'yves.bamba@epitech.com',
    phone: '+225 01 44 55 66 77',
    program: 'bachelor_info',
    source: 'jpo',
    status: 'test_completed',
    stage: 'test_completed',
    appliedAt: daysAgo(7),
    createdAt: daysAgo(7),
    lastContactDate: daysAgo(1),
    testScore: 85,
    testDate: daysAgo(2),
    testDetails: {
      technical: 88,
      logic: 82,
      english: 85,
    },
    notes: 'Excellent score ! 85/100. Candidat très prometteur.',
    tags: ['high-score', 'technical-strong'],
  },
  {
    id: 'CAND-011',
    firstName: 'Clarisse',
    lastName: 'OUATTARA',
    email: 'clarisse.o@gmail.com',
    phone: '+225 05 77 88 99 00',
    program: 'msc_ai',
    source: 'website',
    status: 'test_completed',
    stage: 'test_completed',
    appliedAt: daysAgo(9),
    createdAt: daysAgo(9),
    lastContactDate: daysAgo(2),
    testScore: 72,
    testDate: daysAgo(3),
    testDetails: {
      mathematics: 78,
      programming: 70,
      english: 68,
    },
    notes: 'Score correct (72/100). Profil intéressant malgré score moyen.',
    tags: ['average-score'],
  },

  // INTERVIEW_SCHEDULED - Entretiens programmés
  {
    id: 'CAND-012',
    firstName: 'Serge',
    lastName: 'BEUGRE',
    email: 'serge.beugre@outlook.com',
    phone: '+225 07 99 00 11 22',
    program: 'msc_data',
    source: 'linkedin',
    status: 'interview_scheduled',
    stage: 'interview_scheduled',
    appliedAt: daysAgo(14),
    createdAt: daysAgo(14),
    lastContactDate: daysAgo(1),
    testScore: 90,
    testDate: daysAgo(5),
    interviewDate: daysFromNow(3),
    notes: 'Top score ! Entretien prévu avec le directeur pédagogique.',
    tags: ['top-performer', 'priority'],
  },

  // INTERVIEWED - Entretiens passés
  {
    id: 'CAND-013',
    firstName: 'Mariam',
    lastName: 'COULIBALY',
    email: 'mariam.c@gmail.com',
    phone: '+225 01 88 77 66 55',
    program: 'bachelor_info',
    source: 'referral',
    status: 'interviewed',
    stage: 'interviewed',
    appliedAt: daysAgo(20),
    createdAt: daysAgo(20),
    lastContactDate: daysAgo(1),
    testScore: 78,
    testDate: daysAgo(10),
    interviewDate: daysAgo(2),
    interviewNotes: 'Entretien très positif. Candidate motivée avec projet professionnel clair. Bonne communication.',
    notes: '👍 Entretien excellent. À accepter.',
    tags: ['interview-positive', 'motivated'],
  },

  // ACCEPTED - Candidats acceptés
  {
    id: 'CAND-014',
    firstName: 'Didier',
    lastName: 'ZAKPA',
    email: 'didier.zakpa@epitech.com',
    phone: '+225 05 22 33 44 55',
    program: 'msc_cybersecurity',
    source: 'jpo',
    status: 'accepted',
    stage: 'accepted',
    appliedAt: daysAgo(25),
    createdAt: daysAgo(25),
    lastContactDate: daysAgo(1),
    testScore: 88,
    testDate: daysAgo(15),
    interviewDate: daysAgo(8),
    acceptedAt: daysAgo(3),
    notes: 'Candidat accepté ! Lettre d\'admission envoyée. En attente de confirmation.',
    tags: ['accepted', 'waiting-confirmation'],
  },

  // ENROLLED - Inscrits définitifs
  {
    id: 'CAND-015',
    firstName: 'Estelle',
    lastName: 'ASSI',
    email: 'estelle.assi@gmail.com',
    phone: '+225 07 66 55 44 33',
    program: 'bachelor_info',
    source: 'website',
    status: 'enrolled',
    stage: 'enrolled',
    appliedAt: daysAgo(30),
    createdAt: daysAgo(30),
    lastContactDate: daysAgo(1),
    testScore: 82,
    testDate: daysAgo(20),
    interviewDate: daysAgo(12),
    acceptedAt: daysAgo(7),
    enrolledAt: daysAgo(2),
    documents: ['CV', 'Diplômes', 'Photo', 'Contrat signé', 'Paiement 1ère tranche'],
    notes: '✅ INSCRIT ! Contrat signé, paiement reçu. Prêt pour la rentrée.',
    tags: ['enrolled', 'payment-complete'],
  },

  // REJECTED - Candidats refusés
  {
    id: 'CAND-016',
    firstName: 'Pascal',
    lastName: 'GNAGNE',
    email: 'pascal.g@yahoo.fr',
    phone: '+225 01 11 22 33 44',
    program: 'bachelor_info',
    source: 'google',
    status: 'rejected',
    stage: 'rejected',
    appliedAt: daysAgo(18),
    createdAt: daysAgo(18),
    lastContactDate: daysAgo(5),
    testScore: 42,
    testDate: daysAgo(8),
    rejectedAt: daysAgo(5),
    rejectionReason: 'Score test trop faible (42/100). Niveau technique insuffisant.',
    notes: 'Refusé suite au test. Email de refus envoyé avec recommandations.',
    tags: ['rejected', 'low-score'],
  },

  // WITHDRAWN - Désistements
  {
    id: 'CAND-017',
    firstName: 'Sandrine',
    lastName: 'LATH',
    email: 'sandrine.lath@gmail.com',
    phone: '+225 05 99 88 77 66',
    program: 'msc_ai',
    source: 'linkedin',
    status: 'withdrawn',
    stage: 'withdrawn',
    appliedAt: daysAgo(22),
    createdAt: daysAgo(22),
    lastContactDate: daysAgo(7),
    testScore: 76,
    testDate: daysAgo(12),
    withdrawnAt: daysAgo(7),
    withdrawalReason: 'A accepté une offre d\'emploi à l\'étranger',
    notes: 'Désistement. Candidat a trouvé un emploi en France.',
    tags: ['withdrawn', 'job-offer'],
  },

  // Candidats supplémentaires pour statistiques
  {
    id: 'CAND-018',
    firstName: 'Gnéba',
    lastName: 'GOHOU',
    email: 'gneba.gohou@gmail.com',
    phone: '+225 07 00 11 22 33',
    program: 'bachelor_info',
    source: 'jpo',
    status: 'test_completed',
    stage: 'test_completed',
    appliedAt: daysAgo(5),
    createdAt: daysAgo(5),
    lastContactDate: daysAgo(1),
    testScore: 68,
    testDate: daysAgo(1),
    tags: ['jpo-attendee'],
  },
  {
    id: 'CAND-019',
    firstName: 'Raïssa',
    lastName: 'DAGROU',
    email: 'raissa.d@outlook.com',
    phone: '+225 01 22 33 44 55',
    program: 'msc_data',
    source: 'facebook',
    status: 'qualified',
    stage: 'qualified',
    appliedAt: daysAgo(3),
    createdAt: daysAgo(3),
    lastContactDate: daysAgo(1),
    documents: ['CV', 'Licence', 'Photo'],
    tags: ['complete-file'],
  },
  {
    id: 'CAND-020',
    firstName: 'Christian',
    lastName: 'AKA',
    email: 'christian.aka@gmail.com',
    phone: '+225 05 66 77 88 99',
    program: 'bachelor_info',
    source: 'referral',
    status: 'contacted',
    stage: 'contacted',
    appliedAt: daysAgo(6),
    createdAt: daysAgo(6),
    lastContactDate: daysAgo(4),
    tags: ['referral'],
  },
];

// Rendez-vous (pour le Planning)
export const mockAppointments = [
  // RDV passés (Effectués avec notes)
  {
    id: 'APT-001',
    candidateId: 'CAND-013',
    candidateName: 'Mariam COULIBALY',
    candidateEmail: 'mariam.c@gmail.com',
    date: daysAgo(2),
    time: '10:00',
    type: 'interview',
    location: 'Campus Epitech Africa - Bureau 201',
    status: 'attended',
    outcome: 'positive',
    notes: 'Entretien prévu avec le directeur pédagogique',
    attendanceNotes: 'Excellente candidate ! Très motivée, projet professionnel clair (dev web). Bonne expression orale. A posé des questions pertinentes sur le programme. RECOMMANDATION: ACCEPTER',
    createdAt: hoursAgo(48),
  },
  {
    id: 'APT-002',
    candidateId: 'CAND-010',
    candidateName: 'Yves BAMBA',
    candidateEmail: 'yves.bamba@epitech.com',
    date: daysAgo(3),
    time: '14:30',
    type: 'visit',
    location: 'Campus Epitech Africa',
    status: 'attended',
    outcome: 'positive',
    notes: 'Visite du campus + présentation du Bachelor',
    attendanceNotes: 'Visite complète du campus réalisée. Candidat impressionné par les équipements (labs, espaces de coworking). Parents présents et satisfaits.',
    createdAt: hoursAgo(72),
  },

  // RDV qui n'ont pas eu lieu
  {
    id: 'APT-003',
    candidateId: 'CAND-007',
    candidateName: 'Aya KONE',
    candidateEmail: 'aya.kone@gmail.com',
    date: daysAgo(5),
    time: '09:00',
    type: 'interview',
    location: 'Campus Epitech Africa - Bureau 201',
    status: 'no_show',
    notes: 'Entretien d\'admission suite au test',
    attendanceNotes: 'Candidate absente sans prévenir. Tentative d\'appel sans réponse. Email de relance envoyé.',
    createdAt: hoursAgo(120),
  },

  // RDV confirmés à venir
  {
    id: 'APT-004',
    candidateId: 'CAND-012',
    candidateName: 'Serge BEUGRE',
    candidateEmail: 'serge.beugre@outlook.com',
    date: daysFromNow(3),
    time: '11:00',
    type: 'interview',
    location: 'Campus Epitech Africa - Salle de conférence',
    status: 'confirmed',
    notes: 'Entretien directeur pédagogique + responsable MSc Data. Score test: 90/100. Profil excellent.',
    createdAt: hoursAgo(24),
  },
  {
    id: 'APT-005',
    candidateId: 'CAND-009',
    candidateName: 'Adjoua N\'GUESSAN',
    candidateEmail: 'adjoua.ng@gmail.com',
    date: daysFromNow(2),
    time: '10:00',
    type: 'test',
    location: 'Campus Epitech Africa - Lab Info 1',
    status: 'confirmed',
    notes: 'Test technique (QCM + exercices pratiques). Durée: 2h. Prévoir ordinateur.',
    createdAt: hoursAgo(48),
  },

  // RDV programmés (en attente de confirmation)
  {
    id: 'APT-006',
    candidateId: 'CAND-011',
    candidateName: 'Clarisse OUATTARA',
    candidateEmail: 'clarisse.o@gmail.com',
    date: daysFromNow(4),
    time: '15:00',
    type: 'interview',
    location: 'Campus Epitech Africa - Bureau 202',
    status: 'scheduled',
    notes: 'Entretien suite au test (score: 72/100). À confirmer par la candidate.',
    createdAt: hoursAgo(12),
  },
  {
    id: 'APT-007',
    candidateId: 'CAND-005',
    candidateName: 'Fatoumata TRAORE',
    candidateEmail: 'ftraore@gmail.com',
    date: daysFromNow(1),
    time: '09:30',
    type: 'visit',
    location: 'Campus Epitech Africa',
    status: 'scheduled',
    notes: 'Visite campus avec parents. Présentation du programme Bachelor.',
    createdAt: hoursAgo(36),
  },

  // RDV de la semaine en cours
  {
    id: 'APT-008',
    candidateId: 'CAND-014',
    candidateName: 'Didier ZAKPA',
    candidateEmail: 'didier.zakpa@epitech.com',
    date: daysFromNow(5),
    time: '14:00',
    type: 'other',
    location: 'Campus Epitech Africa - Bureau Administration',
    status: 'scheduled',
    notes: 'Signature du contrat d\'inscription + paiement 1ère tranche',
    createdAt: hoursAgo(6),
  },
  {
    id: 'APT-009',
    candidateId: 'CAND-006',
    candidateName: 'Ibrahim TOURE',
    candidateEmail: 'ibrahim.toure@epitech.com',
    date: daysFromNow(6),
    time: '11:30',
    type: 'interview',
    location: 'Visioconférence (Google Meet)',
    status: 'confirmed',
    notes: 'Entretien en ligne (candidat basé à l\'intérieur du pays). Lien Meet envoyé par email.',
    createdAt: hoursAgo(72),
  },

  // RDV reporté
  {
    id: 'APT-010',
    candidateId: 'CAND-008',
    candidateName: 'Mohamed SANGARE',
    candidateEmail: 'm.sangare@yahoo.com',
    date: daysFromNow(7),
    time: '10:30',
    type: 'test',
    location: 'Campus Epitech Africa - Lab Info 2',
    status: 'rescheduled',
    notes: 'RDV initialement prévu le 10/12, reporté à la demande du candidat (déplacement professionnel).',
    rescheduledAt: hoursAgo(24),
    createdAt: hoursAgo(96),
  },
];

// Tests en ligne (intégration future H5P/Moodle)
export const mockOnlineTests = [
  {
    id: 'TEST-001',
    candidateId: 'CAND-010',
    testType: 'technical_bachelor',
    testName: 'Test technique Bachelor Info',
    platform: 'moodle',
    score: 85,
    maxScore: 100,
    startedAt: `${daysAgo(2)}T09:00:00`,
    completedAt: `${daysAgo(2)}T11:15:00`,
    duration: 135, // minutes
    details: {
      sections: [
        { name: 'Logique & Algorithmique', score: 82, maxScore: 100 },
        { name: 'Programmation (Python)', score: 88, maxScore: 100 },
        { name: 'Anglais technique', score: 85, maxScore: 100 },
      ],
    },
    status: 'completed',
  },
  {
    id: 'TEST-002',
    candidateId: 'CAND-011',
    testType: 'technical_msc',
    testName: 'Test technique MSc AI & Data',
    platform: 'moodle',
    score: 72,
    maxScore: 100,
    startedAt: `${daysAgo(3)}T14:00:00`,
    completedAt: `${daysAgo(3)}T16:45:00`,
    duration: 165,
    details: {
      sections: [
        { name: 'Mathématiques & Statistiques', score: 78, maxScore: 100 },
        { name: 'Programmation (Python/R)', score: 70, maxScore: 100 },
        { name: 'Machine Learning (théorie)', score: 68, maxScore: 100 },
      ],
    },
    status: 'completed',
  },
  {
    id: 'TEST-003',
    candidateId: 'CAND-012',
    testType: 'technical_msc',
    testName: 'Test technique MSc Data Science',
    platform: 'moodle',
    score: 90,
    maxScore: 100,
    startedAt: `${daysAgo(5)}T10:00:00`,
    completedAt: `${daysAgo(5)}T12:30:00`,
    duration: 150,
    details: {
      sections: [
        { name: 'Mathématiques & Statistiques', score: 92, maxScore: 100 },
        { name: 'SQL & Bases de données', score: 90, maxScore: 100 },
        { name: 'Python (Pandas/NumPy)', score: 88, maxScore: 100 },
      ],
    },
    status: 'completed',
  },
  {
    id: 'TEST-004',
    candidateId: 'CAND-009',
    testType: 'technical_bachelor',
    testName: 'Test technique Bachelor Info',
    platform: 'moodle',
    scheduledFor: daysFromNow(2),
    status: 'scheduled',
  },
  {
    id: 'TEST-005',
    candidateId: 'CAND-016',
    testType: 'technical_bachelor',
    testName: 'Test technique Bachelor Info',
    platform: 'moodle',
    score: 42,
    maxScore: 100,
    startedAt: `${daysAgo(8)}T09:00:00`,
    completedAt: `${daysAgo(8)}T10:30:00`,
    duration: 90,
    details: {
      sections: [
        { name: 'Logique & Algorithmique', score: 38, maxScore: 100 },
        { name: 'Programmation (Python)', score: 45, maxScore: 100 },
        { name: 'Anglais technique', score: 44, maxScore: 100 },
      ],
    },
    status: 'completed',
  },
];

// Campagnes d'admission
export const mockCampaigns = [
  {
    id: 'CAMP-001',
    name: 'Rentrée Janvier 2025',
    promotionId: 'PROMO-2025-JAN',
    processTemplateId: 'PROC-BACHELOR',
    startDate: '2024-10-01',
    endDate: '2024-12-31',
    targetStudents: 60,
    status: 'active',
    currentStudents: 42,
    stages: {
      lead: 8,
      contacted: 6,
      qualified: 5,
      pre_registered: 2,
      test_scheduled: 1,
      test_completed: 4,
      interview_scheduled: 1,
      interviewed: 2,
      accepted: 3,
      enrolled: 10,
      rejected: 2,
      withdrawn: 1,
    },
    createdAt: '2024-10-01',
  },
  {
    id: 'CAMP-002',
    name: 'Rentrée Septembre 2025 - MSc',
    promotionId: 'PROMO-2025-SEP-MSC',
    processTemplateId: 'PROC-MSC',
    startDate: '2024-11-01',
    endDate: '2025-08-31',
    targetStudents: 30,
    status: 'active',
    currentStudents: 8,
    stages: {
      lead: 2,
      contacted: 2,
      qualified: 3,
      pre_registered: 1,
      test_scheduled: 0,
      test_completed: 2,
      interview_scheduled: 1,
      interviewed: 1,
      accepted: 1,
      enrolled: 2,
      rejected: 0,
      withdrawn: 1,
    },
    createdAt: '2024-11-01',
  },
];

// Processus d'admission (templates)
export const mockAdmissionProcesses = [
  {
    id: 'PROC-BACHELOR',
    name: 'Processus Bachelor',
    description: 'Processus standard pour admissions Bachelor Info',
    targetPrograms: ['bachelor_info'],
    stages: [
      {
        id: 'lead',
        label: 'Lead',
        duration: 3,
        required: true,
        automatedActions: [],
      },
      {
        id: 'contacted',
        label: 'Contacté',
        duration: 7,
        required: true,
        automatedActions: [],
      },
      {
        id: 'qualified',
        label: 'Qualifié',
        duration: 7,
        required: true,
        automatedActions: [],
      },
      {
        id: 'pre_registered',
        label: 'Préinscrit',
        duration: 14,
        required: true,
        automatedActions: [
          {
            id: 'ACT-001',
            type: 'send_whatsapp',
            templateId: 'TPL-AUTO-WA-001',
            delay: 0, // Minutes (0 = immédiat)
            enabled: true,
            description: 'Confirmation préinscription WhatsApp',
          },
          {
            id: 'ACT-002',
            type: 'send_email',
            templateId: 'TPL-AUTO-EMAIL-001',
            delay: 0,
            enabled: true,
            description: 'Confirmation préinscription Email',
          },
        ],
      },
      {
        id: 'test_scheduled',
        label: 'Test programmé',
        duration: 7,
        required: true,
        automatedActions: [],
      },
      {
        id: 'test_completed',
        label: 'Test effectué',
        duration: 3,
        required: true,
        automatedActions: [],
      },
      {
        id: 'interview_scheduled',
        label: 'Entretien programmé',
        duration: 7,
        required: false,
        automatedActions: [],
      },
      {
        id: 'interviewed',
        label: 'Entretien passé',
        duration: 3,
        required: false,
        automatedActions: [],
      },
      {
        id: 'accepted',
        label: 'Accepté',
        duration: 14,
        required: true,
        automatedActions: [],
      },
      {
        id: 'enrolled',
        label: 'Inscrit',
        duration: 0,
        required: true,
        automatedActions: [],
      },
    ],
    requiredDocuments: ['CV', 'Diplôme Bac', 'Photo', 'Pièce identité'],
    minimumTestScore: 50,
    active: true,
    createdAt: '2024-09-01',
  },
  {
    id: 'PROC-MSC',
    name: 'Processus MSc',
    description: 'Processus pour admissions Master (AI, Data, Cybersecurity)',
    targetPrograms: ['msc_ai', 'msc_data', 'msc_cybersecurity'],
    stages: [
      {
        id: 'lead',
        label: 'Lead',
        duration: 3,
        required: true,
        automatedActions: [],
      },
      {
        id: 'contacted',
        label: 'Contacté',
        duration: 5,
        required: true,
        automatedActions: [],
      },
      {
        id: 'qualified',
        label: 'Qualifié',
        duration: 5,
        required: true,
        automatedActions: [],
      },
      {
        id: 'pre_registered',
        label: 'Préinscrit',
        duration: 10,
        required: true,
        automatedActions: [
          {
            id: 'ACT-MSC-001',
            type: 'send_whatsapp',
            templateId: 'TPL-AUTO-WA-001',
            delay: 0,
            enabled: true,
            description: 'Confirmation préinscription WhatsApp',
          },
          {
            id: 'ACT-MSC-002',
            type: 'send_email',
            templateId: 'TPL-AUTO-EMAIL-001',
            delay: 0,
            enabled: true,
            description: 'Confirmation préinscription Email',
          },
        ],
      },
      {
        id: 'test_scheduled',
        label: 'Test programmé',
        duration: 7,
        required: true,
        automatedActions: [],
      },
      {
        id: 'test_completed',
        label: 'Test effectué',
        duration: 3,
        required: true,
        automatedActions: [],
      },
      {
        id: 'interview_scheduled',
        label: 'Entretien programmé',
        duration: 5,
        required: true,
        automatedActions: [],
      },
      {
        id: 'interviewed',
        label: 'Entretien passé',
        duration: 3,
        required: true,
        automatedActions: [],
      },
      {
        id: 'accepted',
        label: 'Accepté',
        duration: 10,
        required: true,
        automatedActions: [],
      },
      {
        id: 'enrolled',
        label: 'Inscrit',
        duration: 0,
        required: true,
        automatedActions: [],
      },
    ],
    requiredDocuments: ['CV', 'Licence/Master 1', 'Lettre motivation', 'Photo', 'Pièce identité'],
    minimumTestScore: 60,
    active: true,
    createdAt: '2024-09-01',
  },
];

// Interactions (historique des communications)
export const mockInteractions = [
  {
    id: 'INT-001',
    candidateId: 'CAND-003',
    type: 'phone_call',
    direction: 'outbound',
    subject: 'Premier contact téléphonique',
    notes: 'Appelée pour confirmer réception de sa candidature. Très motivée, souhaite plus d\'infos sur le programme. A promis d\'envoyer son CV sous 48h.',
    performedBy: 'admin@epitech.ci',
    performedAt: hoursAgo(72),
  },
  {
    id: 'INT-002',
    candidateId: 'CAND-013',
    type: 'email',
    direction: 'outbound',
    subject: 'Confirmation entretien',
    notes: 'Email de confirmation pour l\'entretien du 14/12 à 10h. Détails envoyés (lieu, documents à apporter).',
    performedBy: 'admin@epitech.ci',
    performedAt: hoursAgo(96),
  },
  {
    id: 'INT-003',
    candidateId: 'CAND-007',
    type: 'whatsapp',
    direction: 'outbound',
    subject: 'Relance test en attente',
    notes: 'Message WhatsApp de relance pour le test technique. Candidate a répondu qu\'elle était en déplacement et fera le test la semaine prochaine.',
    performedBy: 'admin@epitech.ci',
    performedAt: hoursAgo(24),
  },
  {
    id: 'INT-004',
    candidateId: 'CAND-014',
    type: 'email',
    direction: 'outbound',
    subject: 'Lettre d\'admission',
    notes: 'Envoi de la lettre d\'admission officielle + instructions pour finaliser l\'inscription (contrat, paiement).',
    performedBy: 'admin@epitech.ci',
    performedAt: hoursAgo(72),
  },
  {
    id: 'INT-005',
    candidateId: 'CAND-016',
    type: 'email',
    direction: 'outbound',
    subject: 'Notification refus',
    notes: 'Email de refus suite au score test insuffisant. Recommandations et encouragements à se représenter l\'année prochaine.',
    performedBy: 'admin@epitech.ci',
    performedAt: hoursAgo(120),
  },
  {
    id: 'INT-006',
    candidateId: 'CAND-008',
    type: 'whatsapp',
    direction: 'outbound',
    subject: 'Relance test - 2ème rappel',
    notes: '2ème relance WhatsApp pour le test. Préinscrit depuis 12 jours sans faire le test. Message vu mais pas de réponse.',
    performedBy: 'admin@epitech.ci',
    performedAt: hoursAgo(48),
  },
];

// Statistiques globales
export const mockAdmissionStats = {
  totalCandidates: 20,
  activeCandidates: 18, // Excluant rejected et withdrawn
  conversionRate: 50, // % de leads convertis en enrolled
  averageTestScore: 74,
  averageProcessingTime: 18, // jours
  byStatus: {
    lead: 2,
    contacted: 3,
    qualified: 3,
    pre_registered: 2,
    test_scheduled: 1,
    test_completed: 3,
    interview_scheduled: 1,
    interviewed: 1,
    accepted: 1,
    enrolled: 1,
    rejected: 1,
    withdrawn: 1,
  },
  byProgram: {
    bachelor_info: 12,
    msc_ai: 2,
    msc_data: 3,
    msc_cybersecurity: 3,
  },
  bySource: {
    website: 5,
    linkedin: 4,
    facebook: 3,
    jpo: 4,
    referral: 3,
    google: 1,
  },
  upcomingAppointments: 7,
  pendingTests: 1,
  pendingInterviews: 2,
};

// Inscriptions en cours
export const mockEnrollments = [
  // Inscription complétée (100%)
  {
    id: 'ENR-001',
    candidateId: 'CAND-015',
    firstName: 'Estelle',
    lastName: 'ASSI',
    email: 'estelle.assi@gmail.com',
    program: 'bachelor_info',
    status: 'completed',
    progressPercentage: 100,
    currentStep: 5,
    startedAt: `${daysAgo(10)}T10:00:00`,
    lastSavedAt: `${daysAgo(2)}T16:30:00`,
    completedAt: `${daysAgo(2)}T16:30:00`,
    completedSteps: [1, 2, 3, 4, 5],
    documents: {
      id_card: { fileName: 'cni_estelle.pdf', uploadedAt: daysAgo(8) },
      photo: { fileName: 'photo_estelle.jpg', uploadedAt: daysAgo(8) },
      birth_certificate: { fileName: 'acte_naissance.pdf', uploadedAt: daysAgo(8) },
      diploma: { fileName: 'releve_bac.pdf', uploadedAt: daysAgo(7) },
    },
    paymentPlan: 'installments',
  },

  // En cours - Étape 3 (60%) - À jour
  {
    id: 'ENR-002',
    candidateId: 'CAND-014',
    firstName: 'Didier',
    lastName: 'ZAKPA',
    email: 'didier.zakpa@epitech.com',
    program: 'msc_cybersecurity',
    status: 'in_progress',
    progressPercentage: 60,
    currentStep: 3,
    startedAt: `${daysAgo(3)}T14:00:00`,
    lastSavedAt: hoursAgo(12),
    completedSteps: [1, 2],
    documents: {
      id_card: { fileName: 'passeport_didier.pdf', uploadedAt: daysAgo(2) },
      photo: { fileName: 'photo_didier.jpg', uploadedAt: daysAgo(2) },
    },
  },

  // En cours - Étape 2 (40%) - À RISQUE (>48h sans activité)
  {
    id: 'ENR-003',
    candidateId: 'CAND-013',
    firstName: 'Mariam',
    lastName: 'COULIBALY',
    email: 'mariam.c@gmail.com',
    program: 'bachelor_info',
    status: 'in_progress',
    progressPercentage: 40,
    currentStep: 2,
    startedAt: `${daysAgo(7)}T09:00:00`,
    lastSavedAt: hoursAgo(72), // 3 jours sans activité
    completedSteps: [1],
  },

  // En cours - Étape 4 (80%) - À RISQUE
  {
    id: 'ENR-004',
    candidateId: 'CAND-012',
    firstName: 'Serge',
    lastName: 'BEUGRE',
    email: 'serge.beugre@outlook.com',
    program: 'msc_data',
    status: 'in_progress',
    progressPercentage: 80,
    currentStep: 4,
    startedAt: `${daysAgo(5)}T11:00:00`,
    lastSavedAt: hoursAgo(60), // 2.5 jours sans activité
    completedSteps: [1, 2, 3],
    documents: {
      id_card: { fileName: 'cni_serge.pdf', uploadedAt: daysAgo(4) },
      photo: { fileName: 'photo_serge.jpg', uploadedAt: daysAgo(4) },
      birth_certificate: { fileName: 'acte_serge.pdf', uploadedAt: daysAgo(3) },
      diploma: { fileName: 'licence_serge.pdf', uploadedAt: daysAgo(3) },
    },
  },

  // En cours - Étape 1 (20%)
  {
    id: 'ENR-005',
    candidateId: 'CAND-011',
    firstName: 'Clarisse',
    lastName: 'OUATTARA',
    email: 'clarisse.o@gmail.com',
    program: 'msc_ai',
    status: 'in_progress',
    progressPercentage: 20,
    currentStep: 1,
    startedAt: `${daysAgo(1)}T15:30:00`,
    lastSavedAt: hoursAgo(6),
    completedSteps: [],
  },
];

// Abandons d'inscription
export const mockEnrollmentAbandonments = [
  // Abandon étape 3 - Documents manquants
  {
    id: 'ABD-001',
    candidateId: 'CAND-010',
    candidateName: 'Yves BAMBA',
    email: 'yves.bamba@epitech.com',
    program: 'bachelor_info',
    abandonedAt: `${daysAgo(4)}T11:45:00`,
    currentStep: 3,
    progressPercentage: 60,
    reason: 'missing_documents',
    details: 'Ne trouve pas son acte de naissance',
    timeSpent: 35, // minutes
    completedSteps: [1, 2],
    startedAt: `${daysAgo(4)}T11:10:00`,
  },

  // Abandon étape 4 - Problème paiement
  {
    id: 'ABD-002',
    candidateId: 'CAND-006',
    candidateName: 'Ibrahim TOURE',
    email: 'ibrahim.toure@epitech.com',
    program: 'msc_data',
    abandonedAt: `${daysAgo(6)}T16:20:00`,
    currentStep: 4,
    progressPercentage: 80,
    reason: 'payment_issue',
    details: 'Souhaite discuter d\'un plan de paiement personnalisé',
    timeSpent: 48,
    completedSteps: [1, 2, 3],
    startedAt: `${daysAgo(6)}T15:32:00`,
  },

  // Abandon étape 1 - Formulaire trop complexe
  {
    id: 'ABD-003',
    candidateId: 'CAND-005',
    candidateName: 'Fatoumata TRAORE',
    email: 'ftraore@gmail.com',
    program: 'bachelor_info',
    abandonedAt: `${daysAgo(8)}T14:10:00`,
    currentStep: 1,
    progressPercentage: 20,
    reason: 'too_complex',
    details: 'Trop de champs à remplir',
    timeSpent: 12,
    completedSteps: [],
    startedAt: `${daysAgo(8)}T13:58:00`,
  },

  // Abandon étape 2 - Accepté ailleurs
  {
    id: 'ABD-004',
    candidateId: 'CAND-004',
    candidateName: 'Sébastien KOFFI',
    email: 'sebastien.k@gmail.com',
    program: 'msc_ai',
    abandonedAt: `${daysAgo(9)}T10:05:00`,
    currentStep: 2,
    progressPercentage: 40,
    reason: 'accepted_elsewhere',
    details: 'A reçu une admission dans une université française',
    timeSpent: 25,
    completedSteps: [1],
    startedAt: `${daysAgo(9)}T09:40:00`,
  },

  // Abandon étape 3 - Problème technique
  {
    id: 'ABD-005',
    candidateId: 'CAND-003',
    candidateName: 'Marie KOUASSI',
    email: 'marie.kouassi@yahoo.fr',
    program: 'bachelor_info',
    abandonedAt: `${daysAgo(11)}T17:30:00`,
    currentStep: 3,
    progressPercentage: 60,
    reason: 'technical_issue',
    details: 'Upload de documents ne fonctionne pas',
    timeSpent: 42,
    completedSteps: [1, 2],
    startedAt: `${daysAgo(11)}T16:48:00`,
  },

  // Abandon étape 4 - Difficultés financières
  {
    id: 'ABD-006',
    candidateId: 'CAND-002',
    candidateName: 'Kouadio YAO',
    email: 'k.yao@outlook.com',
    program: 'msc_cybersecurity',
    abandonedAt: `${daysAgo(13)}T12:15:00`,
    currentStep: 4,
    progressPercentage: 80,
    reason: 'financial_difficulty',
    details: 'Frais de scolarité trop élevés',
    timeSpent: 55,
    completedSteps: [1, 2, 3],
    startedAt: `${daysAgo(13)}T11:20:00`,
  },
];

// ===== MESSAGE TEMPLATES =====
// Templates de messages WhatsApp et Email pour la communication avec les candidats

// ===== ENROLLMENT DEADLINES CONFIGURATION =====
// Configuration des délais par étape (configurable par programme)
export const mockEnrollmentDeadlines = {
  default: {
    formCompletion: 48, // heures pour remplir le formulaire
    firstPayment: 10, // jours pour effectuer le paiement
    documentUpload: 7, // jours pour uploader documents
  },
  bachelor_info: {
    formCompletion: 48,
    firstPayment: 10,
    documentUpload: 7,
  },
  msc_cybersecurity: {
    formCompletion: 72, // Plus de temps pour MSc
    firstPayment: 14,
    documentUpload: 10,
  },
};

// ===== FIRST PAYMENT TRACKING =====
// Suivi des paiements de première tranche
export const mockFirstPayments = [
  // Paiement complété à temps
  {
    id: 'PAY-001',
    enrollmentId: 'ENR-001',
    candidateId: 'CAND-015',
    candidateName: 'Estelle ASSI',
    program: 'bachelor_info',
    amount: 500000, // 500k CFA (première tranche)
    totalAmount: 2000000, // Total frais scolarité
    status: 'completed',
    dueDate: daysAgo(5),
    paidAt: daysAgo(7),
    paymentMethod: 'mobile_money',
    reference: 'MTN-20251209-001',
    notes: 'Paiement Mobile Money MTN. Reçu envoyé par email.',
  },
  // Paiement en attente - Deadline dans 3 jours
  {
    id: 'PAY-002',
    enrollmentId: 'ENR-002',
    candidateId: 'CAND-011',
    candidateName: 'Didier ZAKPA',
    program: 'msc_cybersecurity',
    amount: 750000,
    totalAmount: 3000000,
    status: 'pending',
    dueDate: daysFromNow(3),
    remindersSent: 1,
    lastReminderAt: daysAgo(1),
    notes: 'Relance envoyée il y a 1 jour. En attente de paiement.',
  },
  // Paiement en retard - Deadline dépassée depuis 2 jours
  {
    id: 'PAY-003',
    enrollmentId: 'ENR-003',
    candidateId: 'CAND-013',
    candidateName: 'Mariam COULIBALY',
    program: 'bachelor_info',
    amount: 500000,
    totalAmount: 2000000,
    status: 'overdue',
    dueDate: daysAgo(2),
    remindersSent: 3,
    lastReminderAt: hoursAgo(12),
    notes: 'Dépassement de deadline. Appel téléphonique effectué ce matin. Candidate promet de payer demain.',
    escalated: true,
    escalatedAt: daysAgo(1),
  },
  // Paiement partiel - A payé 250k sur 500k
  {
    id: 'PAY-004',
    enrollmentId: 'ENR-004',
    candidateId: 'CAND-012',
    candidateName: 'Serge BEUGRE',
    program: 'msc_data',
    amount: 750000,
    totalAmount: 3500000,
    amountPaid: 250000,
    status: 'partial',
    dueDate: daysFromNow(1),
    paidAt: daysAgo(3),
    paymentMethod: 'bank_transfer',
    reference: 'VIR-20251213-004',
    remindersSent: 1,
    lastReminderAt: hoursAgo(24),
    notes: 'Paiement partiel de 250k reçu. Relance pour solde de 500k.',
  },
  // Paiement proche de la deadline (J-1)
  {
    id: 'PAY-005',
    enrollmentId: 'ENR-005',
    candidateId: 'CAND-014',
    candidateName: 'Fatou DIOP',
    program: 'bachelor_info',
    amount: 500000,
    totalAmount: 2000000,
    status: 'pending',
    dueDate: daysFromNow(1), // Demain
    remindersSent: 2,
    lastReminderAt: hoursAgo(6),
    notes: 'Deadline demain. Relance urgente envoyée ce matin.',
    urgent: true,
  },
  // Paiement avec preuve - En attente validation comptabilité
  {
    id: 'PAY-006',
    enrollmentId: 'ENR-006',
    candidateId: 'CAND-010',
    candidateName: 'Jean-Marc BAMBA',
    program: 'bachelor_info',
    amount: 500000,
    totalAmount: 2000000,
    status: 'pending_validation',
    dueDate: daysFromNow(5),
    submittedAt: hoursAgo(4),
    paymentMethod: 'bank_transfer',
    reference: 'VIR-20251216-006',
    paymentProof: {
      fileName: 'recu_virement_bamba.pdf',
      fileUrl: '/uploads/payment_proofs/PAY-006.pdf',
      fileType: 'application/pdf',
      uploadedAt: hoursAgo(4),
    },
    notes: 'Parent a uploadé le reçu de virement. En attente de validation par la comptabilité.',
    accountingValidation: {
      status: 'pending', // pending → validated → rejected
      submittedAt: hoursAgo(4),
      validatedAt: null,
      validatedBy: null,
      validatorName: null,
      rejectionReason: null,
    },
  },
  // Paiement validé par comptabilité
  {
    id: 'PAY-007',
    enrollmentId: 'ENR-007',
    candidateId: 'CAND-003',
    candidateName: 'Marie KOUASSI',
    program: 'bachelor_info',
    amount: 500000,
    totalAmount: 2000000,
    status: 'completed',
    dueDate: daysAgo(1),
    submittedAt: daysAgo(3),
    paidAt: daysAgo(2),
    paymentMethod: 'mobile_money',
    reference: 'ORANGE-20251214-007',
    paymentProof: {
      fileName: 'recu_orange_money.jpg',
      fileUrl: '/uploads/payment_proofs/PAY-007.jpg',
      fileType: 'image/jpeg',
      uploadedAt: daysAgo(3),
    },
    notes: 'Paiement Orange Money validé par Mme Koné (comptabilité). Confirmation envoyée aux parents.',
    accountingValidation: {
      status: 'validated',
      submittedAt: daysAgo(3),
      validatedAt: daysAgo(2),
      validatedBy: 'USER-COMPTA-001',
      validatorName: 'Mme Koné (Comptabilité)',
      rejectionReason: null,
    },
    parentConfirmationSent: true,
    parentConfirmationSentAt: daysAgo(2),
  },
  // Paiement direct à la comptabilité (parent bypass) - Notification admissions
  {
    id: 'PAY-008',
    enrollmentId: 'ENR-008',
    candidateId: 'CAND-009',
    candidateName: 'Abdoulaye SANOGO',
    program: 'msc_cybersecurity',
    amount: 750000,
    totalAmount: 3000000,
    status: 'completed',
    dueDate: daysFromNow(2),
    submittedAt: hoursAgo(8),
    paidAt: hoursAgo(2),
    paymentMethod: 'cash',
    reference: 'CASH-20251216-008',
    paymentProof: {
      fileName: 'recu_cash_sanogo.pdf',
      fileUrl: '/uploads/payment_proofs/PAY-008.pdf',
      fileType: 'application/pdf',
      uploadedAt: hoursAgo(2),
    },
    notes: 'Paiement en espèces reçu directement par la comptabilité. Parent ne l\'avait pas signalé à l\'admission.',
    accountingValidation: {
      status: 'validated',
      submittedAt: hoursAgo(8),
      validatedAt: hoursAgo(2),
      validatedBy: 'USER-COMPTA-001',
      validatorName: 'Mme Koné (Comptabilité)',
      rejectionReason: null,
    },
    directToAccounting: true, // Parent a payé directement la compta sans passer par admissions
    admissionsNotified: true,
    admissionsNotifiedAt: hoursAgo(2),
    parentConfirmationSent: true,
    parentConfirmationSentAt: hoursAgo(2),
  },
  // Preuve rejetée par comptabilité (reçu invalide)
  {
    id: 'PAY-009',
    enrollmentId: 'ENR-009',
    candidateId: 'CAND-008',
    candidateName: 'Mohamed SANGARE',
    program: 'bachelor_info',
    amount: 500000,
    totalAmount: 2000000,
    status: 'pending',
    dueDate: daysFromNow(4),
    submittedAt: daysAgo(1),
    paymentMethod: 'bank_transfer',
    reference: 'VIR-INVALIDE-009',
    paymentProof: {
      fileName: 'recu_sangare_flou.jpg',
      fileUrl: '/uploads/payment_proofs/PAY-009.jpg',
      fileType: 'image/jpeg',
      uploadedAt: daysAgo(1),
    },
    notes: 'Reçu rejeté par comptabilité (illisible). Parent contacté pour renvoyer un nouveau reçu.',
    accountingValidation: {
      status: 'rejected',
      submittedAt: daysAgo(1),
      validatedAt: hoursAgo(12),
      validatedBy: 'USER-COMPTA-001',
      validatorName: 'Mme Koné (Comptabilité)',
      rejectionReason: 'Reçu illisible. Photo floue. Merci de fournir un document plus clair ou le reçu original.',
    },
    remindersSent: 1,
    lastReminderAt: hoursAgo(12),
  },
];

// ===== ENROLLMENT ALERTS =====
// Alertes automatiques pour deadlines et paiements
export const mockEnrollmentAlerts = [
  {
    id: 'ALERT-001',
    type: 'form_deadline',
    severity: 'warning',
    enrollmentId: 'ENR-003',
    candidateName: 'Mariam COULIBALY',
    message: 'Formulaire incomplet depuis 7 jours (deadline 48h dépassée)',
    createdAt: hoursAgo(72),
    dueDate: daysAgo(5),
    actionRequired: 'Relance urgente - Formulaire bloqué à l\'étape 2',
  },
  {
    id: 'ALERT-002',
    type: 'payment_overdue',
    severity: 'critical',
    enrollmentId: 'ENR-003',
    paymentId: 'PAY-003',
    candidateName: 'Mariam COULIBALY',
    amount: 500000,
    message: 'Paiement en retard de 2 jours (500,000 CFA)',
    createdAt: daysAgo(2),
    dueDate: daysAgo(2),
    actionRequired: 'Appel téléphonique + email de relance',
  },
  {
    id: 'ALERT-003',
    type: 'payment_due_soon',
    severity: 'info',
    enrollmentId: 'ENR-005',
    paymentId: 'PAY-005',
    candidateName: 'Fatou DIOP',
    amount: 500000,
    message: 'Paiement dû demain (500,000 CFA)',
    createdAt: hoursAgo(6),
    dueDate: daysFromNow(1),
    actionRequired: 'Envoyer rappel avant deadline',
  },
  {
    id: 'ALERT-004',
    type: 'payment_partial',
    severity: 'warning',
    enrollmentId: 'ENR-004',
    paymentId: 'PAY-004',
    candidateName: 'Serge BEUGRE',
    amount: 500000, // Restant à payer
    message: 'Paiement partiel - Reste 500,000 CFA sur 750,000 CFA',
    createdAt: daysAgo(3),
    dueDate: daysFromNow(1),
    actionRequired: 'Confirmer réception du solde',
  },
];

// ===== SOCIAL CHANNELS CONFIG =====
export const mockSocialChannels = {
  whatsapp: {
    name: 'WhatsApp Community',
    url: 'https://chat.whatsapp.com/EpitechAfricaAbidjan',
    icon: '💬',
  },
  facebook: {
    name: 'Facebook',
    url: 'https://facebook.com/EpitechAfricaAbidjan',
    icon: '📘',
  },
  instagram: {
    name: 'Instagram',
    url: 'https://instagram.com/epitech_africa_abidjan',
    icon: '📸',
  },
  linkedin: {
    name: 'LinkedIn',
    url: 'https://linkedin.com/school/epitech-africa',
    icon: '💼',
  },
  youtube: {
    name: 'YouTube',
    url: 'https://youtube.com/@EpitechAfrica',
    icon: '📹',
  },
};

// ===== MESSAGE TEMPLATES =====
export const mockMessageTemplates = [
  // ===== WHATSAPP TEMPLATES =====

  // Messages automatiques
  {
    id: 'TPL-AUTO-WA-001',
    name: '[AUTO] Confirmation préinscription',
    type: 'whatsapp',
    category: 'confirmation',
    message: `Bonjour {firstName} ! 🎉

Merci d'avoir soumis votre candidature à Epitech Africa pour le programme {program}.

✅ Votre dossier a bien été reçu et sera étudié dans les prochaines 48h.

📱 Pour ne rien manquer de nos actualités et rester connecté avec la communauté :
• WhatsApp Community : ${mockSocialChannels.whatsapp.url}
• Instagram : ${mockSocialChannels.instagram.url}
• LinkedIn : ${mockSocialChannels.linkedin.url}

Nous vous recontacterons très bientôt !

L'équipe Epitech Africa Abidjan`,
    createdAt: daysAgo(60),
    isAutomated: true,
    automatedTrigger: 'pre_registered',
  },
  {
    id: 'TPL-AUTO-EMAIL-001',
    name: '[AUTO] Confirmation préinscription',
    type: 'email',
    category: 'confirmation',
    subject: '✅ Votre candidature à Epitech Africa est bien reçue',
    message: `Bonjour {firstName} {lastName},

Nous vous confirmons la bonne réception de votre candidature au programme {program} à Epitech Africa Abidjan.

📋 Prochaines étapes :
1. Notre équipe va étudier votre dossier dans les 48h
2. Vous recevrez un email avec le lien du test technique
3. Un entretien sera programmé si votre test est validé

📱 Restez connecté avec nous :
• Facebook : ${mockSocialChannels.facebook.url}
• Instagram : ${mockSocialChannels.instagram.url}
• LinkedIn : ${mockSocialChannels.linkedin.url}
• YouTube : ${mockSocialChannels.youtube.url}

N'hésitez pas à nous contacter si vous avez des questions.

Cordialement,
L'équipe Admissions
Epitech Africa Abidjan

📧 admissions@epitech-africa.com
📞 +225 XX XX XX XX XX`,
    createdAt: daysAgo(60),
    isAutomated: true,
    automatedTrigger: 'pre_registered',
  },

  // Relances
  {
    id: 'TPL-WA-001',
    name: 'Relance - Test en attente',
    type: 'whatsapp',
    category: 'relance',
    message: `Bonjour {firstName},

Nous avons bien reçu votre préinscription à Epitech Africa pour la formation {program}.

Pour finaliser votre dossier, nous vous invitons à compléter les tests d'admission dès que possible.

Besoin d'aide ? N'hésitez pas à nous contacter.

L'équipe Epitech Africa`,
    createdAt: daysAgo(30),
    updatedAt: daysAgo(30),
  },
  {
    id: 'TPL-WA-002',
    name: 'Relance - Dossier incomplet',
    type: 'whatsapp',
    category: 'relance',
    message: `Bonjour {firstName},

Votre candidature pour {program} est en cours de traitement.

Cependant, il nous manque quelques documents pour finaliser votre dossier.

Pouvez-vous nous les transmettre rapidement ?

Merci,
L'équipe Epitech Africa`,
    createdAt: daysAgo(25),
    updatedAt: daysAgo(25),
  },

  // Invitations
  {
    id: 'TPL-WA-003',
    name: 'Invitation - Entretien',
    type: 'whatsapp',
    category: 'invitation',
    message: `Bonjour {firstName},

Félicitations ! Vous avez validé les tests d'admission pour {program}.

Nous souhaitons vous rencontrer pour un entretien. Quand seriez-vous disponible cette semaine ?

L'équipe Epitech Africa`,
    createdAt: daysAgo(28),
    updatedAt: daysAgo(28),
  },
  {
    id: 'TPL-WA-004',
    name: 'Invitation - JPO (Journée Portes Ouvertes)',
    type: 'whatsapp',
    category: 'invitation',
    message: `Bonjour {firstName},

🎓 Epitech Africa organise une Journée Portes Ouvertes le {date} à {time}.

Venez découvrir nos programmes, rencontrer l'équipe pédagogique et visiter le campus !

📍 Lieu : {location}

Confirmez-nous votre présence en répondant à ce message.

À bientôt !
L'équipe Epitech Africa`,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(15),
  },

  // Confirmations
  {
    id: 'TPL-WA-005',
    name: 'Confirmation - Rendez-vous',
    type: 'whatsapp',
    category: 'confirmation',
    message: `Bonjour {firstName},

✅ Votre entretien d'admission est confirmé :

📅 Date : {date}
🕐 Heure : {time}
📍 Lieu : {location}

Merci de confirmer votre présence en répondant à ce message.

À bientôt !
L'équipe Epitech Africa`,
    createdAt: daysAgo(26),
    updatedAt: daysAgo(26),
  },

  // Documents
  {
    id: 'TPL-WA-006',
    name: 'Document - Envoi par email',
    type: 'whatsapp',
    category: 'document',
    message: `Bonjour {firstName},

📎 Nous vous avons envoyé par email les documents concernant votre candidature pour {program}.

Veuillez vérifier vos emails (y compris les spams) et nous confirmer bonne réception.

Si vous ne les recevez pas, répondez à ce message.

L'équipe Epitech Africa`,
    createdAt: daysAgo(22),
    updatedAt: daysAgo(22),
  },

  // Notifications
  {
    id: 'TPL-WA-007',
    name: 'Notification - Email important',
    type: 'whatsapp',
    category: 'notification',
    message: `Bonjour {firstName},

📧 Un email important vous a été envoyé concernant votre candidature pour {program}.

Merci de le consulter et d'y répondre dès que possible.

Si vous ne l'avez pas reçu, vérifiez vos spams ou répondez à ce message.

L'équipe Epitech Africa`,
    createdAt: daysAgo(24),
    updatedAt: daysAgo(24),
  },

  // Paiements
  {
    id: 'TPL-WA-008',
    name: 'Paiement - Rappel échéance',
    type: 'whatsapp',
    category: 'paiement',
    message: `Bonjour {firstName},

Ce message pour vous rappeler l'échéance de paiement de vos frais de formation {program}.

💰 Montant restant : [à préciser]
📅 Date limite : {date}

Pour toute question sur les modalités de paiement, n'hésitez pas à nous contacter.

L'équipe Epitech Africa`,
    createdAt: daysAgo(18),
    updatedAt: daysAgo(18),
  },

  // Bienvenue
  {
    id: 'TPL-WA-009',
    name: 'Bienvenue - Inscription validée',
    type: 'whatsapp',
    category: 'bienvenue',
    message: `🎉 Félicitations {firstName} !

Votre inscription à Epitech Africa est confirmée pour la formation {program}.

Les prochaines étapes vous seront communiquées par email dans les prochains jours.

Bienvenue dans la famille Epitech Africa ! 🎓

L'équipe Epitech Africa`,
    createdAt: daysAgo(27),
    updatedAt: daysAgo(27),
  },

  // Personnalisé
  {
    id: 'TPL-WA-010',
    name: 'Message personnalisé vierge',
    type: 'whatsapp',
    category: 'custom',
    message: `Bonjour {firstName},

`,
    createdAt: daysAgo(30),
    updatedAt: daysAgo(30),
  },

  // ===== EMAIL TEMPLATES =====

  // Relances
  {
    id: 'TPL-EM-001',
    name: 'Email - Relance test en attente',
    type: 'email',
    category: 'relance',
    subject: 'Finalisez votre candidature - Tests d\'admission Epitech Africa',
    message: `Bonjour {firstName},

Nous espérons que vous allez bien.

Nous avons bien reçu votre préinscription à Epitech Africa pour la formation {program}. Cependant, nous constatons que vous n'avez pas encore complété les tests d'admission.

Ces tests sont une étape essentielle du processus d'admission et nous permettent d'évaluer vos compétences et votre motivation.

Pour accéder aux tests, veuillez cliquer sur le lien suivant :
[Lien vers les tests]

Informations importantes :
• Durée estimée : 2-3 heures
• Date limite : [à préciser]
• Matériel requis : Ordinateur avec connexion internet stable

Besoin d'aide ou de reporter votre session de tests ? N'hésitez pas à nous contacter directement.

Nous restons à votre disposition pour toute question.

Cordialement,
L'équipe Admissions
Epitech Africa

---
📧 admissions@epitech.ci
📱 +225 XX XX XX XX XX
🌐 www.epitech.ci`,
    createdAt: daysAgo(29),
    updatedAt: daysAgo(29),
  },
  {
    id: 'TPL-EM-002',
    name: 'Email - Relance documents manquants',
    type: 'email',
    category: 'relance',
    subject: 'Documents requis pour votre dossier d\'admission',
    message: `Bonjour {firstName},

Nous vous remercions pour votre candidature au programme {program} à Epitech Africa.

Votre dossier est actuellement en cours de traitement, mais il nous manque quelques documents obligatoires pour pouvoir le finaliser :

Documents requis :
• [Document 1]
• [Document 2]
• [Document 3]

Vous pouvez nous transmettre ces documents directement via votre espace candidat ou par email en réponse à ce message.

💡 Besoin d'aide pour obtenir ces documents ?
Notre équipe est disponible pour vous accompagner et répondre à vos questions.

Nous vous invitons à compléter votre dossier avant le {date} afin de ne pas retarder le traitement de votre candidature.

Cordialement,
L'équipe Admissions
Epitech Africa

---
📧 admissions@epitech.ci
📱 +225 XX XX XX XX XX`,
    createdAt: daysAgo(24),
    updatedAt: daysAgo(24),
  },

  // Confirmations
  {
    id: 'TPL-EM-003',
    name: 'Email - Confirmation entretien',
    type: 'email',
    category: 'confirmation',
    subject: 'Confirmation de votre entretien d\'admission - Epitech Africa',
    message: `Bonjour {firstName},

Félicitations ! Vous avez réussi les tests d'admission pour le programme {program}.

Nous avons le plaisir de vous confirmer votre entretien d'admission avec notre équipe pédagogique :

📅 Date : {date}
🕐 Heure : {time}
📍 Lieu : {location}
⏱️ Durée estimée : 30-45 minutes

Déroulement de l'entretien :
1. Présentation de votre parcours et motivation
2. Discussion sur vos objectifs professionnels
3. Questions/réponses sur le programme et l'école
4. Visite du campus (si entretien en présentiel)

Documents à apporter :
• Pièce d'identité
• CV
• Relevés de notes
• [Autres documents si nécessaire]

⚠️ Important : Merci de nous confirmer votre présence en répondant à cet email.

En cas d'empêchement, n'hésitez pas à nous contacter pour reprogrammer votre entretien.

Nous avons hâte de vous rencontrer !

Cordialement,
L'équipe Admissions
Epitech Africa

---
📧 admissions@epitech.ci
📱 +225 XX XX XX XX XX
🌐 www.epitech.ci`,
    createdAt: daysAgo(27),
    updatedAt: daysAgo(27),
  },
  {
    id: 'TPL-EM-004',
    name: 'Email - Confirmation inscription',
    type: 'email',
    category: 'confirmation',
    subject: '🎉 Bienvenue à Epitech Africa - Inscription confirmée',
    message: `Bonjour {firstName},

Félicitations et bienvenue dans la famille Epitech Africa ! 🎓

Nous avons le plaisir de vous confirmer votre inscription au programme {program}.

Votre parcours chez Epitech Africa commence maintenant. Voici les prochaines étapes :

📋 Prochaines étapes :
1. Finalisation administrative (si documents manquants)
2. Paiement des frais de scolarité (plan personnalisé disponible)
3. Accès à la plateforme pédagogique
4. Réunion de pré-rentrée : [date à confirmer]
5. Rentrée officielle : [date à confirmer]

📚 Informations pratiques :
• Programme : {program}
• Durée : [à préciser]
• Campus : Epitech Africa - Abidjan
• Promotion : [année]

Vous recevrez prochainement :
• Votre contrat de formation à signer
• Les informations de connexion à votre espace étudiant
• Le calendrier détaillé de la rentrée
• Les informations pratiques (logement, transport, etc.)

💡 Questions fréquentes :
Consultez notre FAQ sur www.epitech.ci/faq ou contactez-nous directement.

Nous sommes impatients de vous accueillir sur le campus et de vous accompagner dans votre réussite !

Bienvenue à bord ! 🚀

L'équipe Epitech Africa

---
📧 contact@epitech.ci
📱 +225 XX XX XX XX XX
🌐 www.epitech.ci
📍 [Adresse du campus]`,
    createdAt: daysAgo(21),
    updatedAt: daysAgo(21),
  },

  // Invitations
  {
    id: 'TPL-EM-005',
    name: 'Email - Invitation JPO',
    type: 'email',
    category: 'invitation',
    subject: '🎓 Invitation - Journée Portes Ouvertes Epitech Africa',
    message: `Bonjour {firstName},

Epitech Africa a le plaisir de vous inviter à sa prochaine Journée Portes Ouvertes !

📅 Date : {date}
🕐 Horaire : {time}
📍 Lieu : {location}

Au programme :
• 🏫 Visite guidée du campus et des équipements
• 👨‍🏫 Rencontre avec l'équipe pédagogique
• 🎯 Présentation des programmes (Bachelor, MSc)
• 💼 Témoignages d'étudiants et alumni
• 🍕 Cocktail et networking
• 💬 Session Q&A : posez toutes vos questions !

Cette journée est l'occasion idéale de :
✓ Découvrir notre méthode pédagogique innovante
✓ Comprendre les débouchés professionnels
✓ Rencontrer la communauté Epitech Africa
✓ Obtenir toutes les informations sur les admissions

👥 Vous pouvez venir accompagné(e) !
N'hésitez pas à inviter vos parents ou amis.

📝 Inscription obligatoire
Merci de confirmer votre présence avant le {date} en cliquant sur le lien suivant :
[Lien d'inscription]

Ou en répondant directement à cet email avec le nombre de personnes qui vous accompagneront.

⚠️ Places limitées - Inscription dans l'ordre d'arrivée

Nous avons hâte de vous accueillir !

L'équipe Epitech Africa

---
📧 events@epitech.ci
📱 +225 XX XX XX XX XX
🌐 www.epitech.ci`,
    createdAt: daysAgo(19),
    updatedAt: daysAgo(14),
  },

  // Notifications
  {
    id: 'TPL-EM-006',
    name: 'Email - Résultats des tests',
    type: 'email',
    category: 'notification',
    subject: 'Vos résultats aux tests d\'admission - Epitech Africa',
    message: `Bonjour {firstName},

Nous vous remercions d'avoir passé les tests d'admission pour le programme {program} à Epitech Africa.

📊 Vos résultats :
• Test technique : [score]
• Test anglais : [score]
• Évaluation globale : [résultat]

[Message personnalisé selon résultat]

Prochaines étapes :
[Selon le résultat : invitation à l'entretien OU encouragement à retenter OU autres options]

💬 Besoin de feedback détaillé ?
Notre équipe pédagogique est disponible pour échanger avec vous sur vos résultats et vous conseiller sur la suite.

N'hésitez pas à prendre rendez-vous : [lien de planification]

Nous restons à votre disposition pour toute question.

Cordialement,
L'équipe Admissions
Epitech Africa

---
📧 admissions@epitech.ci
📱 +225 XX XX XX XX XX`,
    createdAt: daysAgo(23),
    updatedAt: daysAgo(23),
  },

  // Documents
  {
    id: 'TPL-EM-007',
    name: 'Email - Envoi contrat de formation',
    type: 'email',
    category: 'document',
    subject: 'Votre contrat de formation - Epitech Africa',
    message: `Bonjour {firstName},

Suite à votre admission au programme {program}, veuillez trouver ci-joint votre contrat de formation.

📄 Documents joints :
• Contrat de formation Epitech Africa
• Conditions générales
• Règlement intérieur
• Guide de l'étudiant

📝 Procédure de signature :
1. Lisez attentivement l'ensemble des documents
2. Signez le contrat (signature électronique via le lien ci-dessous OU impression et signature manuscrite)
3. Renvoyez-nous le contrat signé avant le {date}

🔗 Signature électronique : [lien DocuSeal]

💡 Points importants à noter :
• Date de début : {date}
• Durée du programme : [à préciser]
• Modalités de paiement : [détails]
• Engagement de l'étudiant : [résumé]

⚠️ Votre place ne sera définitivement réservée qu'après réception du contrat signé et du premier paiement.

Des questions sur le contrat ?
N'hésitez pas à nous contacter ou à prendre rendez-vous avec notre service administratif.

Cordialement,
Service Scolarité
Epitech Africa

---
📧 scolarite@epitech.ci
📱 +225 XX XX XX XX XX`,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(20),
  },

  // Paiements
  {
    id: 'TPL-EM-008',
    name: 'Email - Échéance de paiement',
    type: 'email',
    category: 'paiement',
    subject: 'Rappel - Échéance de paiement {date}',
    message: `Bonjour {firstName},

Ce message pour vous rappeler qu'une échéance de paiement arrive à terme prochainement.

💰 Détails de l'échéance :
• Montant : [à préciser]
• Date limite : {date}
• Référence : [numéro de facture]
• Programme : {program}

🏦 Modalités de paiement :
• Virement bancaire : [coordonnées bancaires]
• Mobile Money : [numéro]
• Paiement en ligne : [lien de paiement sécurisé]
• Sur place : Accueil campus (du lundi au vendredi, 9h-17h)

⚠️ Important :
Merci de bien mentionner votre nom complet et la référence de facture lors du paiement.

📧 Après paiement :
Merci de nous transmettre une preuve de paiement par email ou via votre espace étudiant.

💬 Difficultés de paiement ?
Si vous rencontrez des difficultés pour honorer cette échéance, contactez-nous rapidement. Nous étudierons ensemble les solutions possibles (échelonnement, report, etc.).

Nous restons à votre disposition pour toute question.

Cordialement,
Service Financier
Epitech Africa

---
📧 finance@epitech.ci
📱 +225 XX XX XX XX XX
🏦 [Coordonnées bancaires]`,
    createdAt: daysAgo(17),
    updatedAt: daysAgo(17),
  },

  // Personnalisé
  {
    id: 'TPL-EM-009',
    name: 'Email personnalisé vierge',
    type: 'email',
    category: 'custom',
    subject: '[Objet à personnaliser]',
    message: `Bonjour {firstName},

[Votre message ici]

Cordialement,
L'équipe Epitech Africa

---
📧 contact@epitech.ci
📱 +225 XX XX XX XX XX
🌐 www.epitech.ci`,
    createdAt: daysAgo(30),
    updatedAt: daysAgo(30),
  },
];
