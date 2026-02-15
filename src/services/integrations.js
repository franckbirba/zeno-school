// ===== INTEGRATIONS API =====
// Gestion des intégrations avec Airtable, DocuSeal

import { useIntegrationsStore } from '../store/integrationsStore';
import { apiService } from './apiService';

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
  const API_CONFIG = getAPIConfig();
  const { baseId, apiKey } = API_CONFIG.airtable;

  if (!baseId || !apiKey) {
    throw new Error('Airtable non configuré. Veuillez configurer les credentials dans Settings.');
  }

  // Fetch all pages from Airtable (pagination support)
  let allRecords = [];
  let offset = null;
  let pageCount = 0;

  do {
    pageCount++;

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
    allRecords = allRecords.concat(data.records);
    offset = data.offset; // Si offset existe, il y a une autre page

  } while (offset);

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

// ===== DOCUSEAL =====

/**
 * Upload un template de contrat sur DocuSeal
 */
export async function uploadDocuSealTemplate(file, templateName, signers = [], fields = []) {
  // Convert file to base64
  const pdfBase64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  // Call backend API which will handle DocuSeal authentication
  const data = await apiService.request('/docuseal/templates', {
    method: 'POST',
    body: JSON.stringify({
      name: templateName,
      pdfBase64,
      signers,
      fields,
    }),
  });

  return {
    templateId: data.templateId,
    templateSlug: data.templateSlug,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Envoie un contrat DocuSeal à un candidat
 */
export async function sendDocuSealContract(candidate, templateId, customFields = {}, template = null) {
  // Construire les valeurs de pré-remplissage pour DocuSeal
  // DocuSeal attend un objet 'values' avec { fieldName: value }

  // Valeurs par défaut depuis le candidat
  const defaultValues = {
    firstName: candidate.firstName || '',
    lastName: candidate.lastName || '',
    email: candidate.email || '',
    phone: candidate.phone || '',
    program: candidate.program || '',
    // Ajouter d'autres champs par défaut si disponibles
    ...(candidate.address && { address: candidate.address }),
    ...(candidate.birthDate && { birthDate: candidate.birthDate }),
  };

  // Fusionner avec les champs personnalisés
  const values = {
    ...defaultValues,
    ...Object.fromEntries(
      Object.entries(customFields).filter(([name, value]) => name && name.trim() !== '')
    ),
  };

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
          values: index === 0 ? values : {}, // Valeurs pré-remplies sur le premier submitter
        });
      } else if (submitterRole.toLowerCase().includes('légal') || submitterRole.toLowerCase().includes('legal')) {
        if (candidate.legalGuardian?.email) {
          submitters.push({
            role: submitterRole,
            email: candidate.legalGuardian.email,
            name: candidate.legalGuardian.name || `${candidate.legalGuardian.firstName} ${candidate.legalGuardian.lastName}`,
            values: {},
          });
        }
      } else if (submitterRole.toLowerCase().includes('financier') || submitterRole.toLowerCase().includes('financial')) {
        if (candidate.financialGuardian?.email && candidate.financialGuardian.email !== candidate.legalGuardian?.email) {
          submitters.push({
            role: submitterRole,
            email: candidate.financialGuardian.email,
            name: candidate.financialGuardian.name || `${candidate.financialGuardian.firstName} ${candidate.financialGuardian.lastName}`,
            values: {},
          });
        }
      } else {
        // Rôle inconnu - utiliser l'étudiant comme fallback
        submitters.push({
          role: submitterRole,
          email: candidate.email,
          name: `${candidate.firstName} ${candidate.lastName}`,
          values: {},
        });
      }
    });
  } else {
    // Fallback: créer un seul submitter si le template n'a pas de submitters définis
    submitters.push({
      role: 'Signer',
      email: candidate.email,
      name: `${candidate.firstName} ${candidate.lastName}`,
      values: values,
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

  // Call backend API which will handle DocuSeal authentication
  const data = await apiService.request('/docuseal/submissions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  // Récupérer l'URL DocuSeal depuis la configuration
  const API_CONFIG = getAPIConfig();
  const docusealBaseUrl = API_CONFIG.docuseal.baseUrl || 'http://localhost:3001';

  // Le backend retourne { success, submission: [...submitters], message }
  // 'submission' est un tableau des submitters retourné par DocuSeal
  const responseSubmitters = data.submission || data.submitters || [];

  // Récupérer les URLs de visualisation pour tous les submitters
  const submitterUrls = responseSubmitters.map(sub => ({
    name: sub.name,
    email: sub.email,
    role: sub.role,
    slug: sub.slug,
    url: sub.slug ? `${docusealBaseUrl}/s/${sub.slug}` : null,
  }));

  // Note: Email sending is handled separately by sendDocumentInvitationEmails
  // Called externally with the email template selected by the user

  // URL principale (premier submitter)
  const viewSlug = responseSubmitters[0]?.slug;
  const viewUrl = viewSlug ? `${docusealBaseUrl}/s/${viewSlug}` : data.submission_url;

  // Get submission ID from first submitter's submission_id
  const docusealSubmissionId = responseSubmitters[0]?.submission_id || data.id;

  return {
    submissionId: docusealSubmissionId,
    status: data.status || 'pending',
    viewUrl: viewUrl,
    submitterUrls: submitterUrls,
    sentAt: responseSubmitters[0]?.created_at || data.created_at,
  };
}

/**
 * Récupère le statut d'un contrat DocuSeal
 */
export async function getDocuSealContractStatus(submissionId) {
  // Call backend API which will handle DocuSeal authentication
  const data = await apiService.request(`/docuseal/submissions/${submissionId}`);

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
  // Call backend API which will handle DocuSeal authentication
  const data = await apiService.request('/docuseal/submissions');
  // DocuSeal peut retourner un objet avec une propriété 'data' ou directement un tableau
  const submissions = Array.isArray(data) ? data : (data.data || data.submissions || []);

  if (!Array.isArray(submissions)) {
    console.error('Unexpected submissions response format:', data);
    return [];
  }

  // Récupérer l'URL DocuSeal depuis la configuration
  const API_CONFIG = getAPIConfig();
  const docusealBaseUrl = API_CONFIG.docuseal.baseUrl || 'http://localhost:3001';

  // Log the first submission to see its structure
  if (submissions.length > 0) {
  }

  return submissions.map(submission => {
    // DocuSeal peut utiliser différents noms pour le template ID
    const templateId = submission.template_id || submission.templateId || submission.template?.id;

    // Le slug pour voir le document est dans submitters[0].slug, pas submission.slug
    const viewSlug = submission.submitters?.[0]?.slug || submission.slug;

    // Générer l'URL du document à consulter
    const submissionUrl = viewSlug ? `${docusealBaseUrl}/s/${viewSlug}` : null;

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
  // Call backend API which will handle DocuSeal authentication
  const data = await apiService.request('/docuseal/templates');

  // DocuSeal peut retourner un objet avec une propriété 'data' ou directement un tableau
  const templates = Array.isArray(data) ? data : (data.data || data.templates || []);

  if (!Array.isArray(templates)) {
    console.error('Unexpected API response format:', data);
    throw new Error('Format de réponse inattendu de DocuSeal API');
  }

  return templates.map(template => {
    // Extraire les champs du template depuis le schema
    const fields = [];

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
 * @param {string} emailTemplateId - ID du template email à utiliser (depuis MessageTemplates)
 * @param {object} emailOptions - Options email (from, fromName)
 */
export async function sendDocumentInvitationEmails(contact, submitterUrls, docusealTemplate, emailTemplateId = 'document_signature', emailOptions = {}) {
  try {
    // Récupérer le template email depuis l'API (avec authentification)
    const templateData = await apiService.request(`/message-templates/${emailTemplateId}`);
    const emailTemplate = templateData.template;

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

      // Envoyer via l'API Resend (avec authentification)
      const data = await apiService.request('/resend/send', {
        method: 'POST',
        body: JSON.stringify({
          to: submitter.email,
          from: emailOptions.from || 'noreply@epitech.africa',
          fromName: emailOptions.fromName || 'Epitech Africa',
          subject: subject,
          html: htmlBody,
          text: fillTemplate(emailTemplate.body, templateVars),
        }),
      });
      return {
        email: submitter.email,
        emailId: data.emailId,
        success: true,
      };
    });

    const results = await Promise.allSettled(emailPromises);
    const successful = results.filter(r => r.status === 'fulfilled' && r.value).map(r => r.value);
    const failed = results.filter(r => r.status === 'rejected');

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

/**
 * Configure les API credentials (à appeler depuis Settings)
 */
export function configureIntegrations(config) {
  if (config.airtable) {
    API_CONFIG.airtable = { ...API_CONFIG.airtable, ...config.airtable };
  }
  if (config.docuseal) {
    API_CONFIG.docuseal = { ...API_CONFIG.docuseal, ...config.docuseal };
  }
}
