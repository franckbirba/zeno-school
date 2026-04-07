import express from 'express';
import { trackEvent } from '../services/trackingService.js';
import { getWebhookVerifyToken } from '../services/whatsappService.js';
import { verifyWebhookSignature } from '../middleware/webhookAuth.js';

const router = express.Router();

/**
 * GET — Webhook verification (required by Meta)
 * Meta sends a GET request with hub.mode, hub.verify_token, hub.challenge
 */
router.get('/', async (req, res) => {
  try {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe') {
      const verifyToken = await getWebhookVerifyToken();
      if (token === verifyToken) {
        console.log('[WhatsApp Webhook] Verification successful');
        return res.status(200).send(challenge);
      }
    }

    console.warn('[WhatsApp Webhook] Verification failed');
    res.sendStatus(403);
  } catch (error) {
    console.error('[WhatsApp Webhook] Verification error:', error);
    res.sendStatus(500);
  }
});

/**
 * POST — Receive webhook events from Meta
 * Events: messages (incoming), statuses (delivery receipts)
 * Meta signs payloads with X-Hub-Signature-256 using the app secret.
 */
router.post('/', verifyWebhookSignature({
  header: 'x-hub-signature-256',
  integrationKey: 'whatsapp',
  secretField: 'appSecret',
  algorithm: 'sha256',
  prefix: 'sha256=',
}), async (req, res) => {
  try {
    // Always respond 200 immediately
    res.sendStatus(200);

    const body = req.body;
    if (body.object !== 'whatsapp_business_account') return;

    // Process each entry
    for (const entry of body.entry || []) {
      for (const change of entry.changes || []) {
        if (change.field !== 'messages') continue;

        const value = change.value;

        // Process message status updates (delivery receipts)
        for (const status of value.statuses || []) {
          await processStatus(status, value.metadata);
        }

        // Process incoming messages
        for (const message of value.messages || []) {
          await processIncomingMessage(message, value.metadata, value.contacts);
        }
      }
    }
  } catch (error) {
    console.error('[WhatsApp Webhook] Error:', error);
  }
});

/**
 * Process delivery status updates
 * status.status: 'sent' | 'delivered' | 'read' | 'failed'
 */
async function processStatus(status, metadata) {
  const actionMap = {
    sent: 'wa_sent_confirmed',
    delivered: 'wa_delivered',
    read: 'wa_read',
    failed: 'wa_failed',
  };

  const action = actionMap[status.status];
  if (!action) return;

  console.log(`[WhatsApp Webhook] Status: ${status.status} for message ${status.id} to ${status.recipient_id}`);

  trackEvent({
    category: 'whatsapp',
    action,
    actorType: 'candidate', // recipient is typically a candidate
    actorEmail: null, // We only have phone number here
    metadata: {
      messageId: status.id,
      recipientPhone: status.recipient_id,
      phoneNumberId: metadata?.phone_number_id,
      timestamp: status.timestamp,
      errors: status.errors,
    },
    timestamp: status.timestamp ? new Date(parseInt(status.timestamp) * 1000) : new Date(),
  });
}

/**
 * Process incoming messages from candidates
 */
async function processIncomingMessage(message, metadata, contacts) {
  const contact = contacts?.find(c => c.wa_id === message.from);
  const contactName = contact?.profile?.name;

  console.log(`[WhatsApp Webhook] Incoming message from ${message.from} (${contactName}): ${message.type}`);

  trackEvent({
    category: 'whatsapp',
    action: 'wa_received',
    actorType: 'candidate',
    metadata: {
      messageId: message.id,
      senderPhone: message.from,
      senderName: contactName,
      messageType: message.type,
      phoneNumberId: metadata?.phone_number_id,
      // Include text content for text messages
      ...(message.type === 'text' ? { textBody: message.text?.body } : {}),
    },
    timestamp: message.timestamp ? new Date(parseInt(message.timestamp) * 1000) : new Date(),
  });

  // TODO: Forward to chat system or notify admission team via socket
}

export default router;
