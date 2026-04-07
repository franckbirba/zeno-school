import express from 'express';
import { trackEvent } from '../services/trackingService.js';
import { verifyWebhookSignature } from '../middleware/webhookAuth.js';

const router = express.Router();

// Verify Resend webhook signature (configured in Settings → Integrations → Resend → webhookSecret)
router.use(verifyWebhookSignature({
  header: 'svix-signature',
  integrationKey: 'resend',
  secretField: 'webhookSecret',
  algorithm: 'sha256',
}));

/**
 * Resend Webhook handler
 * Doc: https://resend.com/docs/dashboard/webhooks/introduction
 *
 * Events:
 * - email.sent, email.delivered, email.delivery_delayed
 * - email.opened, email.clicked
 * - email.bounced, email.complained
 */

// POST — Receive Resend webhook
router.post('/', async (req, res) => {
  try {
    const event = req.body;

    console.log('[Resend Webhook] Received event:', event.type);

    // Respond immediately
    res.status(200).json({ received: true });

    // Process asynchronously
    processResendEvent(event).catch(error => {
      console.error('[Resend Webhook] Error processing event:', error);
    });
  } catch (error) {
    console.error('[Resend Webhook] Error:', error);
    res.status(200).json({ error: error.message });
  }
});

async function processResendEvent(event) {
  const { type, data } = event;

  const actionMap = {
    'email.sent': 'email_sent',
    'email.delivered': 'email_delivered',
    'email.delivery_delayed': 'email_delayed',
    'email.opened': 'email_opened',
    'email.clicked': 'email_clicked',
    'email.bounced': 'email_bounced',
    'email.complained': 'email_complained',
  };

  const action = actionMap[type];
  if (!action) {
    console.log(`[Resend Webhook] Unknown event type: ${type}`);
    return;
  }

  // Extract recipient email
  const recipientEmail = data.to?.[0] || data.email;

  // Extract recipientId from tags if available
  const recipientIdTag = data.tags?.find(t => t.name === 'recipientId');
  const recipientId = recipientIdTag?.value;

  trackEvent({
    category: 'email',
    action,
    actorType: 'candidate',
    actorId: recipientId || undefined,
    actorEmail: recipientEmail,
    metadata: {
      provider: 'resend',
      emailId: data.email_id || data.id,
      subject: data.subject,
      from: data.from,
      to: data.to,
      // Click-specific data
      ...(type === 'email.clicked' ? { linkClicked: data.click?.link } : {}),
      // Bounce-specific data
      ...(type === 'email.bounced' ? { bounceType: data.bounce?.type } : {}),
      // Tags for correlation
      tags: data.tags,
    },
    timestamp: data.created_at ? new Date(data.created_at) : new Date(),
  });

  console.log(`[Resend Webhook] Tracked ${action} for ${recipientEmail}`);
}

export default router;
