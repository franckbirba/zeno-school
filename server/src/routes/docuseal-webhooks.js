import express from 'express';

const router = express.Router();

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

// ===== EVENT HANDLERS =====

async function handleFormViewed(data) {
  console.log('[DocuSeal Webhook] Form viewed:', data);
  // TODO: Mettre à jour le statut du document dans le CRM
  // Status: 'sent' -> 'viewed'
}

async function handleFormStarted(data) {
  console.log('[DocuSeal Webhook] Form started:', data);
  // TODO: Mettre à jour le statut du document
  // Status: 'viewed' -> 'in_progress'
}

async function handleFormCompleted(data) {
  console.log('[DocuSeal Webhook] Form completed by submitter:', data);
  // TODO: Mettre à jour le statut du signataire spécifique
  // Si tous les signataires ont signé, changer status à 'completed'
}

async function handleFormDeclined(data) {
  console.log('[DocuSeal Webhook] Form declined:', data);
  // TODO: Mettre à jour le statut du document
  // Status: any -> 'declined'
}

async function handleSubmissionCreated(data) {
  console.log('[DocuSeal Webhook] Submission created:', data);
  // Déjà géré côté frontend lors de l'envoi
}

async function handleSubmissionCompleted(data) {
  console.log('[DocuSeal Webhook] Submission completed (all signatures):', data);
  // TODO: Mettre à jour le statut du document
  // Status: 'in_progress' -> 'completed'
  // Télécharger le PDF final et le stocker
}

async function handleSubmissionExpired(data) {
  console.log('[DocuSeal Webhook] Submission expired:', data);
  // TODO: Mettre à jour le statut du document
  // Status: any -> 'expired'
}

async function handleSubmissionArchived(data) {
  console.log('[DocuSeal Webhook] Submission archived:', data);
  // TODO: Mettre à jour le statut du document
  // Status: any -> 'archived'
}

async function handleTemplateCreated(data) {
  console.log('[DocuSeal Webhook] Template created:', data);
  // TODO: Synchroniser les templates dans le CRM
}

async function handleTemplateUpdated(data) {
  console.log('[DocuSeal Webhook] Template updated:', data);
  // TODO: Synchroniser les templates dans le CRM
}

export default router;
