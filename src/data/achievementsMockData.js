// Mock data for Achievements & Gamification
export const mockAchievements = [
  {
    id: 'ACH-001',
    studentId: 'STU-001',
    badgeId: 'HACKATHON_WINNER',
    type: 'HACKATHON',
    title: 'Vainqueur Hackathon Orange Digital Center 2024',
    description: 'Première place au hackathon organisé par Orange avec un projet d\'application de gestion de micro-crédit pour PME.',
    result: '1ère place - Prix: 1,000,000 FCFA',
    date: '2024-03-15',
    xp: 200,
    proof: null,
    createdAt: '2024-03-16T10:00:00Z',
  },
  {
    id: 'ACH-002',
    studentId: 'STU-002',
    badgeId: 'CERTIFICATION_PRO',
    type: 'CERTIFICATION',
    title: 'Certification AWS Solutions Architect Associate',
    description: 'Obtention de la certification AWS Solutions Architect avec un score de 85%.',
    result: 'Score: 850/1000',
    date: '2024-02-20',
    xp: 150,
    proof: null,
    createdAt: '2024-02-21T14:30:00Z',
  },
  {
    id: 'ACH-003',
    studentId: 'STU-001',
    badgeId: 'CHALLENGE_MASTER',
    type: 'CHALLENGE',
    title: 'Challenge Coderbyte - Top 1',
    description: 'Classé premier au challenge mensuel Coderbyte avec 100% de réussite sur 25 problèmes.',
    result: '1er/150 participants',
    date: '2024-01-30',
    xp: 150,
    proof: null,
    createdAt: '2024-01-31T09:00:00Z',
  },
  {
    id: 'ACH-004',
    studentId: 'STU-003',
    badgeId: 'SPEAKER',
    type: 'MILESTONE',
    title: 'Conférence Tech Talk - Introduction à GraphQL',
    description: 'Présentation d\'une conférence technique devant 50 étudiants et professionnels sur GraphQL et les APIs modernes.',
    result: 'Evaluation: 4.8/5',
    date: '2024-04-10',
    xp: 150,
    proof: null,
    createdAt: '2024-04-11T16:00:00Z',
  },
  {
    id: 'ACH-005',
    studentId: 'STU-004',
    badgeId: 'GPA_MASTER',
    type: 'MILESTONE',
    title: 'Excellence Académique - Semestre 1',
    description: 'GPA de 3.8/4.0 maintenu sur tout le semestre avec mention Très Bien.',
    result: 'GPA: 3.8/4.0',
    date: '2024-02-01',
    xp: 200,
    proof: null,
    createdAt: '2024-02-02T08:00:00Z',
  },
  {
    id: 'ACH-006',
    studentId: 'STU-002',
    badgeId: 'OPEN_SOURCE',
    type: 'CHALLENGE',
    title: 'Contribution Open Source - React Native',
    description: 'Contribution acceptée au projet React Native: correction d\'un bug majeur sur le module de navigation.',
    result: 'PR #15432 mergée',
    date: '2024-03-05',
    xp: 125,
    proof: null,
    createdAt: '2024-03-06T11:00:00Z',
  },
  {
    id: 'ACH-007',
    studentId: 'STU-005',
    badgeId: 'FIRST_HACKATHON',
    type: 'HACKATHON',
    title: 'Premier Hackathon - Startup Weekend Abidjan',
    description: 'Participation au premier hackathon avec création d\'une plateforme de mise en relation agriculteurs-acheteurs.',
    result: 'Finaliste Top 5',
    date: '2024-04-20',
    xp: 50,
    proof: null,
    createdAt: '2024-04-21T12:00:00Z',
  },
];

export const mockCompanies = [
  {
    id: 'COMP-001',
    name: 'Orange Côte d\'Ivoire',
    sector: 'Télécommunications',
    size: 'Grande entreprise (500+)',
    logo: null,
    contacts: [
      {
        name: 'Marie Kouassi',
        position: 'Responsable RH',
        email: 'marie.kouassi@orange.ci',
        phone: '+225 07 12 34 56 78',
      }
    ],
    partnerships: [
      {
        type: 'Stages',
        startDate: '2023-01-01',
        description: '5 stages par an',
        isActive: true,
      },
      {
        type: 'Hackathons',
        startDate: '2023-06-01',
        description: 'Organisation annuelle d\'un hackathon',
        isActive: true,
      }
    ],
    offers: ['JOB-001', 'JOB-002'],
    createdAt: '2023-01-15',
  },
  {
    id: 'COMP-002',
    name: 'MTN Côte d\'Ivoire',
    sector: 'Télécommunications',
    size: 'Grande entreprise (500+)',
    logo: null,
    contacts: [
      {
        name: 'Jean Kouamé',
        position: 'Directeur Innovation',
        email: 'jean.kouame@mtn.ci',
        phone: '+225 07 23 45 67 89',
      }
    ],
    partnerships: [
      {
        type: 'Alternance',
        startDate: '2023-03-01',
        description: '10 alternances par promotion',
        isActive: true,
      }
    ],
    offers: ['JOB-003'],
    createdAt: '2023-03-01',
  },
  {
    id: 'COMP-003',
    name: 'Wave Mobile Money',
    sector: 'Fintech',
    size: 'Startup (50-200)',
    logo: null,
    contacts: [
      {
        name: 'Sarah Diallo',
        position: 'Tech Lead',
        email: 'sarah.diallo@wave.com',
        phone: '+225 07 34 56 78 90',
      }
    ],
    partnerships: [
      {
        type: 'Recrutement',
        startDate: '2024-01-01',
        description: 'Partenariat recrutement junior developers',
        isActive: true,
      },
      {
        type: 'Mentorat',
        startDate: '2024-01-01',
        description: 'Programme de mentorat tech',
        isActive: true,
      }
    ],
    offers: [],
    createdAt: '2024-01-10',
  },
  {
    id: 'COMP-004',
    name: 'Société Générale Côte d\'Ivoire',
    sector: 'Banque / Finance',
    size: 'Grande entreprise (500+)',
    logo: null,
    contacts: [
      {
        name: 'Paul Aka',
        position: 'Head of IT',
        email: 'paul.aka@socgen.ci',
        phone: '+225 07 45 67 89 01',
      }
    ],
    partnerships: [
      {
        type: 'Stages',
        startDate: '2023-09-01',
        description: 'Stages Data & IT',
        isActive: true,
      }
    ],
    offers: [],
    createdAt: '2023-09-15',
  },
  {
    id: 'COMP-005',
    name: 'Deloitte Afrique',
    sector: 'Conseil',
    size: 'Grande entreprise (500+)',
    logo: null,
    contacts: [
      {
        name: 'Fatou Traoré',
        position: 'Partner',
        email: 'fatou.traore@deloitte.com',
        phone: '+225 07 56 78 90 12',
      }
    ],
    partnerships: [
      {
        type: 'Stages',
        startDate: '2023-05-01',
        description: 'Programme de stages consulting IT',
        isActive: true,
      },
      {
        type: 'Conférences',
        startDate: '2023-05-01',
        description: 'Interventions mensuelles',
        isActive: true,
      }
    ],
    offers: [],
    createdAt: '2023-05-20',
  },
];
