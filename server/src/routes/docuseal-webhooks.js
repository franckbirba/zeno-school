import express from 'express';
import ContractSubmission from '../models/ContractSubmission.js';
import Internship from '../models/Internship.js';
import { triggerAutomations } from '../services/automationExecutor.js';
import { verifyWebhookToken } from '../middleware/webhookAuth.js';

const router = express.Router();

// Verify shared webhook token (configured in Settings → Integrations → DocuSeal → webhookSecret)
router.use(verifyWebhookToken('docuseal', 'webhookSecret'));

/**
 * Webhook handler pour DocuSeal
 * Doc: https://www.docuseal.co/docs/api#tag/Webhooks
 *
 * Events supportés:
 * - form.viewed: Un signataire a ouvert le formulaire
 * - form.started: Un signataire a commencé à remplir le formulaire
 * - form.completed: Un signataire a complété sa signature
 * - form.declined: Un signataire a refusé de signer
 * - submission.created: Une nouvelle soumission a été créée
 * - submission.completed: Tous les signataires ont signé
 * - submission.expired: La soumission a expiré
 * - submission.archived: La soumission a été archivée
 * - template.created: Un nouveau template a été créé
 * - template.updated: Un template a été mis à jour
 */

// POST - Receive DocuSeal webhook
router.post('/', async (req, res) => {
  try {
    const event = req.body;

    console.log('[DocuSeal Webhook] Received event:', event.event_type);
    console.log('[DocuSeal Webhook] Data:', JSON.stringify(event, null, 2));

    // Répondre rapidement à DocuSeal
    res.status(200).json({ received: true });

    // Traiter l'événement de manière asynchrone
    processWebhookEvent(event).catch(error => {
      console.error('[DocuSeal Webhook] Error processing event:', error);
    });

  } catch (error) {
    console.error('[DocuSeal Webhook] Error receiving webhook:', error);
    // Toujours renvoyer 200 pour éviter que DocuSeal ne réessaie
    res.status(200).json({ error: error.message });
  }
});

/**
 * Traite les événements webhook de manière asynchrone
 */
async function processWebhookEvent(event) {
  const { event_type, data } = event;

  switch (event_type) {
    case 'form.viewed':
      await handleFormViewed(data);
      break;

    case 'form.started':
      await handleFormStarted(data);
      break;

    case 'form.completed':
      await handleFormCompleted(data);
      break;

    case 'form.declined':
      await handleFormDeclined(data);
      break;

    case 'submission.created':
      await handleSubmissionCreated(data);
      break;

    case 'submission.completed':
      await handleSubmissionCompleted(data);
      break;

    case 'submission.expired':
      await handleSubmissionExpired(data);
      break;

    case 'submission.archived':
      await handleSubmissionArchived(data);
      break;

    case 'template.created':
      await handleTemplateCreated(data);
      break;

    case 'template.updated':
      await handleTemplateUpdated(data);
      break;

    default:
      console.log(`[DocuSeal Webhook] Unknown event type: ${event_type}`);
  }
}

// ===== HELPER FUNCTIONS =====

/**
 * Find contract by submission ID from webhook data
 */
async function findContractBySubmissionId(submissionId) {
  if (!submissionId) return null;
  return await ContractSubmission.findByDocusealId(submissionId);
}

/**
 * Find contract and signer from webhook data
 * Uses multiple matching strategies for reliability:
 * 1. Match by submitterId (most reliable - unique per signer)
 * 2. Match by email + role (handles same email with different roles)
 * 3. Match by email only (fallback)
 */
async function findContractAndSigner(data) {
  const submissionId = data.submission_id || data.id;
  const submitterId = data.id; // The individual submitter's ID
  const email = data.email || data.submitter?.email;
  const role = data.role;

  const contract = await findContractBySubmissionId(submissionId);
  if (!contract) {
    console.log(`[DocuSeal Webhook] Contract not found for submission ${submissionId}`);
    return { contract: null, signer: null };
  }

  let signer = null;

  // Strategy 1: Match by submitterId (most reliable)
  if (submitterId) {
    signer = contract.signers.find(s => s.submitterId === submitterId);
    if (signer) {
      console.log(`[DocuSeal Webhook] Matched signer by submitterId: ${submitterId} -> ${signer.role}`);
    }
  }

  // Strategy 2: Match by email + role
  if (!signer && email && role) {
    signer = contract.signers.find(s => s.email === email && s.role === role);
    if (signer) {
      console.log(`[DocuSeal Webhook] Matched signer by email+role: ${email} / ${role}`);
    }
  }

  // Strategy 3: Match by email only (fallback)
  if (!signer && email) {
    signer = contract.signers.find(s => s.email === email);
    if (signer) {
      console.log(`[DocuSeal Webhook] Matched signer by email only: ${email} -> ${signer.role}`);
    }
  }

  if (!signer) {
    console.log(`[DocuSeal Webhook] No signer found for submitterId=${submitterId}, email=${email}, role=${role}`);
  }

  return { contract, signer };
}

// ===== EVENT HANDLERS =====

async function handleFormViewed(data) {
  console.log('[DocuSeal Webhook] Form viewed:', data);

  const { contract, signer } = await findContractAndSigner(data);
  if (!contract || !signer) return;

  // Update signer status to 'opened' if not already progressed
  if (signer.status === 'pending' || signer.status === 'sent') {
    // Use submitterId for precise matching (handles same email for multiple signers)
    await contract.updateSignerStatus(
      { submitterId: signer.submitterId, email: signer.email, role: signer.role },
      'opened',
      {
        viewedAt: new Date(),
        ip: data.ip,
        userAgent: data.user_agent,
      }
    );
    console.log(`[DocuSeal Webhook] Updated signer ${signer.role} (${signer.email}) status to 'opened'`);
  }
}

async function handleFormStarted(data) {
  console.log('[DocuSeal Webhook] Form started:', data);

  const { contract, signer } = await findContractAndSigner(data);
  if (!contract || !signer) return;

  // Update signer status to 'opened' if not already progressed
  if (signer.status === 'pending' || signer.status === 'sent') {
    await contract.updateSignerStatus(
      { submitterId: signer.submitterId, email: signer.email, role: signer.role },
      'opened',
      {
        startedAt: new Date(),
      }
    );
    console.log(`[DocuSeal Webhook] Updated signer ${signer.role} (${signer.email}) status to 'opened' (started)`);
  }
}

async function handleFormCompleted(data) {
  console.log('[DocuSeal Webhook] Form completed by submitter:', data);

  const { contract, signer } = await findContractAndSigner(data);
  if (!contract || !signer) return;

  // Update signer status to 'completed'
  // Use submitterId for precise matching (handles same email for multiple signers)
  await contract.updateSignerStatus(
    { submitterId: signer.submitterId, email: signer.email, role: signer.role },
    'completed',
    {
      completedAt: new Date(),
      signatureData: data.values,
    }
  );
  console.log(`[DocuSeal Webhook] Updated signer ${signer.role} (${signer.email}) status to 'completed'`);

  // Check if this was the last signer (need to reload to get updated status)
  const updatedContract = await ContractSubmission.findById(contract._id);
  const completedCount = updatedContract.signers.filter(s => s.status === 'completed').length;
  const totalSigners = updatedContract.signers.length;
  console.log(`[DocuSeal Webhook] Signatures: ${completedCount}/${totalSigners}`);

  // Internship convention sync — transition internship status based on signer role
  if (updatedContract.category === 'internship' && updatedContract.internshipId) {
    try {
      const internship = await Internship.findById(updatedContract.internshipId);
      if (internship) {
        const ROLE_TO_STATUS = {
          'Etudiant': 'student_signed',
          'Entreprise': 'company_signed',
          'Directeur': 'director_signed',
        };
        const targetStatus = ROLE_TO_STATUS[signer.role];
        if (targetStatus) {
          await internship.transition(targetStatus, null, 'DocuSeal Webhook', `${signer.role} a signé`);
          console.log(`[DocuSeal Webhook] Internship ${internship._id} transitioned to ${targetStatus}`);

          // If fully signed, store signed document URL
          if (targetStatus === 'director_signed') {
            internship.convention.completedAt = new Date();
            await internship.save();
          }
        }
      }
    } catch (err) {
      console.error('[DocuSeal Webhook] Error syncing internship status:', err.message);
    }
  }
}

async function handleFormDeclined(data) {
  console.log('[DocuSeal Webhook] Form declined:', data);

  const { contract, signer } = await findContractAndSigner(data);
  if (!contract || !signer) return;

  // Update signer status to 'declined'
  await contract.updateSignerStatus(
    { submitterId: signer.submitterId, email: signer.email, role: signer.role },
    'declined',
    {
      declinedAt: new Date(),
      reason: data.decline_reason || 'No reason provided',
    }
  );
  console.log(`[DocuSeal Webhook] Updated signer ${signer.role} (${signer.email}) status to 'declined'`);

  // Update contract status to indicate decline
  contract.status = 'cancelled';
  contract.events.push({
    type: 'declined',
    signerEmail: signer.email,
    signerRole: signer.role,
    timestamp: new Date(),
    details: { reason: data.decline_reason },
  });
  await contract.save();

  // Internship convention — revert to approved on decline
  if (contract.category === 'internship' && contract.internshipId) {
    try {
      const internship = await Internship.findById(contract.internshipId);
      if (internship && !['draft', 'approved', 'cancelled'].includes(internship.status)) {
        await internship.transition('cancelled', null, 'DocuSeal Webhook', `Convention refusée par ${signer.role}: ${data.decline_reason || 'non spécifié'}`);
        console.log(`[DocuSeal Webhook] Internship ${internship._id} cancelled due to convention decline`);
      }
    } catch (err) {
      console.error('[DocuSeal Webhook] Error reverting internship on decline:', err.message);
    }
  }
}

async function handleSubmissionCreated(data) {
  console.log('[DocuSeal Webhook] Submission created:', data);
  // Usually already handled by our frontend when creating the contract
  // But we can update any missing data here

  const contract = await findContractBySubmissionId(data.id);
  if (!contract) {
    console.log('[DocuSeal Webhook] No contract found for new submission - might be created outside Zeno');
    return;
  }

  // Update submission slug if missing
  if (!contract.docuseal.slug && data.slug) {
    contract.docuseal.slug = data.slug;
    await contract.save();
    console.log('[DocuSeal Webhook] Updated contract slug');
  }
}

async function handleSubmissionCompleted(data) {
  console.log('[DocuSeal Webhook] Submission completed (all signatures):', data);

  const contract = await findContractBySubmissionId(data.id);
  if (!contract) {
    console.log(`[DocuSeal Webhook] Contract not found for completed submission ${data.id}`);
    return;
  }

  // Mark all signers as completed (in case we missed individual events)
  for (const signer of contract.signers) {
    if (signer.status !== 'completed') {
      signer.status = 'completed';
      signer.completedAt = new Date();
    }
  }

  // Update contract status
  contract.status = 'completed';
  contract.completedAt = new Date();

  // Store signed document URL if available
  if (data.documents && data.documents.length > 0) {
    contract.signedDocumentUrl = data.documents[0].url;
  }
  if (data.audit_log_url) {
    contract.metadata = contract.metadata || {};
    contract.metadata.auditLogUrl = data.audit_log_url;
  }

  // Add completion event
  contract.events.push({
    type: 'completed',
    timestamp: new Date(),
    details: {
      allSignersCompleted: true,
      documentsCount: data.documents?.length || 0,
    },
  });

  await contract.save();
  console.log(`[DocuSeal Webhook] Contract ${contract._id} marked as completed`);

  // Trigger automations for document signing
  if (contract.candidateId) {
    const Candidate = (await import('../models/Candidate.js')).default;
    const candidate = await Candidate.findById(contract.candidateId);
    if (candidate) {
      triggerAutomations('document_signed', { documentId: contract.templateId?.toString() }, candidate, 'candidate')
        .catch(err => console.error('[DocuSeal] Automation trigger error:', err.message));
    }
  }

  // TODO: Download and store the signed PDF in MinIO
  // TODO: Send notification to contract creator
}

async function handleSubmissionExpired(data) {
  console.log('[DocuSeal Webhook] Submission expired:', data);

  const contract = await findContractBySubmissionId(data.id);
  if (!contract) return;

  contract.status = 'expired';
  contract.events.push({
    type: 'expired',
    timestamp: new Date(),
    details: { expiredAt: data.expired_at },
  });

  await contract.save();
  console.log(`[DocuSeal Webhook] Contract ${contract._id} marked as expired`);
}

async function handleSubmissionArchived(data) {
  console.log('[DocuSeal Webhook] Submission archived:', data);

  const contract = await findContractBySubmissionId(data.id);
  if (!contract) return;

  // Add event but don't change status (archived is a side state)
  contract.events.push({
    type: 'cancelled', // Using 'cancelled' as closest match in our enum
    timestamp: new Date(),
    details: { archived: true, archivedAt: data.archived_at },
  });

  await contract.save();
  console.log(`[DocuSeal Webhook] Contract ${contract._id} archived event recorded`);
}

async function handleTemplateCreated(data) {
  console.log('[DocuSeal Webhook] Template created:', data);
  // We don't need to handle this - templates are created from Zeno
}

async function handleTemplateUpdated(data) {
  console.log('[DocuSeal Webhook] Template updated:', data);
  // We could sync template metadata here if needed
}

export default router;
