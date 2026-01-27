import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  fetchCandidatesFromAirtable,
  syncCandidateToAirtable,
  fetchFormioSubmissions,
  createMoodleUser,
  enrollCandidateInMoodleQuiz,
  getMoodleQuizGrade,
  createCoderbyteChallenge,
  getCoderbyteResults,
  uploadDocuSealTemplate,
  sendDocuSealContract as sendDocuSealContractAPI,
  getDocuSealContractStatus,
  listDocuSealTemplates,
  API_CONFIG,
} from '../services/integrations';

// TODO: Mock data imports removed - migrate to API-backed data
// All mock data should now come from apiStore.js via API calls

/**
 * Génère un ID unique avec préfixe
 * Format: PREFIX-timestamp-random
 * @param {string} prefix - Préfixe de l'ID (ex: "APP", "PERSON", etc.)
 * @returns {string} ID unique
 */
const generateUniqueId = (prefix) => {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// ===== STORE POUR LES ADMISSIONS =====
// Gestion complète du pipeline d'admission avec intégrations Moodle, Coderbyte, Fillout, Airtable, DocuSeal

export const useAdmissionsStore = create(
  persist(
    (set, get) => ({
  // ===== STATE =====
  // TODO: Mock data removed - all data should come from API via apiStore
  // Séparation People (personne physique) et Applications (candidature à un programme)
  people: [], // Personnes physiques (données uniques : nom, email, téléphone, etc.) - TODO: fetch from API
  applications: [], // Candidatures à des programmes (plusieurs par personne possible) - TODO: use apiStore.candidates
  candidates: [], // Alias for applications (for compatibility) - TODO: use apiStore.candidates

  campaigns: [], // Campagnes d'admission avec objectifs - TODO: fetch from API
  admissionProcesses: [], // Templates de process personnalisables par cursus/promo - TODO: fetch from API
  candidateInteractions: [], // Historique complet des interactions (avec raisons) - TODO: fetch from API
  onlineTests: [], // Tests en ligne passés par les candidats - TODO: fetch from API
  interviews: [], // Entretiens planifiés/réalisés - TODO: fetch from API
  contracts: [], // Contrats DocuSeal envoyés - TODO: fetch from API
  contractTemplates: [], // Templates de contrats uploadés - TODO: fetch from API
  messageTemplates: [], // Templates WhatsApp/Email - TODO: fetch from API
  firstPayments: [], // Suivi des paiements de première tranche - TODO: fetch from API
  enrollmentAlerts: [], // Alertes automatiques pour deadlines - TODO: fetch from API
  enrollmentDeadlines: {}, // Configuration des délais par programme - TODO: fetch from API
  reminders: [], // Relances automatiques programmées - TODO: fetch from API

  // ===== PEOPLE (Personnes physiques) =====

  addPerson: (personData) => {
    const person = {
      id: generateUniqueId('PERSON'),
      createdAt: new Date().toISOString(),
      ...personData,
    };

    set(state => ({
      people: [...state.people, person],
    }));

    return person;
  },

  updatePerson: (personId, updates) => {
    set(state => ({
      people: state.people.map(p =>
        p.id === personId
          ? { ...p, ...updates, updatedAt: new Date().toISOString() }
          : p
      ),
    }));
  },

  getPersonById: (personId) => {
    return get().people.find(p => p.id === personId);
  },

  getPersonByEmail: (email) => {
    return get().people.find(p => p.email === email);
  },

  // Trouver ou créer une personne par email
  findOrCreatePerson: (personData) => {
    const existing = get().getPersonByEmail(personData.email);
    if (existing) return existing;
    return get().addPerson(personData);
  },

  // ===== APPLICATIONS (Candidatures à des programmes) =====

  addApplication: (applicationData) => {
    const application = {
      id: generateUniqueId('APP'),
      status: 'lead', // lead → contacted → test_scheduled → test_completed → interview_scheduled → interview_completed → contract_sent → contract_signed → accepted
      stage: 'lead',
      appliedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      ...applicationData,
    };

    set(state => {
      const newApplications = [...state.applications, application];
      return {
        applications: newApplications,
        candidates: newApplications, // Synchroniser
      };
    });

    return application;
  },

  // Méthode helper pour créer personne + candidature en une fois
  addCandidate: (candidateData) => {
    // Extraire les données personnelles
    const personData = {
      firstName: candidateData.firstName,
      lastName: candidateData.lastName,
      email: candidateData.email,
      phone: candidateData.phone,
      birthDate: candidateData.birthDate,
      birthPlace: candidateData.birthPlace,
      gender: candidateData.gender,
      nationality: candidateData.nationality,
      address: candidateData.address,
      city: candidateData.city,
      country: candidateData.country,
    };

    // Trouver ou créer la personne
    const person = get().findOrCreatePerson(personData);

    // Créer la candidature liée à cette personne
    const applicationData = {
      personId: person.id,
      program: candidateData.program,
      source: candidateData.source,
      campaignId: candidateData.campaignId,
      status: candidateData.status || 'lead',
      stage: candidateData.stage || 'lead',
      notes: candidateData.notes,
      tags: candidateData.tags,
      // Copier les données personnelles pour compatibilité avec l'UI existante
      firstName: person.firstName,
      lastName: person.lastName,
      email: person.email,
      phone: person.phone,
    };

    return get().addApplication(applicationData);
  },

  updateApplication: (applicationId, updates) => {
    const application = get().getApplicationById(applicationId);
    if (!application) return;

    console.log('[updateApplication] Updating application:', applicationId, 'with:', updates);
    console.log('[updateApplication] Current status:', application.status, '=> New status:', updates.status);

    // Si changement de statut, créer une interaction
    if (updates.status && updates.status !== application.status) {
      get().addInteraction(applicationId, {
        type: 'status_change',
        fromStatus: application.status,
        toStatus: updates.status,
        action: `Statut changé de ${application.status} à ${updates.status}`,
        reason: updates.statusChangeReason || null,
        notes: updates.statusChangeNotes || null,
        userId: updates.updatedBy || 'SYSTEM',
        userName: updates.updatedByName || 'Système',
      });

      // Déclencher les actions automatiques pour ce nouveau statut
      get().triggerAutomatedActions(applicationId, updates.status);
    }

    set(state => {
      const newApplications = state.applications.map(a =>
        a.id === applicationId
          ? { ...a, ...updates, updatedAt: new Date().toISOString() }
          : a
      );
      console.log('[updateApplication] State updated. New applications:', newApplications);
      // Synchroniser candidates avec applications
      return { applications: newApplications, candidates: newApplications };
    });

    // Vérifier l'état après mise à jour
    const updatedApp = get().getApplicationById(applicationId);
    console.log('[updateApplication] After update - application status:', updatedApp?.status);
  },

  // Alias pour compatibilité
  updateCandidate: (candidateId, updates) => {
    return get().updateApplication(candidateId, updates);
  },

  deleteApplication: (applicationId) => {
    set(state => {
      const newApplications = state.applications.filter(a => a.id !== applicationId);
      return {
        applications: newApplications,
        candidates: newApplications, // Synchroniser
      };
    });
  },

  deleteCandidate: (candidateId) => {
    return get().deleteApplication(candidateId);
  },

  getApplicationById: (applicationId) => {
    return get().applications.find(a => a.id === applicationId);
  },

  getCandidateById: (candidateId) => {
    return get().getApplicationById(candidateId);
  },

  getApplicationsByStatus: (status) => {
    return get().applications.filter(a => a.status === status);
  },

  getCandidatesByStatus: (status) => {
    return get().getApplicationsByStatus(status);
  },

  // Nouvelles méthodes spécifiques aux applications
  getApplicationsByPerson: (personId) => {
    return get().applications.filter(a => a.personId === personId);
  },

  getApplicationsByProgram: (program) => {
    return get().applications.filter(a => a.program === program);
  },

  // ===== ONLINE TESTS =====

  scheduleOnlineTest: (candidateId, testData) => {
    const test = {
      id: `TEST-${Date.now()}`,
      candidateId,
      status: 'scheduled', // scheduled → in_progress → completed → reviewed
      testUrl: null, // URL générée par la plateforme de test (ex: Coderbyte, TestGorilla)
      sentAt: new Date().toISOString(),
      ...testData,
    };

    set(state => ({
      onlineTests: [...state.onlineTests, test],
    }));

    // Update candidate status
    get().updateCandidate(candidateId, { status: 'test_scheduled' });

    return test;
  },

  updateOnlineTest: (testId, updates) => {
    set(state => ({
      onlineTests: state.onlineTests.map(t =>
        t.id === testId
          ? { ...t, ...updates, updatedAt: new Date().toISOString() }
          : t
      ),
    }));

    // If test completed, update candidate status
    if (updates.status === 'completed') {
      const test = get().onlineTests.find(t => t.id === testId);
      if (test) {
        get().updateCandidate(test.candidateId, { status: 'test_completed' });
      }
    }
  },

  getTestsByCandidate: (candidateId) => {
    return get().onlineTests.filter(t => t.candidateId === candidateId);
  },

  // ===== INTERVIEWS =====

  scheduleInterview: (candidateId, interviewData) => {
    const interview = {
      id: `INTERVIEW-${Date.now()}`,
      candidateId,
      status: 'scheduled', // scheduled → completed → cancelled
      createdAt: new Date().toISOString(),
      ...interviewData,
    };

    set(state => ({
      interviews: [...state.interviews, interview],
    }));

    // Update candidate status
    get().updateCandidate(candidateId, { status: 'interview_scheduled' });

    return interview;
  },

  updateInterview: (interviewId, updates) => {
    set(state => ({
      interviews: state.interviews.map(i =>
        i.id === interviewId
          ? { ...i, ...updates, updatedAt: new Date().toISOString() }
          : i
      ),
    }));

    // If interview completed, update candidate status
    if (updates.status === 'completed') {
      const interview = get().interviews.find(i => i.id === interviewId);
      if (interview) {
        get().updateCandidate(interview.candidateId, { status: 'interview_completed' });
      }
    }
  },

  deleteInterview: (interviewId) => {
    set(state => ({
      interviews: state.interviews.filter(i => i.id !== interviewId),
    }));
  },

  getInterviewsByCandidate: (candidateId) => {
    return get().interviews.filter(i => i.candidateId === candidateId);
  },

  getUpcomingInterviews: (daysAhead = 7) => {
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + daysAhead);

    return get().interviews.filter(i => {
      if (i.status !== 'scheduled') return false;
      const interviewDate = new Date(i.dateTime);
      return interviewDate >= today && interviewDate <= futureDate;
    });
  },

  // ===== CONTRACTS (DocuSeal Integration) =====

  sendContract: (candidateId, contractData) => {
    const contract = {
      id: `CONTRACT-${Date.now()}`,
      candidateId,
      status: 'sent', // sent → viewed → signed → completed → declined
      sentAt: new Date().toISOString(),
      docusealSubmissionId: null, // ID retourné par DocuSeal
      viewedAt: null,
      signedAt: null,
      completedAt: null,
      ...contractData,
    };

    set(state => ({
      contracts: [...state.contracts, contract],
    }));

    // Update candidate status
    get().updateCandidate(candidateId, { status: 'contract_sent' });

    return contract;
  },

  updateContract: (contractId, updates) => {
    set(state => ({
      contracts: state.contracts.map(c =>
        c.id === contractId
          ? { ...c, ...updates, updatedAt: new Date().toISOString() }
          : c
      ),
    }));

    // If contract signed, update candidate status
    if (updates.status === 'signed' || updates.status === 'completed') {
      const contract = get().contracts.find(c => c.id === contractId);
      if (contract) {
        get().updateCandidate(contract.candidateId, { status: 'contract_signed' });
      }
    }
  },

  getContractsByCandidate: (candidateId) => {
    return get().contracts.filter(c => c.candidateId === candidateId);
  },

  // ===== INTEGRATIONS =====

  // Sync from Airtable
  syncFromAirtable: async (tableId = 'Candidates') => {
    try {
      const airtableCandidates = await fetchCandidatesFromAirtable(tableId);

      // Merge with existing candidates
      const existingCandidates = get().candidates;

      airtableCandidates.forEach(airtableCandidate => {
        const existing = existingCandidates.find(c => c.airtableId === airtableCandidate.airtableId);

        if (existing) {
          // Update existing
          get().updateCandidate(existing.id, airtableCandidate);
        } else {
          // Add new
          get().addCandidate(airtableCandidate);
        }
      });

      return airtableCandidates.length;
    } catch (error) {
      console.error('Airtable sync error:', error);
      throw error;
    }
  },

  // Sync from Formbricks
  syncFromFormio: async (formId) => {
    try {
      const formbricksSubmissions = await fetchFormioSubmissions(formId);

      formbricksSubmissions.forEach(submission => {
        const existing = get().candidates.find(c => c.formbricksId === submission.formbricksId);

        if (!existing) {
          get().addCandidate(submission);
        }
      });

      return formbricksSubmissions.length;
    } catch (error) {
      console.error('Formbricks sync error:', error);
      throw error;
    }
  },

  // Send Moodle test
  sendMoodleTest: async (candidateId, courseId, quizId) => {
    try {
      const candidate = get().getCandidateById(candidateId);
      if (!candidate) throw new Error('Candidate not found');

      // Create Moodle user if not exists
      let moodleUserId = candidate.moodleUserId;

      if (!moodleUserId) {
        const moodleUser = await createMoodleUser(candidate);
        moodleUserId = moodleUser[0].id;
        get().updateCandidate(candidateId, { moodleUserId });
      }

      // Enroll in quiz
      await enrollCandidateInMoodleQuiz(moodleUserId, courseId, quizId);

      // Create test record
      return get().scheduleOnlineTest(candidateId, {
        platform: 'moodle',
        courseId,
        quizId,
        testUrl: `${API_CONFIG.moodle.baseUrl}/mod/quiz/view.php?id=${quizId}`,
      });
    } catch (error) {
      console.error('Moodle test error:', error);
      throw error;
    }
  },

  // Send Coderbyte challenge
  sendCoderbyteChallenge: async (candidateId, assessmentId) => {
    try {
      const candidate = get().getCandidateById(candidateId);
      if (!candidate) throw new Error('Candidate not found');

      const challenge = await createCoderbyteChallenge(candidate, assessmentId);

      return get().scheduleOnlineTest(candidateId, {
        platform: 'coderbyte',
        assessmentId,
        inviteId: challenge.inviteId,
        testUrl: challenge.testUrl,
        expiresAt: challenge.expiresAt,
      });
    } catch (error) {
      console.error('Coderbyte challenge error:', error);
      throw error;
    }
  },

  // Sync test results
  syncTestResults: async (testId) => {
    try {
      const test = get().onlineTests.find(t => t.id === testId);
      if (!test) throw new Error('Test not found');

      let results;

      if (test.platform === 'moodle') {
        results = await getMoodleQuizGrade(test.moodleUserId, test.quizId);
      } else if (test.platform === 'coderbyte') {
        results = await getCoderbyteResults(test.inviteId);
      }

      if (results) {
        get().updateOnlineTest(testId, {
          score: results.score || results.percentage,
          status: results.state === 'finished' || results.status === 'completed' ? 'completed' : 'in_progress',
          completedAt: results.timeFinished || results.completedAt,
        });

        // Update candidate test score
        const candidate = get().getCandidateById(test.candidateId);
        if (candidate) {
          get().updateCandidate(test.candidateId, {
            testScore: results.score || results.percentage,
          });
        }
      }

      return results;
    } catch (error) {
      console.error('Test sync error:', error);
      throw error;
    }
  },

  // Send DocuSeal contract
  sendDocuSealContract: async (candidateId, templateId, customFields = {}) => {
    try {
      const candidate = get().getCandidateById(candidateId);
      if (!candidate) throw new Error('Candidate not found');

      const docusealData = await sendDocuSealContractAPI(candidate, templateId, customFields);

      return get().sendContract(candidateId, {
        templateId,
        docusealSubmissionId: docusealData.submissionId,
        viewUrl: docusealData.viewUrl,
        status: docusealData.status,
      });
    } catch (error) {
      console.error('DocuSeal send error:', error);
      throw error;
    }
  },

  // Sync contract status
  syncContractStatus: async (contractId) => {
    try {
      const contract = get().contracts.find(c => c.id === contractId);
      if (!contract || !contract.docusealSubmissionId) throw new Error('Contract not found');

      const status = await getDocuSealContractStatus(contract.docusealSubmissionId);

      get().updateContract(contractId, {
        status: status.status,
        viewedAt: status.viewedAt,
        signedAt: status.signedAt,
        downloadUrl: status.downloadUrl,
      });

      return status;
    } catch (error) {
      console.error('Contract sync error:', error);
      throw error;
    }
  },

  // Load DocuSeal templates
  loadDocuSealTemplates: async () => {
    try {
      const templates = await listDocuSealTemplates();

      set({
        contractTemplates: templates.map(t => ({
          id: t.id,
          name: t.name,
          source: 'docuseal',
          createdAt: t.createdAt,
          docusealTemplateId: t.id,
        })),
      });

      return templates;
    } catch (error) {
      console.error('DocuSeal templates load error:', error);
      throw error;
    }
  },

  // ===== CONTRACT TEMPLATES =====

  addContractTemplate: (templateData) => {
    const template = {
      id: `TEMPLATE-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...templateData,
    };

    set(state => ({
      contractTemplates: [...state.contractTemplates, template],
    }));

    return template;
  },

  updateContractTemplate: (templateId, updates) => {
    set(state => ({
      contractTemplates: state.contractTemplates.map(t =>
        t.id === templateId
          ? { ...t, ...updates, updatedAt: new Date().toISOString() }
          : t
      ),
    }));
  },

  deleteContractTemplate: (templateId) => {
    set(state => ({
      contractTemplates: state.contractTemplates.filter(t => t.id !== templateId),
    }));
  },

  // ===== CAMPAIGNS =====
  // Campagnes d'admission avec objectifs et suivi

  addCampaign: (campaignData) => {
    const campaign = {
      id: `CAMPAIGN-${Date.now()}`,
      name: campaignData.name,
      promotionId: campaignData.promotionId, // Lien vers la promo cible
      startDate: campaignData.startDate,
      endDate: campaignData.endDate,
      status: campaignData.status || 'planned', // planned → active → completed → cancelled
      goals: campaignData.goals || [], // Array of { id, name, type, target, metric }
      channels: campaignData.channels || [], // ['linkedin', 'facebook', 'instagram', 'website', 'events']
      budget: campaignData.budget || 0,
      processTemplateId: campaignData.processTemplateId, // Template de process à utiliser
      createdAt: new Date().toISOString(),
    };

    set(state => ({
      campaigns: [...state.campaigns, campaign],
    }));

    return campaign;
  },

  updateCampaign: (campaignId, updates) => {
    set(state => ({
      campaigns: state.campaigns.map(c =>
        c.id === campaignId
          ? { ...c, ...updates, updatedAt: new Date().toISOString() }
          : c
      ),
    }));
  },

  deleteCampaign: (campaignId) => {
    set(state => ({
      campaigns: state.campaigns.filter(c => c.id !== campaignId),
    }));
  },

  getCampaignById: (campaignId) => {
    return get().campaigns.find(c => c.id === campaignId);
  },

  getCampaignProgress: (campaignId) => {
    const campaign = get().getCampaignById(campaignId);
    if (!campaign) return null;

    const campaignCandidates = get().candidates.filter(c => c.campaignId === campaignId);
    const total = campaignCandidates.length;

    // Calculer la progression pour chaque objectif
    const goalsProgress = (campaign.goals || []).map(goal => {
      let current = 0;
      let progress = 0;

      // Calculer la valeur actuelle en fonction du metric
      switch (goal.metric) {
        case 'totalCandidates':
          current = total;
          break;

        case 'acceptedCandidates':
          current = campaignCandidates.filter(c => c.status === 'accepted').length;
          break;

        case 'femalePercentage': {
          const females = campaignCandidates.filter(c => c.gender === 'F' || c.gender === 'Femme').length;
          current = total > 0 ? Math.round((females / total) * 100) : 0;
          break;
        }

        case 'under25Percentage': {
          const under25 = campaignCandidates.filter(c => {
            if (!c.birthDate) return false;
            const age = new Date().getFullYear() - new Date(c.birthDate).getFullYear();
            return age < 25;
          }).length;
          current = total > 0 ? Math.round((under25 / total) * 100) : 0;
          break;
        }

        default:
          // Pour les objectifs custom, ne pas calculer automatiquement
          current = 0;
      }

      // Calculer le pourcentage de progression
      if (goal.type === 'percentage') {
        // Pour les pourcentages, on compare directement
        progress = current >= goal.target ? 100 : Math.round((current / goal.target) * 100);
      } else {
        // Pour les nombres
        progress = goal.target > 0 ? Math.round((current / goal.target) * 100) : 0;
      }

      return {
        id: goal.id,
        name: goal.name,
        current,
        target: goal.target,
        progress,
      };
    });

    return {
      campaign,
      goals: goalsProgress,
    };
  },

  // ===== ADMISSION PROCESSES =====
  // Templates de process personnalisables par cursus/promo

  addAdmissionProcess: (processData) => {
    const process = {
      id: `PROCESS-${Date.now()}`,
      name: processData.name,
      description: processData.description,
      cursusId: processData.cursusId, // Facultatif : lié à un cursus spécifique
      promotionId: processData.promotionId, // Facultatif : lié à une promo spécifique
      isDefault: processData.isDefault || false,
      steps: processData.steps || [
        { id: 'lead', label: 'Lead', required: true },
        { id: 'contacted', label: 'Contacté', required: true },
        { id: 'test_technical', label: 'Test technique', required: true, platform: 'coderbyte' },
        { id: 'test_english', label: 'Test anglais', required: false, platform: 'moodle' },
        { id: 'interview', label: 'Entretien', required: true },
        { id: 'decision', label: 'Décision', required: true },
      ],
      createdAt: new Date().toISOString(),
    };

    set(state => ({
      admissionProcesses: [...state.admissionProcesses, process],
    }));

    return process;
  },

  updateAdmissionProcess: (processId, updates) => {
    set(state => ({
      admissionProcesses: state.admissionProcesses.map(p =>
        p.id === processId
          ? { ...p, ...updates, updatedAt: new Date().toISOString() }
          : p
      ),
    }));
  },

  deleteAdmissionProcess: (processId) => {
    set(state => ({
      admissionProcesses: state.admissionProcesses.filter(p => p.id !== processId),
    }));
  },

  getProcessById: (processId) => {
    return get().admissionProcesses.find(p => p.id === processId);
  },

  getProcessForPromotion: (promotionId) => {
    // Chercher process spécifique à la promo, sinon le process par défaut
    const specificProcess = get().admissionProcesses.find(p => p.promotionId === promotionId);
    if (specificProcess) return specificProcess;

    return get().admissionProcesses.find(p => p.isDefault) || null;
  },

  // ===== CANDIDATE INTERACTIONS =====
  // Historique complet avec raisons de refus/validation

  addInteraction: (candidateId, interactionData) => {
    const interaction = {
      id: `INTERACTION-${Date.now()}`,
      candidateId,
      type: interactionData.type, // 'status_change', 'test_sent', 'interview_scheduled', 'note_added', 'rejection', 'validation'
      fromStatus: interactionData.fromStatus,
      toStatus: interactionData.toStatus,
      action: interactionData.action, // Description de l'action
      reason: interactionData.reason, // Raison du refus/validation
      notes: interactionData.notes,
      userId: interactionData.userId, // Qui a fait l'action
      userName: interactionData.userName,
      metadata: interactionData.metadata || {}, // Données supplémentaires (score test, etc.)
      createdAt: new Date().toISOString(),
    };

    set(state => ({
      candidateInteractions: [...state.candidateInteractions, interaction],
    }));

    return interaction;
  },

  getInteractionsByCandidate: (candidateId) => {
    return get().candidateInteractions
      .filter(i => i.candidateId === candidateId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  // Refuser un candidat avec raison
  rejectCandidate: (candidateId, reason, notes, userId, userName) => {
    const candidate = get().getCandidateById(candidateId);
    if (!candidate) return;

    // Mettre à jour le statut
    get().updateCandidate(candidateId, {
      status: 'rejected',
      rejectionReason: reason,
      rejectedAt: new Date().toISOString(),
      rejectedBy: userId,
    });

    // Ajouter interaction
    get().addInteraction(candidateId, {
      type: 'rejection',
      fromStatus: candidate.status,
      toStatus: 'rejected',
      action: `Candidature refusée`,
      reason,
      notes,
      userId,
      userName,
    });
  },

  // Valider un candidat (accepté) avec raison
  acceptCandidate: (candidateId, reason, notes, userId, userName) => {
    const candidate = get().getCandidateById(candidateId);
    if (!candidate) return;

    console.log('[acceptCandidate] Accepting candidate:', candidateId, 'from status:', candidate.status);

    // Import des constantes en haut du fichier si pas déjà fait
    const ADMITTED_STATUS = 'admitted';

    // Mettre à jour le statut - utiliser 'admitted' pour correspondre au pipeline
    get().updateCandidate(candidateId, {
      status: ADMITTED_STATUS,
      acceptanceReason: reason,
      acceptedAt: new Date().toISOString(),
      acceptedBy: userId,
    });

    console.log('[acceptCandidate] Candidate status updated to admitted');

    // Ajouter interaction
    get().addInteraction(candidateId, {
      type: 'validation',
      fromStatus: candidate.status,
      toStatus: ADMITTED_STATUS,
      action: `Candidature acceptée`,
      reason,
      notes,
      userId,
      userName,
    });
  },

  // ===== MESSAGE TEMPLATES =====
  // Gestion des templates WhatsApp et Email

  addMessageTemplate: (templateData) => {
    const template = {
      id: `TEMPLATE-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...templateData,
    };

    set(state => ({
      messageTemplates: [...state.messageTemplates, template],
    }));

    return template;
  },

  updateMessageTemplate: (templateId, updates) => {
    set(state => ({
      messageTemplates: state.messageTemplates.map(t =>
        t.id === templateId
          ? { ...t, ...updates, updatedAt: new Date().toISOString() }
          : t
      ),
    }));
  },

  deleteMessageTemplate: (templateId) => {
    set(state => ({
      messageTemplates: state.messageTemplates.filter(t => t.id !== templateId),
    }));
  },

  duplicateMessageTemplate: (templateId) => {
    const template = get().messageTemplates.find(t => t.id === templateId);
    if (!template) return null;

    const duplicate = {
      ...template,
      id: `TEMPLATE-${Date.now()}`,
      name: `${template.name} (copie)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    set(state => ({
      messageTemplates: [...state.messageTemplates, duplicate],
    }));

    return duplicate;
  },

  getTemplateById: (templateId) => {
    return get().messageTemplates.find(t => t.id === templateId);
  },

  getTemplatesByType: (type) => {
    return get().messageTemplates.filter(t => t.type === type);
  },

  getTemplatesByCategory: (category) => {
    return get().messageTemplates.filter(t => t.category === category);
  },

  // ===== AUTOMATED ACTIONS =====
  // Déclenchement automatique des messages selon l'étape du pipeline

  triggerAutomatedActions: (candidateId, newStatus) => {
    const candidate = get().getCandidateById(candidateId);
    if (!candidate) return;

    // Trouver le processus applicable
    const process = get().admissionProcesses.find(p =>
      p.targetPrograms && p.targetPrograms.includes(candidate.program)
    ) || get().admissionProcesses.find(p => p.isDefault);

    if (!process || !process.stages) return;

    // Trouver l'étape correspondant au nouveau statut
    const stage = process.stages.find(s => s.id === newStatus);
    if (!stage || !stage.automatedActions || stage.automatedActions.length === 0) return;

    // Exécuter les actions automatiques
    stage.automatedActions.forEach(action => {
      if (!action.enabled) return;

      const template = get().getTemplateById(action.templateId);
      if (!template) return;

      // Planifier l'action (si delay > 0, il faudrait implémenter une queue)
      const executeAt = new Date(Date.now() + action.delay * 60 * 1000);

      // Pour l'instant, on log et on crée une interaction
      console.log(`[AUTOMATED ACTION] ${action.type} for candidate ${candidate.firstName} ${candidate.lastName}`);
      console.log(`Template: ${template.name}`);
      console.log(`Execute at: ${executeAt.toISOString()}`);

      // Créer une interaction pour tracer l'envoi automatique
      get().addInteraction(candidateId, {
        type: action.type,
        action: `Message automatique envoyé : ${template.name}`,
        notes: `Action déclenchée par le passage au statut "${stage.label}". Template: ${template.name}`,
        userId: 'SYSTEM',
        userName: 'Système Automatique',
        metadata: {
          actionId: action.id,
          templateId: template.id,
          templateName: template.name,
          automated: true,
          delay: action.delay,
        },
      });
    });
  },

  // Ajouter une action automatique à une étape de processus
  addAutomatedActionToStage: (processId, stageId, actionData) => {
    const action = {
      id: `ACT-${Date.now()}`,
      type: actionData.type, // 'send_email', 'send_whatsapp', 'send_sms'
      templateId: actionData.templateId,
      delay: actionData.delay || 0,
      enabled: actionData.enabled !== undefined ? actionData.enabled : true,
      description: actionData.description || '',
    };

    set(state => ({
      admissionProcesses: state.admissionProcesses.map(p => {
        if (p.id !== processId) return p;

        return {
          ...p,
          stages: p.stages.map(s => {
            if (s.id !== stageId) return s;

            return {
              ...s,
              automatedActions: [...(s.automatedActions || []), action],
            };
          }),
        };
      }),
    }));

    return action;
  },

  // Supprimer une action automatique
  removeAutomatedAction: (processId, stageId, actionId) => {
    set(state => ({
      admissionProcesses: state.admissionProcesses.map(p => {
        if (p.id !== processId) return p;

        return {
          ...p,
          stages: p.stages.map(s => {
            if (s.id !== stageId) return s;

            return {
              ...s,
              automatedActions: (s.automatedActions || []).filter(a => a.id !== actionId),
            };
          }),
        };
      }),
    }));
  },

  // Activer/désactiver une action automatique
  toggleAutomatedAction: (processId, stageId, actionId) => {
    set(state => ({
      admissionProcesses: state.admissionProcesses.map(p => {
        if (p.id !== processId) return p;

        return {
          ...p,
          stages: p.stages.map(s => {
            if (s.id !== stageId) return s;

            return {
              ...s,
              automatedActions: (s.automatedActions || []).map(a =>
                a.id === actionId ? { ...a, enabled: !a.enabled } : a
              ),
            };
          }),
        };
      }),
    }));
  },

  // ===== PAYMENT TRACKING =====
  // Suivi des paiements de première tranche avec deadlines et relances

  addFirstPayment: (paymentData) => {
    const payment = {
      id: `PAY-${Date.now()}`,
      status: 'pending', // pending → partial → completed → overdue
      createdAt: new Date().toISOString(),
      remindersSent: 0,
      ...paymentData,
    };

    set(state => ({
      firstPayments: [...state.firstPayments, payment],
    }));

    return payment;
  },

  updateFirstPayment: (paymentId, updates) => {
    set(state => ({
      firstPayments: state.firstPayments.map(p =>
        p.id === paymentId
          ? { ...p, ...updates, updatedAt: new Date().toISOString() }
          : p
      ),
    }));
  },

  deleteFirstPayment: (paymentId) => {
    set(state => ({
      firstPayments: state.firstPayments.filter(p => p.id !== paymentId),
    }));
  },

  getFirstPaymentById: (paymentId) => {
    return get().firstPayments.find(p => p.id === paymentId);
  },

  getFirstPaymentsByCandidate: (candidateId) => {
    return get().firstPayments.filter(p => p.candidateId === candidateId);
  },

  getFirstPaymentsByStatus: (status) => {
    return get().firstPayments.filter(p => p.status === status);
  },

  // Enregistrer un paiement
  recordPayment: (paymentId, paymentDetails) => {
    const payment = get().getFirstPaymentById(paymentId);
    if (!payment) return;

    const amountPaid = payment.amountPaid || 0;
    const newAmountPaid = amountPaid + paymentDetails.amount;

    // Déterminer le nouveau statut
    let newStatus = 'partial';
    if (newAmountPaid >= payment.amount) {
      newStatus = 'completed';
    }

    get().updateFirstPayment(paymentId, {
      amountPaid: newAmountPaid,
      status: newStatus,
      paidAt: newStatus === 'completed' ? new Date().toISOString() : payment.paidAt,
      lastPaymentAt: new Date().toISOString(),
      paymentMethod: paymentDetails.paymentMethod,
      reference: paymentDetails.reference,
      notes: paymentDetails.notes,
    });

    return get().getFirstPaymentById(paymentId);
  },

  // Envoyer une relance
  sendPaymentReminder: (paymentId, method) => {
    const payment = get().getFirstPaymentById(paymentId);
    if (!payment) return;

    get().updateFirstPayment(paymentId, {
      remindersSent: (payment.remindersSent || 0) + 1,
      lastReminderAt: new Date().toISOString(),
      lastReminderMethod: method,
    });

    // Créer une interaction pour le candidat
    get().addInteraction(payment.candidateId, {
      type: 'payment_reminder',
      action: `Relance de paiement envoyée par ${method}`,
      notes: `Montant: ${payment.amount} CFA - Date limite: ${new Date(payment.dueDate).toLocaleDateString('fr-FR')}`,
      userId: 'SYSTEM',
      userName: 'Système',
      metadata: { paymentId, method },
    });
  },

  // Upload proof of payment
  uploadPaymentProof: (paymentId, proofData) => {
    const payment = get().getFirstPaymentById(paymentId);
    if (!payment) return;

    get().updateFirstPayment(paymentId, {
      status: 'pending_validation',
      submittedAt: new Date().toISOString(),
      paymentProof: {
        fileName: proofData.fileName,
        fileUrl: proofData.fileUrl,
        fileType: proofData.fileType,
        uploadedAt: new Date().toISOString(),
      },
      accountingValidation: {
        status: 'pending',
        submittedAt: new Date().toISOString(),
        validatedAt: null,
        validatedBy: null,
        validatorName: null,
        rejectionReason: null,
      },
    });

    // Créer une interaction
    get().addInteraction(payment.candidateId, {
      type: 'payment_proof_uploaded',
      action: 'Preuve de paiement uploadée',
      notes: `Fichier: ${proofData.fileName} - En attente de validation comptabilité`,
      userId: 'SYSTEM',
      userName: 'Système',
      metadata: { paymentId, fileName: proofData.fileName },
    });

    return get().getFirstPaymentById(paymentId);
  },

  // Validate payment by accounting
  validatePaymentByAccounting: (paymentId, validatorId, validatorName) => {
    const payment = get().getFirstPaymentById(paymentId);
    if (!payment) return;

    const amountPaid = payment.amount;

    get().updateFirstPayment(paymentId, {
      status: 'completed',
      paidAt: new Date().toISOString(),
      amountPaid,
      accountingValidation: {
        ...payment.accountingValidation,
        status: 'validated',
        validatedAt: new Date().toISOString(),
        validatedBy: validatorId,
        validatorName,
      },
      admissionsNotified: true,
      admissionsNotifiedAt: new Date().toISOString(),
    });

    // Créer une interaction
    get().addInteraction(payment.candidateId, {
      type: 'payment_validated',
      action: 'Paiement validé par la comptabilité',
      notes: `Validé par ${validatorName} - Montant: ${amountPaid} CFA`,
      userId: validatorId,
      userName: validatorName,
      metadata: { paymentId, amount: amountPaid },
    });

    return get().getFirstPaymentById(paymentId);
  },

  // Reject payment proof by accounting
  rejectPaymentProof: (paymentId, validatorId, validatorName, rejectionReason) => {
    const payment = get().getFirstPaymentById(paymentId);
    if (!payment) return;

    get().updateFirstPayment(paymentId, {
      status: 'pending',
      accountingValidation: {
        ...payment.accountingValidation,
        status: 'rejected',
        validatedAt: new Date().toISOString(),
        validatedBy: validatorId,
        validatorName,
        rejectionReason,
      },
    });

    // Créer une interaction
    get().addInteraction(payment.candidateId, {
      type: 'payment_proof_rejected',
      action: 'Preuve de paiement rejetée par la comptabilité',
      notes: `Rejeté par ${validatorName} - Raison: ${rejectionReason}`,
      userId: validatorId,
      userName: validatorName,
      metadata: { paymentId, rejectionReason },
    });

    return get().getFirstPaymentById(paymentId);
  },

  // Send confirmation to parents
  sendParentPaymentConfirmation: (paymentId, method = 'email') => {
    const payment = get().getFirstPaymentById(paymentId);
    if (!payment) return;

    get().updateFirstPayment(paymentId, {
      parentConfirmationSent: true,
      parentConfirmationSentAt: new Date().toISOString(),
      parentConfirmationMethod: method,
    });

    // Créer une interaction
    get().addInteraction(payment.candidateId, {
      type: 'payment_confirmation_sent',
      action: `Confirmation de paiement envoyée aux parents par ${method}`,
      notes: `Montant: ${payment.amount} CFA - Référence: ${payment.reference || 'N/A'}`,
      userId: 'SYSTEM',
      userName: 'Système',
      metadata: { paymentId, method },
    });
  },

  // Get payments pending validation
  getPaymentsPendingValidation: () => {
    return get().firstPayments.filter(p => p.status === 'pending_validation');
  },

  // ===== ENROLLMENT ALERTS =====
  // Alertes automatiques pour deadlines dépassées

  addEnrollmentAlert: (alertData) => {
    const alert = {
      id: `ALERT-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...alertData,
    };

    set(state => ({
      enrollmentAlerts: [...state.enrollmentAlerts, alert],
    }));

    return alert;
  },

  dismissEnrollmentAlert: (alertId) => {
    set(state => ({
      enrollmentAlerts: state.enrollmentAlerts.filter(a => a.id !== alertId),
    }));
  },

  getAlertsByCandidate: (candidateId) => {
    return get().enrollmentAlerts.filter(a => a.candidateId === candidateId);
  },

  getAlertsBySeverity: (severity) => {
    return get().enrollmentAlerts.filter(a => a.severity === severity);
  },

  // ===== ENROLLMENT DEADLINES =====
  // Configuration des délais par programme

  updateEnrollmentDeadlines: (program, deadlines) => {
    set(state => ({
      enrollmentDeadlines: {
        ...state.enrollmentDeadlines,
        [program]: {
          ...state.enrollmentDeadlines[program],
          ...deadlines,
        },
      },
    }));
  },

  getDeadlinesForProgram: (program) => {
    return get().enrollmentDeadlines[program] || get().enrollmentDeadlines.default;
  },

  // ===== AUTOMATIC REMINDERS SYSTEM =====
  // Système de relances automatiques basé sur les deadlines

  scheduleReminder: (reminderData) => {
    const reminder = {
      id: `REM-${Date.now()}`,
      type: reminderData.type, // 'payment', 'document', 'test', 'interview', 'form'
      candidateId: reminderData.candidateId,
      relatedId: reminderData.relatedId, // ID du paiement, test, etc.
      scheduledFor: reminderData.scheduledFor, // Date/heure d'envoi
      channel: reminderData.channel || 'whatsapp', // whatsapp, email, sms
      templateId: reminderData.templateId,
      status: 'scheduled', // scheduled, sent, failed, cancelled
      attempts: 0,
      maxAttempts: reminderData.maxAttempts || 3,
      createdAt: new Date().toISOString(),
      ...reminderData,
    };

    set(state => ({
      reminders: [...(state.reminders || []), reminder],
    }));

    return reminder;
  },

  cancelReminder: (reminderId) => {
    set(state => ({
      reminders: (state.reminders || []).map(r =>
        r.id === reminderId ? { ...r, status: 'cancelled', cancelledAt: new Date().toISOString() } : r
      ),
    }));
  },

  markReminderAsSent: (reminderId) => {
    set(state => ({
      reminders: (state.reminders || []).map(r =>
        r.id === reminderId
          ? { ...r, status: 'sent', sentAt: new Date().toISOString(), attempts: r.attempts + 1 }
          : r
      ),
    }));
  },

  // Planifier les relances automatiques pour une deadline
  scheduleDeadlineReminders: (candidateId, deadline, context) => {
    const candidate = get().getCandidateById(candidateId);
    if (!candidate) return [];

    const reminders = [];
    const deadlineDate = new Date(deadline.date);

    // Configuration des relances par défaut
    const reminderSchedule = [
      { offset: -2, unit: 'days', label: 'J-2' },
      { offset: -1, unit: 'days', label: 'J-1' },
      { offset: 0, unit: 'hours', offsetValue: -4, label: 'H-4' },
      { offset: 1, unit: 'days', label: 'J+1 (en retard)' },
      { offset: 3, unit: 'days', label: 'J+3 (relance urgente)' },
    ];

    reminderSchedule.forEach(schedule => {
      const scheduledDate = new Date(deadlineDate);

      if (schedule.unit === 'days') {
        scheduledDate.setDate(scheduledDate.getDate() + schedule.offset);
      } else if (schedule.unit === 'hours') {
        scheduledDate.setHours(scheduledDate.getHours() + (schedule.offsetValue || schedule.offset));
      }

      // Ne pas planifier les relances passées
      if (scheduledDate > new Date()) {
        const reminder = get().scheduleReminder({
          candidateId,
          type: context.type,
          relatedId: context.relatedId,
          scheduledFor: scheduledDate.toISOString(),
          channel: 'whatsapp',
          label: schedule.label,
          deadlineDate: deadline.date,
          metadata: context,
        });

        reminders.push(reminder);
      }
    });

    return reminders;
  },

  // Obtenir les relances à envoyer maintenant
  getRemindersToSend: () => {
    const now = new Date();
    return (get().reminders || []).filter(r => {
      if (r.status !== 'scheduled') return false;
      const scheduledDate = new Date(r.scheduledFor);
      return scheduledDate <= now;
    });
  },

  getRemindersByCandidate: (candidateId) => {
    return (get().reminders || [])
      .filter(r => r.candidateId === candidateId)
      .sort((a, b) => new Date(b.scheduledFor) - new Date(a.scheduledFor));
  },

  // ===== ANALYTICS DASHBOARD =====
  // Statistiques avancées pour le dashboard

  getConversionRateByStage: () => {
    const candidates = get().candidates;
    const stages = ['lead', 'contacted', 'test_scheduled', 'test_completed', 'interview_scheduled', 'interview_completed', 'contract_sent', 'contract_signed', 'accepted'];

    const stageStats = {};
    stages.forEach((stage, index) => {
      const atStage = candidates.filter(c => {
        const stageIndex = stages.indexOf(c.status);
        return stageIndex >= index;
      }).length;

      const nextStage = stages[index + 1];
      const reachedNext = nextStage ? candidates.filter(c => {
        const stageIndex = stages.indexOf(c.status);
        return stageIndex >= index + 1;
      }).length : 0;

      stageStats[stage] = {
        count: atStage,
        converted: reachedNext,
        rate: atStage > 0 ? Math.round((reachedNext / atStage) * 100) : 0,
      };
    });

    return stageStats;
  },

  getAverageTimePerStage: () => {
    const candidates = get().candidates;
    const interactions = get().candidateInteractions;

    // Calculer le temps moyen entre chaque changement de statut
    const stageTimes = {};

    candidates.forEach(candidate => {
      const candidateInteractions = interactions
        .filter(i => i.candidateId === candidate.id && i.type === 'status_change')
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

      for (let i = 0; i < candidateInteractions.length - 1; i++) {
        const current = candidateInteractions[i];
        const next = candidateInteractions[i + 1];

        const stage = current.toStatus;
        const timeSpent = new Date(next.createdAt) - new Date(current.createdAt);
        const days = timeSpent / (1000 * 60 * 60 * 24);

        if (!stageTimes[stage]) {
          stageTimes[stage] = { total: 0, count: 0 };
        }

        stageTimes[stage].total += days;
        stageTimes[stage].count += 1;
      }
    });

    // Calculer les moyennes
    const averages = {};
    Object.keys(stageTimes).forEach(stage => {
      averages[stage] = Math.round(stageTimes[stage].total / stageTimes[stage].count);
    });

    return averages;
  },

  getStatsBySource: () => {
    const candidates = get().candidates;
    const sources = {};

    candidates.forEach(candidate => {
      const source = candidate.source || 'unknown';
      if (!sources[source]) {
        sources[source] = {
          total: 0,
          byStatus: {},
          accepted: 0,
          rejected: 0,
          conversionRate: 0,
        };
      }

      sources[source].total += 1;
      sources[source].byStatus[candidate.status] = (sources[source].byStatus[candidate.status] || 0) + 1;

      if (candidate.status === 'accepted') sources[source].accepted += 1;
      if (candidate.status === 'rejected') sources[source].rejected += 1;
    });

    // Calculer les taux de conversion
    Object.keys(sources).forEach(source => {
      const total = sources[source].total;
      const accepted = sources[source].accepted;
      sources[source].conversionRate = total > 0 ? Math.round((accepted / total) * 100) : 0;
    });

    return sources;
  },

  // Prédictions basées sur l'historique
  getPredictedAcceptances: (targetDate) => {
    const candidates = get().candidates;
    const averageTime = get().getAverageTimePerStage();

    // Calculer le temps moyen total du pipeline
    const totalAverageDays = Object.values(averageTime).reduce((sum, days) => sum + days, 0);

    // Compter les candidats en cours susceptibles de finir avant la date cible
    const daysUntilTarget = (new Date(targetDate) - new Date()) / (1000 * 60 * 60 * 24);

    const inProgressCandidates = candidates.filter(c =>
      c.status !== 'accepted' && c.status !== 'rejected'
    );

    // Estimer combien vont aboutir
    const conversionRate = get().getAdmissionStats().conversionRate / 100;
    const estimatedCompletions = Math.round(
      inProgressCandidates.filter(c => {
        const stages = ['lead', 'contacted', 'test_scheduled', 'test_completed', 'interview_scheduled', 'interview_completed', 'contract_sent', 'contract_signed', 'accepted'];
        const currentIndex = stages.indexOf(c.status);
        const remainingStages = stages.length - currentIndex - 1;

        // Estimer le temps restant
        let estimatedDaysLeft = 0;
        for (let i = currentIndex + 1; i < stages.length; i++) {
          estimatedDaysLeft += averageTime[stages[i]] || 7; // 7 jours par défaut
        }

        return estimatedDaysLeft <= daysUntilTarget;
      }).length * conversionRate
    );

    return {
      predicted: estimatedCompletions,
      currentAccepted: candidates.filter(c => c.status === 'accepted').length,
      inProgress: inProgressCandidates.length,
      estimatedTotal: candidates.filter(c => c.status === 'accepted').length + estimatedCompletions,
    };
  },

  // ===== STATISTICS =====

  getAdmissionStats: () => {
    const candidates = get().candidates;
    const total = candidates.length;

    const byStatus = {
      lead: candidates.filter(c => c.status === 'lead').length,
      contacted: candidates.filter(c => c.status === 'contacted').length,
      test_scheduled: candidates.filter(c => c.status === 'test_scheduled').length,
      test_completed: candidates.filter(c => c.status === 'test_completed').length,
      interview_scheduled: candidates.filter(c => c.status === 'interview_scheduled').length,
      interview_completed: candidates.filter(c => c.status === 'interview_completed').length,
      contract_sent: candidates.filter(c => c.status === 'contract_sent').length,
      contract_signed: candidates.filter(c => c.status === 'contract_signed').length,
      accepted: candidates.filter(c => c.status === 'accepted').length,
      rejected: candidates.filter(c => c.status === 'rejected').length,
    };

    const conversionRate = total > 0
      ? Math.round((byStatus.accepted / total) * 100)
      : 0;

    const testPassRate = byStatus.test_completed > 0
      ? Math.round((byStatus.test_completed / (byStatus.test_scheduled + byStatus.test_completed)) * 100)
      : 0;

    return {
      total,
      byStatus,
      conversionRate,
      testPassRate,
      pendingContracts: get().contracts.filter(c => c.status === 'sent').length,
      upcomingInterviews: get().getUpcomingInterviews().length,
    };
  },
}),
    {
      name: 'epitech-admissions-storage',
      version: 3, // Incrémenté après ajout du partialize pour gérer le quota localStorage
      partialize: (state) => {
        // Exclure les candidates/applications de la persistance (trop volumineux pour localStorage)
        // Ils seront re-synchronisés depuis Airtable au chargement
        const { candidates, applications, people, ...rest } = state;

        console.log('[admissionsStore] Persisting state WITHOUT candidates to avoid localStorage quota');
        console.log(`[admissionsStore] Excluded ${candidates?.length || 0} candidates, ${applications?.length || 0} applications, ${people?.length || 0} people`);

        return rest;
      },
    }
  )
);
