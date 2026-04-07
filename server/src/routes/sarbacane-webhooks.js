import express from 'express';
import { trackEvent } from '../services/trackingService.js';
import { verifyWebhookToken } from '../middleware/webhookAuth.js';

const router = express.Router();

// Verify shared webhook token (configured in Settings → Integrations → Sarbacane → webhookSecret)
router.use(verifyWebhookToken('sarbacane', 'webhookSecret'));

/**
 * Sarbacane Webhook endpoint
 * Receives email events from Sarbacane (if configured in their dashboard)
 *
 * POST /webhooks/sarbacane
 * No auth — registered before auth middleware (like DocuSeal)
 */
router.post('/', async (req, res) => {
  // Respond immediately
  res.status(200).json({ received: true });

  try {
    const event = req.body;

    if (!event || !event.type) {
      console.warn('[SarbacaneWebhook] Invalid event payload');
      return;
    }

    // Map Sarbacane event types to tracking actions
    const actionMap = {
      'sent': 'email_sent',
      'delivered': 'email_delivered',
      'opened': 'email_opened',
      'clicked': 'email_clicked',
      'bounced': 'email_bounced',
      'unsubscribed': 'email_unsubscribed',
      'complained': 'email_complained',
    };

    const action = actionMap[event.type];
    if (!action) {
      console.log(`[SarbacaneWebhook] Unhandled event type: ${event.type}`);
      return;
    }

    await trackEvent({
      category: 'email',
      action,
      actorType: 'candidate',
      actorEmail: event.email || event.recipient,
      metadata: {
        provider: 'sarbacane',
        campaignId: event.campaignId,
        subject: event.subject,
        url: event.url, // for click events
        reason: event.reason, // for bounce events
        messageId: event.messageId,
      },
      timestamp: event.timestamp ? new Date(event.timestamp) : new Date(),
    });
  } catch (error) {
    console.error('[SarbacaneWebhook] Processing error:', error);
  }
});

export default router;
