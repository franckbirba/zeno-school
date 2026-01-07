// ===== SERVICE D'INTÉGRATION MOODLE =====
// Gestion des tests d'admission (Anglais + Technique) via Moodle API

import { useMoodleStore } from '../store/moodleStore';

/**
 * Mode de fonctionnement: 'mock' (simulation) ou 'production' (API réelle)
 * Changez en 'production' pour activer les vrais appels Moodle API
 */
const MOODLE_MODE = import.meta.env.VITE_MOODLE_MODE || 'production';

/**
 * Helper pour obtenir la configuration depuis le store
 * Cette fonction doit être appelée à chaque fois car le store peut être mis à jour
 */
const getConfig = () => {
  const state = useMoodleStore.getState();
  return state.getFullConfig();
};

/**
 * Types de tests (fonction pour avoir accès à la config dynamique)
 */
export const getTestTypes = () => {
  const config = getConfig();
  return {
    ENGLISH: {
      id: 'english',
      label: 'Test d\'Anglais',
      icon: '🇬🇧',
      duration: config.tests.english.duration,
      questions: config.tests.english.questions,
      passingScore: config.tests.english.passingScore,
    },
    TECHNICAL: {
      id: 'technical',
      label: 'Test Technique',
      icon: '💻',
      duration: config.tests.technical.duration,
      questions: config.tests.technical.questions,
      passingScore: config.tests.technical.passingScore,
    },
  };
};

// Export de TEST_TYPES pour compatibilité (utilise la config par défaut)
export const TEST_TYPES = getTestTypes();

/**
 * Statuts des tentatives de test
 */
export const TEST_STATUS = {
  NOT_STARTED: 'not_started',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  EXPIRED: 'expired',
  FAILED: 'failed',
  PASSED: 'passed',
};

/**
 * Classe MoodleService - Communication avec l'API Moodle
 */
export class MoodleService {
  constructor() {
    // La config est récupérée dynamiquement depuis le store à chaque appel
  }

  /**
   * Obtenir la configuration actuelle depuis le store
   */
  getConfig() {
    return getConfig();
  }

  /**
   * Appel générique à l'API Moodle
   */
  async call(wsfunction, params = {}) {
    const config = this.getConfig();
    const url = new URL(config.api.apiUrl);
    const searchParams = {
      wstoken: config.api.token,
      wsfunction,
      moodlewsrestformat: 'json',
      ...params,
    };

    Object.entries(searchParams).forEach(([key, value]) => {
      url.searchParams.append(key, value);
    });

    try {
      const response = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      const data = await response.json();

      if (data.exception) {
        throw new Error(data.message || 'Erreur Moodle API');
      }

      return data;
    } catch (error) {
      console.error('[Moodle API Error]', error);
      throw error;
    }
  }

  /**
   * Créer un utilisateur dans Moodle pour un candidat
   */
  async createUser(candidate) {
    const username = `candidate_${candidate.id}_${Date.now()}`.toLowerCase();
    const password = this.generatePassword();

    if (MOODLE_MODE === 'mock') {
      // Mode simulation
      const mockUser = {
        id: `MOODLE_USER_${Date.now()}`,
        username,
        password,
        email: candidate.email,
        firstname: candidate.firstName,
        lastname: candidate.lastName,
        created: new Date().toISOString(),
      };

      console.log('[Moodle] User créé (simulation):', mockUser.username);
      return mockUser;
    }

    // Mode production - Appel API réel
    try {
      const result = await this.call('core_user_create_users', {
        'users[0][username]': username,
        'users[0][password]': password,
        'users[0][firstname]': candidate.firstName,
        'users[0][lastname]': candidate.lastName,
        'users[0][email]': candidate.email,
      });

      if (result && result[0]) {
        const moodleUser = {
          id: result[0].id,
          username: result[0].username,
          password, // À stocker de manière sécurisée
          email: candidate.email,
          firstname: candidate.firstName,
          lastname: candidate.lastName,
          created: new Date().toISOString(),
        };

        console.log('[Moodle] User créé (API):', moodleUser.username);
        return moodleUser;
      }

      throw new Error('Réponse API Moodle invalide');
    } catch (error) {
      console.error('[Moodle] Erreur création utilisateur:', error);
      throw new Error(`Échec création utilisateur Moodle: ${error.message}`);
    }
  }

  /**
   * Récupérer la liste des quiz disponibles sur Moodle
   * @returns {Promise<Array>} Liste des quiz avec id, name, course, etc.
   */
  async getAvailableQuizzes() {
    if (MOODLE_MODE === 'mock') {
      // Mode simulation - retourner des quiz de démonstration
      return [
        {
          id: 1,
          name: 'English Placement Test',
          course: 'Admission Tests',
          courseId: 1,
          intro: 'Test de niveau d\'anglais pour les nouveaux candidats',
          timeopen: 0,
          timeclose: 0,
        },
        {
          id: 2,
          name: 'Technical Assessment - Programming Basics',
          course: 'Admission Tests',
          courseId: 1,
          intro: 'Évaluation technique sur les bases de la programmation',
          timeopen: 0,
          timeclose: 0,
        },
        {
          id: 3,
          name: 'Soft Skills Evaluation',
          course: 'Admission Tests',
          courseId: 1,
          intro: 'Évaluation des compétences comportementales',
          timeopen: 0,
          timeclose: 0,
        },
        {
          id: 4,
          name: 'Python Diagnostic Test',
          course: 'Admission Tests',
          courseId: 1,
          intro: 'Test de diagnostic en Python',
          timeopen: 0,
          timeclose: 0,
        },
      ];
    }

    // Mode production - Appel API réel
    try {
      // Récupérer d'abord la liste des cours
      const courses = await this.call('core_course_get_courses');

      if (!courses || courses.length === 0) {
        console.warn('[Moodle] Aucun cours trouvé');
        return [];
      }

      // Pour chaque cours, récupérer le contenu et extraire les quiz
      const allQuizzes = [];

      for (const course of courses) {
        // Ignorer le cours "Site" (ID 1 généralement)
        if (course.id === 1) continue;

        try {
          const contents = await this.call('core_course_get_contents', {
            courseid: course.id,
          });

          // Parcourir les sections et modules pour trouver les quiz
          if (contents && Array.isArray(contents)) {
            contents.forEach(section => {
              if (section.modules && Array.isArray(section.modules)) {
                section.modules.forEach(module => {
                  // Les quiz ont modname = 'quiz'
                  if (module.modname === 'quiz') {
                    allQuizzes.push({
                      id: module.instance, // ID du quiz
                      cmId: module.id, // Course module ID
                      name: module.name,
                      course: course.fullname || course.shortname,
                      courseId: course.id,
                      intro: module.description || '',
                      url: module.url,
                    });
                  }
                });
              }
            });
          }
        } catch (err) {
          console.warn(`[Moodle] Erreur récupération contenu cours ${course.id}:`, err.message);
        }
      }

      console.log(`[Moodle] ${allQuizzes.length} quiz trouvés`);
      return allQuizzes;

    } catch (error) {
      console.error('[Moodle] Erreur récupération quiz:', error);
      throw new Error(`Échec récupération des quiz: ${error.message}`);
    }
  }

  /**
   * Générer un lien d'accès au test pour un candidat
   * @param {string} candidateId - ID du candidat
   * @param {string} quizId - ID du quiz Moodle (depuis module.moodleQuizId)
   * @param {string} moodleUserId - ID utilisateur Moodle
   * @param {object} module - Objet module complet avec name, code, testType, etc.
   */
  async generateTestLink(candidateId, quizId, moodleUserId, module) {
    const config = this.getConfig();

    if (!quizId) {
      console.warn(`[Moodle] Quiz ID manquant pour le module ${module?.name || 'inconnu'}`);
    }

    // Générer un token unique pour accès direct
    const accessToken = this.generateAccessToken(candidateId, module?.code || quizId);

    const link = `${config.api.baseUrl}/mod/quiz/view.php?id=${quizId}&token=${accessToken}`;

    console.log(`[Moodle] Lien généré pour ${module?.name || 'quiz ' + quizId}:`, link);

    return {
      url: link,
      token: accessToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 jours
      quizId,
      moduleId: module?.id,
      moduleName: module?.name,
      moduleCode: module?.code,
      testType: module?.testType || 'technical',
    };
  }

  /**
   * Vérifier le statut et résultat d'une tentative de test
   */
  async checkTestAttempt(candidateId, testType, moodleUserId = null) {
    const config = this.getConfig();
    const testId = config.tests[testType]?.testId;

    if (MOODLE_MODE === 'mock') {
      // Mode simulation
      const mockAttempt = {
        id: `ATTEMPT_${Date.now()}`,
        candidateId,
        testType,
        status: TEST_STATUS.COMPLETED,
        score: testType === 'english' ? 75 : 65,
        maxScore: 100,
        startedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        completedAt: new Date().toISOString(),
        duration: 45,
        passed: true,
      };

      console.log(`[Moodle] Tentative vérifiée (simulation):`, mockAttempt);
      return mockAttempt;
    }

    // Mode production - Appel API réel
    if (!testId) {
      throw new Error(`Test ID non configuré pour ${testType}`);
    }

    if (!moodleUserId) {
      throw new Error('Moodle User ID requis pour vérifier la tentative');
    }

    try {
      const attempts = await this.call('mod_quiz_get_user_attempts', {
        quizid: testId,
        userid: moodleUserId,
        status: 'finished', // Seulement les tentatives terminées
      });

      if (!attempts || attempts.length === 0) {
        // Pas de tentative trouvée
        return {
          candidateId,
          testType,
          status: TEST_STATUS.NOT_STARTED,
          score: 0,
          maxScore: 100,
          passed: false,
        };
      }

      // Prendre la dernière tentative
      const lastAttempt = attempts[attempts.length - 1];
      const passingScore = config.tests[testType]?.passingScore || 70;

      return {
        id: lastAttempt.id,
        candidateId,
        testType,
        status: TEST_STATUS.COMPLETED,
        score: Math.round((lastAttempt.sumgrades / lastAttempt.maxgrade) * 100),
        maxScore: 100,
        startedAt: new Date(lastAttempt.timestart * 1000).toISOString(),
        completedAt: new Date(lastAttempt.timefinish * 1000).toISOString(),
        duration: Math.round((lastAttempt.timefinish - lastAttempt.timestart) / 60),
        passed: (lastAttempt.sumgrades / lastAttempt.maxgrade * 100) >= passingScore,
      };
    } catch (error) {
      console.error(`[Moodle] Erreur vérification tentative ${testType}:`, error);
      throw new Error(`Échec vérification tentative: ${error.message}`);
    }
  }

  /**
   * Récupérer tous les résultats d'un candidat
   */
  async getCandidateResults(candidateId, moodleUserId) {
    const englishAttempt = await this.checkTestAttempt(candidateId, 'english');
    const technicalAttempt = await this.checkTestAttempt(candidateId, 'technical');

    return {
      english: englishAttempt,
      technical: technicalAttempt,
      overallPassed: englishAttempt.passed && technicalAttempt.passed,
      averageScore: ((englishAttempt.score + technicalAttempt.score) / 2).toFixed(2),
    };
  }

  /**
   * Synchroniser les résultats Moodle vers notre base
   */
  async syncTestResults(candidateId) {
    try {
      const results = await this.getCandidateResults(candidateId);

      console.log('[Moodle] Résultats synchronisés:', results);

      return {
        success: true,
        data: results,
        syncedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('[Moodle] Erreur sync résultats:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Envoyer une invitation par email avec liens tests
   * @param {object} candidate - Objet candidat
   * @param {object} testLinks - Object avec moduleId comme clés et liens comme valeurs
   * @param {array} selectedModules - Tableau des modules sélectionnés
   */
  async sendTestInvitation(candidate, testLinks, selectedModules) {
    const config = this.getConfig();
    const template = config.emails.testInvitation;

    // Construire la liste des tests pour l'email
    const testList = selectedModules.map(module => {
      const link = testLinks[module.id];
      return `- ${module.name} (${module.code}): ${link.url}`;
    }).join('\n');

    // Date d'expiration (prendre la première)
    const firstLink = testLinks[Object.keys(testLinks)[0]];
    const expiresAt = firstLink ? new Date(firstLink.expiresAt).toLocaleDateString('fr-FR') : '';

    // Remplacer les variables dans le template
    let emailBody = template.body
      .replace(/{{firstName}}/g, candidate.firstName)
      .replace(/{{lastName}}/g, candidate.lastName)
      .replace(/{{testList}}/g, testList)
      .replace(/{{expiresAt}}/g, expiresAt);

    // Pour compatibilité avec anciens templates qui utilisent englishTestLink/technicalTestLink
    const englishModule = selectedModules.find(m => m.testType === 'language');
    const technicalModule = selectedModules.find(m => m.testType === 'technical');

    if (englishModule && testLinks[englishModule.id]) {
      emailBody = emailBody.replace(/{{englishTestLink}}/g, testLinks[englishModule.id].url);
    }
    if (technicalModule && testLinks[technicalModule.id]) {
      emailBody = emailBody.replace(/{{technicalTestLink}}/g, testLinks[technicalModule.id].url);
    }

    const emailData = {
      to: candidate.email,
      subject: template.subject,
      body: emailBody,
      template: 'test_invitation',
      data: {
        candidateName: `${candidate.firstName} ${candidate.lastName}`,
        testLinks,
        selectedModules,
        expiresAt: firstLink?.expiresAt,
        supportEmail: 'admissions@epitech.ci',
      },
    };

    console.log('[Moodle] Email de test envoyé (simulation):', emailData);

    // Production: intégrer avec votre service d'email
    // await sendEmail(emailData);

    return {
      success: true,
      sentAt: new Date().toISOString(),
      messageId: `MSG_${Date.now()}`,
    };
  }

  /**
   * Helpers
   */
  generatePassword() {
    const length = 12;
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
    let password = '';
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
  }

  generateAccessToken(candidateId, testType) {
    const data = `${candidateId}_${testType}_${Date.now()}`;
    // En production, utiliser un vrai système de tokens (JWT)
    return btoa(data).replace(/=/g, '').substring(0, 32);
  }

  /**
   * Vérifier la configuration Moodle
   */
  isConfigured() {
    const moodleStore = useMoodleStore.getState();
    return moodleStore.getConfigStatus();
  }

  /**
   * Instructions de configuration
   */
  getSetupInstructions() {
    return {
      steps: [
        {
          title: 'Activer les Webservices dans Moodle',
          instructions: [
            'Admin > Plugins > Web services > Gérer les services',
            'Créer un nouveau service "Epitech Admissions API"',
            'Ajouter les fonctions: core_user_create_users, mod_quiz_get_user_attempts',
          ],
        },
        {
          title: 'Générer un token API',
          instructions: [
            'Admin > Plugins > Web services > Gérer les jetons',
            'Créer un jeton pour le service "Epitech Admissions API"',
            'Copier le token dans .env: MOODLE_TOKEN=...',
          ],
        },
        {
          title: 'Créer les tests dans Moodle',
          instructions: [
            'Créer un cours "Tests d\'Admission"',
            'Créer un quiz "Test d\'Anglais" avec 30 questions',
            'Créer un quiz "Test Technique" avec 40 questions',
            'Noter les IDs des quiz et les mettre dans .env',
          ],
        },
        {
          title: 'Configurer les variables d\'environnement',
          instructions: [
            'Copier .env.example vers .env',
            'Remplir MOODLE_TOKEN avec le token généré',
            'Remplir MOODLE_ENGLISH_TEST_ID et MOODLE_TECHNICAL_TEST_ID',
            'Redémarrer l\'application',
          ],
        },
      ],
    };
  }
}

// Instance singleton
export const moodleService = new MoodleService();

/**
 * Workflow d'admission avec tests Moodle
 */
export class AdmissionTestWorkflow {
  constructor() {
    this.moodle = moodleService;
  }

  /**
   * Processus complet: Créer utilisateur + Envoyer invitations
   */
  async initiateCandidateTesting(candidate) {
    try {
      console.log(`[Workflow] Début du processus de test pour ${candidate.email}`);

      // 1. Créer utilisateur Moodle
      const moodleUser = await this.moodle.createUser(candidate);

      // 2. Générer liens d'accès aux tests
      const englishLink = await this.moodle.generateTestLink(
        candidate.id,
        'english',
        moodleUser.id
      );

      const technicalLink = await this.moodle.generateTestLink(
        candidate.id,
        'technical',
        moodleUser.id
      );

      // 3. Envoyer email avec les liens
      const emailResult = await this.moodle.sendTestInvitation(candidate, {
        english: englishLink,
        technical: technicalLink,
      });

      return {
        success: true,
        moodleUser,
        testLinks: {
          english: englishLink,
          technical: technicalLink,
        },
        emailSent: emailResult.success,
        initiatedAt: new Date().toISOString(),
      };
    } catch (error) {
      console.error('[Workflow] Erreur lors de l\'initiation:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Vérifier si le candidat a complété ses tests
   */
  async checkCandidateProgress(candidateId, moodleUserId) {
    const englishAttempt = await this.moodle.checkTestAttempt(candidateId, 'english');
    const technicalAttempt = await this.moodle.checkTestAttempt(candidateId, 'technical');

    const bothCompleted =
      englishAttempt.status === TEST_STATUS.COMPLETED &&
      technicalAttempt.status === TEST_STATUS.COMPLETED;

    const bothPassed = englishAttempt.passed && technicalAttempt.passed;

    return {
      english: englishAttempt,
      technical: technicalAttempt,
      completed: bothCompleted,
      passed: bothPassed,
      nextAction: this.determineNextAction(englishAttempt, technicalAttempt),
    };
  }

  /**
   * Déterminer la prochaine action selon les résultats
   */
  determineNextAction(englishAttempt, technicalAttempt) {
    const englishDone = englishAttempt.status === TEST_STATUS.COMPLETED;
    const technicalDone = technicalAttempt.status === TEST_STATUS.COMPLETED;

    if (!englishDone && !technicalDone) {
      return {
        action: 'SEND_REMINDER',
        message: 'Candidat n\'a fait aucun test',
        priority: 'high',
      };
    }

    if (!englishDone) {
      return {
        action: 'REMINDER_ENGLISH',
        message: 'Test d\'anglais en attente',
        priority: 'medium',
      };
    }

    if (!technicalDone) {
      return {
        action: 'REMINDER_TECHNICAL',
        message: 'Test technique en attente',
        priority: 'medium',
      };
    }

    if (englishAttempt.passed && technicalAttempt.passed) {
      return {
        action: 'SCHEDULE_INTERVIEW',
        message: 'Tests réussis - Convoquer à l\'entretien',
        priority: 'high',
      };
    }

    return {
      action: 'SEND_REJECTION',
      message: 'Tests échoués',
      priority: 'low',
    };
  }
}

export const admissionTestWorkflow = new AdmissionTestWorkflow();
