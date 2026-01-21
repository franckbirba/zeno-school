// ===== INTEGRATIONS API =====
// Gestion des intégrations avec Moodle, Coderbyte, Formbricks, Airtable, DocuSeal

import { useIntegrationsStore } from '../store/integrationsStore';
import { getApiUrl } from '../config/api';

/**
 * Récupère la configuration API depuis le store
 * Cette fonction est utilisée par toutes les autres fonctions d'intégration
 */
const getAPIConfig = () => {
  const store = useIntegrationsStore.getState();

  return {
    airtable: {
      baseUrl: 'https://api.airtable.com/v0',
      baseId: store.airtable.baseId,
      apiKey: store.airtable.apiKey,
    },
    formbricks: {
      baseUrl: store.formbricks.baseUrl,
      email: store.formbricks.email,
      password: store.formbricks.password,
      projectId: store.formbricks.projectId,
      formId: store.formbricks.formId,
    },
    moodle: {
      baseUrl: store.moodle.baseUrl,
      apiUrl: store.moodle.apiUrl,
      token: store.moodle.token,
    },
    coderbyte: {
      baseUrl: 'https://api.coderbyte.com/v1',
      apiKey: store.coderbyte.apiKey,
      organizationId: store.coderbyte.organizationId,
    },
    docuseal: {
      baseUrl: store.docuseal.baseUrl,
      apiKey: store.docuseal.apiKey,
    },
  };
};

// Export pour compatibilité (déprécié - utiliser getAPIConfig() à la place)
export const API_CONFIG = getAPIConfig();

// ===== AIRTABLE =====

/**
 * Récupère les candidats depuis Airtable
 * @param {string} tableId - ID de la table Airtable
 * @param {object} filters - Filtres optionnels
 */
export async function fetchCandidatesFromAirtable(tableId = 'Candidates', filters = {}) {
  console.log(`[fetchCandidatesFromAirtable] Fetching from table: ${tableId}`);

  const API_CONFIG = getAPIConfig();
  const { baseId, apiKey } = API_CONFIG.airtable;

  console.log(`[fetchCandidatesFromAirtable] BaseId: ${baseId}, ApiKey: ${apiKey ? 'present' : 'missing'}`);

  if (!baseId || !apiKey) {
    throw new Error('Airtable non configuré. Veuillez configurer les credentials dans Settings.');
  }

  // Fetch all pages from Airtable (pagination support)
  let allRecords = [];
  let offset = null;
  let pageCount = 0;

  do {
    pageCount++;
    console.log(`[fetchCandidatesFromAirtable] Fetching page ${pageCount}...`);

    const url = new URL(`${API_CONFIG.airtable.baseUrl}/${baseId}/${tableId}`);

    // Ajouter des filtres si nécessaire
    if (filters.view) {
      url.searchParams.append('view', filters.view);
    }
    if (filters.filterByFormula) {
      url.searchParams.append('filterByFormula', filters.filterByFormula);
    }
    if (offset) {
      url.searchParams.append('offset', offset);
    }

    const response = await fetch(url, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    console.log(`[fetchCandidatesFromAirtable] Response status: ${response.status} ${response.statusText}`);

    if (!response.ok) {
      let errorMessage = `Airtable API error: ${response.status} ${response.statusText}`;

      try {
        const errorData = await response.json();
        if (errorData.error) {
          errorMessage += ` - ${errorData.error.type}: ${errorData.error.message}`;
        }
      } catch (e) {
        // Impossible de parser la réponse d'erreur
      }

      if (response.status === 403) {
        errorMessage += '\n\n⚠️ Vérifiez que votre Personal Access Token a :\n1. Le scope "data.records:read"\n2. L\'accès à la base ' + baseId;
      } else if (response.status === 401) {
        errorMessage += '\n\n⚠️ Token invalide ou expiré. Créez un nouveau token sur airtable.com/create/tokens';
      } else if (response.status === 404) {
        errorMessage += '\n\n⚠️ Table "' + tableId + '" introuvable dans la base ' + baseId;
      }

      throw new Error(errorMessage);
    }

    const data = await response.json();
    console.log(`[fetchCandidatesFromAirtable] Page ${pageCount} fetched: ${data.records.length} records`);
    allRecords = allRecords.concat(data.records);
    offset = data.offset; // Si offset existe, il y a une autre page

  } while (offset);

  console.log(`[fetchCandidatesFromAirtable] Total records fetched: ${allRecords.length}`);

  // Mapper les données Airtable vers notre format
  return allRecords.map((record, index) => {
    const fields = record.fields;

    // Extraire prénom: ID student contient "Prénom NOM", Nom contient "NOM"
    // firstName = ID student - Nom
    const studentId = (fields['ID student'] || '').trim();
    const lastName = (fields['Nom'] || '').trim();
    const firstName = lastName ? studentId.replace(lastName, '').trim() : studentId;
    const fullName = studentId;

    return {
      airtableId: record.id,
      studentId: fields['ID student'],
      firstName: firstName,
      lastName: lastName,
      fullName: fullName,
      email: fields['E-mail'],
      phone: fields['WhatsApp'],
      gender: fields['Genre'],
      age: fields['Âge du candidat'],
      nationality: fields['Nationalité'],
      country: fields['Pays de résidence'],
      previousSchool: fields['Ecole de provenance'],
      workflow: fields['Workflow'], // ÉTAPE 1, ÉTAPE 2, ÉTAPE 3
      testStatus: fields['Étape 1 | Tests'], // Succès/Échec
      testLink: fields['Lien RDV brut Test'],
      interviewLink: fields['Lien RDV brut entretien'],
      testDate: fields['Date test'],
      interviewDate: fields["Date d'entretien"],
      recruitmentStatus: fields['Recrutement'], // Not started/Done
      decision: fields['Décision'], // Admis/Non admis/Perdu
      paymentDeadline: fields['Date limite payement'],
      notes: fields['Notes'],
      source: fields['Canal de découverte'],
      inscription: fields['Inscription'],
      intake: fields['Rentrée'],
      appliedAt: fields['Created time'] || record.createdTime,
      createdAt: fields['Affaire créée'],
    };
  });
}

/**
 * Synchronise un candidat vers Airtable
 */
export async function syncCandidateToAirtable(candidate, tableId = 'Candidates') {
  const API_CONFIG = getAPIConfig();
  const { baseId, apiKey } = API_CONFIG.airtable;

  if (!baseId || !apiKey) return null;

  const url = candidate.airtableId
    ? `${API_CONFIG.airtable.baseUrl}/${baseId}/${tableId}/${candidate.airtableId}`
    : `${API_CONFIG.airtable.baseUrl}/${baseId}/${tableId}`;

  const method = candidate.airtableId ? 'PATCH' : 'POST';

  const body = {
    fields: {
      'Prénom': candidate.firstName,
      'Nom': candidate.lastName,
      'Email': candidate.email,
      'Téléphone': candidate.phone,
      'Programme': candidate.program,
      'Source': candidate.source,
      'Statut': candidate.status,
      'Notes': candidate.notes,
      'Score Test': candidate.testScore,
      'Score Entretien': candidate.interviewScore,
    },
  };

  const response = await fetch(url, {
    method,
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(candidate.airtableId ? body : { records: [body] }),
  });

  if (!response.ok) {
    throw new Error(`Airtable sync error: ${response.statusText}`);
  }

  return await response.json();
}

// ===== FORMBRICKS =====

/**
 * Authentifie et récupère un token JWT Formbricks
 */
async function getFormioToken() {
  const API_CONFIG = getAPIConfig();
  const { baseUrl, email, password } = API_CONFIG.formbricks;

  if (!baseUrl || !email || !password) {
    throw new Error('Formbricks non configuré.');
  }

  const response = await fetch(`${baseUrl}/user/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ data: { email, password } }),
  });

  if (!response.ok) {
    throw new Error(`Formbricks authentication error: ${response.statusText}`);
  }

  const data = await response.json();
  return data['x-jwt-token'] || data.token;
}

/**
 * Récupère les soumissions de formulaire depuis Formbricks
 * @param {string} formId - ID du formulaire Formbricks (optionnel, utilise la config si non fourni)
 */
export async function fetchFormioSubmissions(formId) {
  const API_CONFIG = getAPIConfig();
  const { baseUrl, projectId } = API_CONFIG.formbricks;
  const actualFormId = formId || API_CONFIG.formbricks.formId;

  if (!baseUrl || !actualFormId) {
    throw new Error('Formbricks non configuré ou formId manquant.');
  }

  const token = await getFormioToken();

  // Construire l'URL : /project/{projectId}/form/{formId}/submission
  // Si pas de projectId, utiliser directement /form/{formId}/submission
  const url = projectId
    ? `${baseUrl}/project/${projectId}/form/${actualFormId}/submission`
    : `${baseUrl}/form/${actualFormId}/submission`;

  const response = await fetch(url, {
    headers: {
      'x-jwt-token': token,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Formbricks API error: ${response.statusText}`);
  }

  const submissions = await response.json();

  // Mapper vers notre format (adapter selon vos champs Formbricks)
  return (Array.isArray(submissions) ? submissions : []).map(submission => ({
    formbricksId: submission._id,
    firstName: submission.data?.firstName || submission.data?.prenom,
    lastName: submission.data?.lastName || submission.data?.nom,
    email: submission.data?.email,
    phone: submission.data?.phone || submission.data?.telephone,
    program: submission.data?.program || submission.data?.programme,
    source: 'formbricks',
    appliedAt: submission.created,
  }));
}

// ===== MOODLE =====

/**
 * Crée un utilisateur dans Moodle
 */
export async function createMoodleUser(candidate) {
  const API_CONFIG = getAPIConfig();
  const { baseUrl, token } = API_CONFIG.moodle;

  if (!baseUrl || !token) {
    throw new Error('Moodle non configuré.');
  }

  const params = new URLSearchParams({
    wstoken: token,
    wsfunction: 'core_user_create_users',
    moodlewsrestformat: 'json',
  });

  const users = [{
    username: candidate.email.split('@')[0],
    password: generateRandomPassword(),
    firstname: candidate.firstName,
    lastname: candidate.lastName,
    email: candidate.email,
    auth: 'manual',
  }];

  const response = await fetch(`${baseUrl}/webservice/rest/server.php?${params}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ users }),
  });

  if (!response.ok) {
    throw new Error(`Moodle API error: ${response.statusText}`);
  }

  return await response.json();
}

/**
 * Inscrit un candidat à un test Moodle
 */
export async function enrollCandidateInMoodleQuiz(moodleUserId, courseId, quizId) {
  const API_CONFIG = getAPIConfig();
  const { baseUrl, token } = API_CONFIG.moodle;

  if (!baseUrl || !token) {
    throw new Error('Moodle non configuré.');
  }

  const params = new URLSearchParams({
    wstoken: token,
    wsfunction: 'enrol_manual_enrol_users',
    moodlewsrestformat: 'json',
  });

  const enrolments = [{
    roleid: 5, // Student role
    userid: moodleUserId,
    courseid: courseId,
  }];

  const response = await fetch(`${baseUrl}/webservice/rest/server.php?${params}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ enrolments }),
  });

  if (!response.ok) {
    throw new Error(`Moodle enrollment error: ${response.statusText}`);
  }

  return await response.json();
}

/**
 * Récupère le score d'un quiz Moodle
 */
export async function getMoodleQuizGrade(moodleUserId, quizId) {
  const API_CONFIG = getAPIConfig();
  const { baseUrl, token } = API_CONFIG.moodle;

  if (!baseUrl || !token) {
    throw new Error('Moodle non configuré.');
  }

  const params = new URLSearchParams({
    wstoken: token,
    wsfunction: 'mod_quiz_get_user_attempts',
    moodlewsrestformat: 'json',
    quizid: quizId,
    userid: moodleUserId,
  });

  const response = await fetch(`${baseUrl}/webservice/rest/server.php?${params}`);

  if (!response.ok) {
    throw new Error(`Moodle API error: ${response.statusText}`);
  }

  const data = await response.json();

  if (data.attempts && data.attempts.length > 0) {
    const latestAttempt = data.attempts[data.attempts.length - 1];
    return {
      score: latestAttempt.sumgrades,
      maxScore: latestAttempt.sumgrades, // À adapter selon votre config
      percentage: (latestAttempt.sumgrades / 100) * 100,
      state: latestAttempt.state, // finished, inprogress, etc.
      timeFinished: latestAttempt.timefinish,
    };
  }

  return null;
}

// ===== CODERBYTE =====

/**
 * Crée une invitation de test Coderbyte
 */
export async function createCoderbyteChallenge(candidate, assessmentId) {
  const API_CONFIG = getAPIConfig();
  const { apiKey, organizationId } = API_CONFIG.coderbyte;

  if (!apiKey || !organizationId) {
    throw new Error('Coderbyte non configuré.');
  }

  const response = await fetch(`${API_CONFIG.coderbyte.baseUrl}/assessments/${assessmentId}/invites`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: candidate.email,
      first_name: candidate.firstName,
      last_name: candidate.lastName,
      organization_id: organizationId,
    }),
  });

  if (!response.ok) {
    throw new Error(`Coderbyte API error: ${response.statusText}`);
  }

  const data = await response.json();

  return {
    inviteId: data.id,
    testUrl: data.invite_url,
    expiresAt: data.expires_at,
  };
}

/**
 * Récupère les résultats d'un test Coderbyte
 */
export async function getCoderbyteResults(inviteId) {
  const API_CONFIG = getAPIConfig();
  const { apiKey } = API_CONFIG.coderbyte;

  if (!apiKey) {
    throw new Error('Coderbyte non configuré.');
  }

  const response = await fetch(`${API_CONFIG.coderbyte.baseUrl}/invites/${inviteId}`, {
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Coderbyte API error: ${response.statusText}`);
  }

  const data = await response.json();

  return {
    status: data.status, // sent, started, completed
    score: data.score,
    percentage: data.percentage,
    completedAt: data.completed_at,
    timeSpent: data.time_spent_seconds,
  };
}

// ===== DOCUSEAL =====

/**
 * Upload un template de contrat sur DocuSeal
 */
export async function uploadDocuSealTemplate(file, templateName) {
  const API_CONFIG = getAPIConfig();
  const { baseUrl, apiKey } = API_CONFIG.docuseal;

  if (!baseUrl || !apiKey) {
    throw new Error('DocuSeal non configuré.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('name', templateName);

  // En développement, utiliser le proxy Vite
  const isDev = import.meta.env.DEV;
  const apiUrl = isDev ? '/api/docuseal/templates' : `${baseUrl}/api/templates`;

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'X-Auth-Token': apiKey,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`DocuSeal upload error: ${response.statusText}`);
  }

  const data = await response.json();

  return {
    templateId: data.id,
    name: data.name,
    createdAt: data.created_at,
  };
}

/**
 * Envoie un contrat DocuSeal à un candidat
 */
export async function sendDocuSealContract(candidate, templateId, customFields = {}, template = null) {
  const API_CONFIG = getAPIConfig();
  const { baseUrl, apiKey } = API_CONFIG.docuseal;

  if (!baseUrl || !apiKey) {
    throw new Error('DocuSeal non configuré.');
  }

  // En développement, utiliser le proxy Vite
  const isDev = import.meta.env.DEV;
  const apiUrl = isDev ? '/api/docuseal/submissions' : `${baseUrl}/api/submissions`;

  // Construire le payload pour DocuSeal
  // Essayer différents formats selon la version de DocuSeal

  // Format 1: Champs avec default_value dans le submitter
  const fieldsWithDefaultValue = Object.entries(customFields)
    .filter(([name, value]) => name && name.trim() !== '')
    .map(([name, value]) => ({
      name: name,
      default_value: String(value || ''),
    }));

  // Format 2: Champs en tant qu'objet clé-valeur
  const fieldsAsObject = Object.fromEntries(
    Object.entries(customFields).filter(([name, value]) => name && name.trim() !== '')
  );

  // Préparer les champs pré-remplis pour l'API
  const preparedFields = Object.entries(customFields)
    .filter(([name, value]) => name && name.trim() !== '')
    .map(([name, value]) => ({
      name: name,
      value: String(value || ''),
    }));

  // Préparer les submitters en fonction du template
  const submitters = [];

  if (template && template.submitters && template.submitters.length > 0) {
    // Utiliser les submitters du template (récupérés depuis DocuSeal)
    template.submitters.forEach((submitter, index) => {
      const submitterRole = submitter.name || submitter.role;

      // Mapper les rôles du template aux données du contact
      if (submitterRole.toLowerCase().includes('étudiant') || submitterRole.toLowerCase().includes('student') || index === 0) {
        submitters.push({
          role: submitterRole,
          email: candidate.email,
          name: `${candidate.firstName} ${candidate.lastName}`,
          fields: index === 0 ? preparedFields : [], // Champs pré-remplis sur le premier submitter
        });
      } else if (submitterRole.toLowerCase().includes('légal') || submitterRole.toLowerCase().includes('legal')) {
        if (candidate.legalGuardian?.email) {
          submitters.push({
            role: submitterRole,
            email: candidate.legalGuardian.email,
            name: candidate.legalGuardian.name || `${candidate.legalGuardian.firstName} ${candidate.legalGuardian.lastName}`,
          });
        }
      } else if (submitterRole.toLowerCase().includes('financier') || submitterRole.toLowerCase().includes('financial')) {
        if (candidate.financialGuardian?.email && candidate.financialGuardian.email !== candidate.legalGuardian?.email) {
          submitters.push({
            role: submitterRole,
            email: candidate.financialGuardian.email,
            name: candidate.financialGuardian.name || `${candidate.financialGuardian.firstName} ${candidate.financialGuardian.lastName}`,
          });
        }
      } else {
        // Rôle inconnu - utiliser l'étudiant comme fallback
        submitters.push({
          role: submitterRole,
          email: candidate.email,
          name: `${candidate.firstName} ${candidate.lastName}`,
        });
      }
    });
  } else {
    // Fallback: créer un seul submitter si le template n'a pas de submitters définis
    submitters.push({
      role: 'Signer',
      email: candidate.email,
      name: `${candidate.firstName} ${candidate.lastName}`,
      fields: preparedFields,
    });
  }

  // Selon la doc DocuSeal, le format correct est:
  // submitters[].fields avec {name, value} (pas default_value)
  // IMPORTANT: send_email: false car on gère l'envoi nous-mêmes via Resend
  const payload = {
    template_id: templateId,
    send_email: false, // On envoie nos propres emails via Resend
    submitters: submitters,
  };

  console.log('Sending to DocuSeal:', JSON.stringify(payload, null, 2));

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'X-Auth-Token': apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('DocuSeal API error response:', errorText);
    try {
      const errorJson = JSON.parse(errorText);
      throw new Error(`DocuSeal error: ${errorJson.error || errorJson.message || response.statusText}`);
    } catch (e) {
      throw new Error(`DocuSeal error: ${response.statusText} - ${errorText}`);
    }
  }

  const data = await response.json();
  console.log('DocuSeal send response:', data);

  // Déterminer l'environnement pour les URLs (réutiliser isDev déjà défini au début de la fonction)
  const docusealBaseUrl = isDev ? 'http://localhost:3000' : 'https://zeno.epitools.bj/docuseal';

  // Récupérer les URLs de visualisation pour tous les submitters
  const submitterUrls = (data.submitters || []).map(sub => ({
    name: sub.name,
    email: sub.email,
    role: sub.role,
    slug: sub.slug,
    url: sub.slug ? `${docusealBaseUrl}/s/${sub.slug}` : null,
  }));

  // Note: Email sending is handled separately by sendDocumentInvitationEmails
  // Called externally with the email template selected by the user

  // URL principale (premier submitter)
  const viewSlug = data.submitters?.[0]?.slug;
  const viewUrl = viewSlug ? `${docusealBaseUrl}/s/${viewSlug}` : data.submission_url;

  return {
    submissionId: data.id,
    status: data.status,
    viewUrl: viewUrl,
    submitterUrls: submitterUrls,
    sentAt: data.created_at,
  };
}

/**
 * Récupère le statut d'un contrat DocuSeal
 */
export async function getDocuSealContractStatus(submissionId) {
  const API_CONFIG = getAPIConfig();
  const { baseUrl, apiKey } = API_CONFIG.docuseal;

  if (!baseUrl || !apiKey) {
    throw new Error('DocuSeal non configuré.');
  }

  // En développement, utiliser le proxy Vite
  const isDev = import.meta.env.DEV;
  const apiUrl = isDev ? `/api/docuseal/submissions/${submissionId}` : `${baseUrl}/api/submissions/${submissionId}`;

  const response = await fetch(apiUrl, {
    headers: {
      'X-Auth-Token': apiKey,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`DocuSeal API error: ${response.statusText}`);
  }

  const data = await response.json();

  return {
    status: data.status, // pending, completed, declined
    viewedAt: data.opened_at,
    signedAt: data.completed_at,
    downloadUrl: data.status === 'completed' ? data.audit_log_url : null,
  };
}

/**
 * Liste toutes les submissions DocuSeal
 */
export async function listDocuSealSubmissions() {
  const API_CONFIG = getAPIConfig();
  const { baseUrl, apiKey } = API_CONFIG.docuseal;

  if (!baseUrl || !apiKey) {
    throw new Error('DocuSeal non configuré.');
  }

  // En développement, utiliser le proxy Vite pour éviter les problèmes CORS
  const isDev = import.meta.env.DEV;
  const apiUrl = isDev ? '/api/docuseal/submissions' : `${baseUrl}/api/submissions`;

  const response = await fetch(apiUrl, {
    headers: {
      'X-Auth-Token': apiKey,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`DocuSeal API error: ${response.statusText}`);
  }

  const data = await response.json();
  console.log('DocuSeal Submissions Response:', data);

  // DocuSeal peut retourner un objet avec une propriété 'data' ou directement un tableau
  const submissions = Array.isArray(data) ? data : (data.data || data.submissions || []);

  if (!Array.isArray(submissions)) {
    console.error('Unexpected submissions response format:', data);
    return [];
  }

  // Log the first submission to see its structure
  if (submissions.length > 0) {
    console.log('First submission structure:', submissions[0]);
    console.log('All fields:', Object.keys(submissions[0]));
    console.log('Submitters:', submissions[0].submitters);
    console.log('Documents:', submissions[0].documents);
  }

  return submissions.map(submission => {
    // DocuSeal peut utiliser différents noms pour le template ID
    const templateId = submission.template_id || submission.templateId || submission.template?.id;

    // Le slug pour voir le document est dans submitters[0].slug, pas submission.slug
    const viewSlug = submission.submitters?.[0]?.slug || submission.slug;

    console.log('Mapping submission:', {
      id: submission.id,
      submissionSlug: submission.slug,
      viewSlug: viewSlug,
      templateId,
      rawTemplateId: submission.template_id,
      template: submission.template,
    });

    // Générer l'URL du document à consulter
    // En dev, pointer directement vers localhost:3000
    // En prod, utiliser baseUrl (qui sera géré par le reverse proxy)
    const submissionUrl = viewSlug
      ? (isDev ? `http://localhost:3000/s/${viewSlug}` : `${baseUrl}/s/${viewSlug}`)
      : null;

    console.log('Generated submissionUrl:', submissionUrl);

    return {
      id: submission.id,
      templateId,
      email: submission.email || submission.submitters?.[0]?.email,
      status: submission.status, // pending, completed, declined
      createdAt: submission.created_at,
      updatedAt: submission.updated_at,
      viewedAt: submission.viewed_at,
      completedAt: submission.completed_at,
      declinedAt: submission.declined_at,
      submissionUrl,
      downloadUrl: submission.audit_log_url,
    };
  });
}

/**
 * Liste les templates DocuSeal disponibles
 */
export async function listDocuSealTemplates() {
  const API_CONFIG = getAPIConfig();
  const { baseUrl, apiKey } = API_CONFIG.docuseal;

  if (!baseUrl || !apiKey) {
    throw new Error('DocuSeal non configuré.');
  }

  // En développement, utiliser le proxy Vite pour éviter les problèmes CORS
  const isDev = import.meta.env.DEV;
  const apiUrl = isDev ? '/api/docuseal/templates' : `${baseUrl}/api/templates`;

  const response = await fetch(apiUrl, {
    headers: {
      'X-Auth-Token': apiKey,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`DocuSeal API error: ${response.statusText}`);
  }

  const data = await response.json();

  console.log('DocuSeal API Response:', data);

  // DocuSeal peut retourner un objet avec une propriété 'data' ou directement un tableau
  const templates = Array.isArray(data) ? data : (data.data || data.templates || []);

  if (!Array.isArray(templates)) {
    console.error('Unexpected API response format:', data);
    throw new Error('Format de réponse inattendu de DocuSeal API');
  }

  return templates.map(template => {
    // Extraire les champs du template depuis le schema
    const fields = [];

    console.log('Parsing template schema:', template.name, template.schema);

    // DocuSeal peut avoir différentes structures de schema
    if (template.schema) {
      // Cas 1: schema est un tableau de pages
      if (Array.isArray(template.schema)) {
        template.schema.forEach(page => {
          if (page.fields && Array.isArray(page.fields)) {
            page.fields.forEach(field => {
              fields.push({
                name: field.name,
                type: field.type,
                required: field.required || false,
                defaultValue: field.default_value || field.defaultValue || '',
                role: field.role || 'First Party',
              });
            });
          }
        });
      }
      // Cas 2: schema.fields est directement un tableau
      else if (template.schema.fields && Array.isArray(template.schema.fields)) {
        template.schema.fields.forEach(field => {
          fields.push({
            name: field.name,
            type: field.type,
            required: field.required || false,
            defaultValue: field.default_value || field.defaultValue || '',
            role: field.role || 'First Party',
          });
        });
      }
    }

    // Cas 3: Les champs sont directement dans template.fields
    if (template.fields && Array.isArray(template.fields)) {
      template.fields.forEach(field => {
        fields.push({
          name: field.name,
          type: field.type,
          required: field.required || false,
          defaultValue: field.default_value || field.defaultValue || '',
          role: field.role || 'First Party',
        });
      });
    }

    console.log('Extracted fields:', fields);

    return {
      id: template.id,
      name: template.name,
      createdAt: template.created_at,
      schema: template.schema,
      fields: fields, // Champs extraits
      submitters: template.submitters || [], // Submitters du template
    };
  });
}

/**
 * Envoie des emails d'invitation de signature via Resend
 * @param {object} contact - Contact/candidat concerné
 * @param {array} submitterUrls - Liste des submitters avec leurs URLs de signature
 * @param {object} docusealTemplate - Template DocuSeal utilisé
 * @param {string} emailTemplateId - ID du template email à utiliser (depuis EMAIL_TEMPLATES)
 * @param {object} emailOptions - Options email (from, fromName)
 */
export async function sendDocumentInvitationEmails(contact, submitterUrls, docusealTemplate, emailTemplateId = 'document_signature', emailOptions = {}) {
  try {
    // Récupérer le template email depuis l'API
    const response = await fetch(`${getApiUrl()}/api/message-templates/${emailTemplateId}`);
    if (!response.ok) {
      throw new Error(`Email template not found: ${emailTemplateId}`);
    }

    const { template: emailTemplate } = await response.json();

    if (!emailTemplate || !emailTemplate.active) {
      throw new Error(`Email template "${emailTemplateId}" is not available`);
    }

    // Fonction pour remplacer les variables dans le template
    const fillTemplate = (text, vars) => {
      let filled = text;
      Object.entries(vars).forEach(([key, value]) => {
        const regex = new RegExp(`\\{${key}\\}`, 'g');
        filled = filled.replace(regex, value || '');
      });
      return filled;
    };

    // Envoyer un email à chaque submitter
    const emailPromises = submitterUrls.map(async (submitter) => {
      if (!submitter.email || !submitter.url) {
        console.warn('Skipping submitter - missing email or URL:', submitter);
        return null;
      }

      // Variables pour le template email
      const templateVars = {
        firstName: submitter.name?.split(' ')[0] || contact.firstName || 'Candidat',
        lastName: submitter.name?.split(' ').slice(1).join(' ') || contact.lastName || '',
        documentName: docusealTemplate?.name || 'Document',
        signerRole: submitter.role || 'Signataire',
        signatureLink: submitter.url,
        program: contact.program || '',
      };

      const subject = fillTemplate(emailTemplate.subject, templateVars);
      const htmlBody = fillTemplate(emailTemplate.body, templateVars)
        .replace(/\n/g, '<br>') // Convert newlines to HTML breaks
        .replace(/• /g, '&bull; '); // Convert bullet points

      // Envoyer via l'API Resend
      const response = await fetch(`${getApiUrl()}/api/resend/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: submitter.email,
          from: emailOptions.from || 'noreply@epitech.africa',
          fromName: emailOptions.fromName || 'Epitech Africa',
          subject: subject,
          html: htmlBody,
          text: fillTemplate(emailTemplate.body, templateVars),
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Failed to send email to ${submitter.email}: ${error.message}`);
      }

      const data = await response.json();
      console.log(`Email sent to ${submitter.email}:`, data);

      return {
        email: submitter.email,
        emailId: data.emailId,
        success: true,
      };
    });

    const results = await Promise.allSettled(emailPromises);
    const successful = results.filter(r => r.status === 'fulfilled' && r.value).map(r => r.value);
    const failed = results.filter(r => r.status === 'rejected');

    console.log(`Document invitation emails sent: ${successful.length} successful, ${failed.length} failed`);

    return {
      sent: successful.length,
      failed: failed.length,
      results: successful,
    };
  } catch (error) {
    console.error('Error sending document invitation emails:', error);
    throw error;
  }
}

// ===== UTILITIES =====

function generateRandomPassword(length = 12) {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return password;
}

/**
 * Configure les API credentials (à appeler depuis Settings)
 */
export function configureIntegrations(config) {
  if (config.airtable) {
    API_CONFIG.airtable = { ...API_CONFIG.airtable, ...config.airtable };
  }
  if (config.formbricks) {
    API_CONFIG.formbricks = { ...API_CONFIG.formbricks, ...config.formbricks };
  }
  if (config.moodle) {
    API_CONFIG.moodle = { ...API_CONFIG.moodle, ...config.moodle };
  }
  if (config.coderbyte) {
    API_CONFIG.coderbyte = { ...API_CONFIG.coderbyte, ...config.coderbyte };
  }
  if (config.docuseal) {
    API_CONFIG.docuseal = { ...API_CONFIG.docuseal, ...config.docuseal };
  }
}
