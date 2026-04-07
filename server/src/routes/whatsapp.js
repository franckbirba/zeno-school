import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import {
  testConnection,
  sendTemplateMessage,
  sendTextMessage,
  getMessageTemplates,
} from '../services/whatsappService.js';
import { trackEvent } from '../services/trackingService.js';

const router = express.Router();
router.use(authenticateToken);

// POST /api/whatsapp/send — send free-form text message (within 24h window)
router.post('/send', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        to: { type: "string" },
        text: { type: "string" },
        candidateId: { type: "string" },
        campaignId: { type: "string" }
      }
    }}}
  } */
  try {
    const { to, text, candidateId, campaignId } = req.body;
    if (!to || !text) {
      return res.status(400).json({ error: 'to and text are required' });
    }

    const result = await sendTextMessage(to, text);

    // Track the event
    trackEvent({
      category: 'whatsapp',
      action: 'wa_sent',
      actorType: 'staff',
      actorId: req.user.id,
      actorEmail: req.user.email,
      campaignId,
      metadata: {
        messageId: result.messageId,
        recipientPhone: to,
        candidateId,
        type: 'text',
      },
    });

    res.json(result);
  } catch (error) {
    console.error('[WhatsApp] Error sending message:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/whatsapp/send-template — send template message
router.post('/send-template', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        to: { type: "string" },
        templateName: { type: "string" },
        languageCode: { type: "string" },
        components: { type: "array" },
        candidateId: { type: "string" },
        campaignId: { type: "string" }
      }
    }}}
  } */
  try {
    const { to, templateName, languageCode, components, candidateId, campaignId } = req.body;
    if (!to || !templateName) {
      return res.status(400).json({ error: 'to and templateName are required' });
    }

    const result = await sendTemplateMessage(to, templateName, languageCode, components);

    // Track the event
    trackEvent({
      category: 'whatsapp',
      action: 'wa_template_sent',
      actorType: 'staff',
      actorId: req.user.id,
      actorEmail: req.user.email,
      campaignId,
      metadata: {
        messageId: result.messageId,
        recipientPhone: to,
        candidateId,
        templateName,
        type: 'template',
      },
    });

    res.json(result);
  } catch (error) {
    console.error('[WhatsApp] Error sending template message:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/whatsapp/templates — list approved templates from Meta
router.get('/templates', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const templates = await getMessageTemplates();
    res.json(templates);
  } catch (error) {
    console.error('[WhatsApp] Error fetching templates:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/whatsapp/test — test API connection
router.post('/test', requireRole('admin', 'director'), async (req, res) => {
  // #swagger.requestBody = false
  try {
    const result = await testConnection();
    res.json(result);
  } catch (error) {
    console.error('[WhatsApp] Connection test failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
