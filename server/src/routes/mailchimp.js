import express from 'express';
import mailchimpTransactional from '@mailchimp/mailchimp_transactional';
import IntegrationConfig from '../models/IntegrationConfig.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);

/**
 * Send email via Mailchimp Transactional API
 * POST /api/mailchimp/send
 */
router.post('/send', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        to: { type: "string" },
        subject: { type: "string" },
        body: { type: "string" },
        templateId: { type: "string" },
        candidateId: { type: "string" }
      }
    }}}
  } */
  try {
    const { to, subject, body, templateId, candidateId } = req.body;

    // Validate input
    if (!to || !subject || !body) {
      return res.status(400).json({
        error: 'Missing required fields: to, subject, body'
      });
    }

    // Get Mailchimp configuration from database
    const mailchimpConfig = await IntegrationConfig.findOne({ key: 'mailchimp' });

    if (!mailchimpConfig || !mailchimpConfig.configured) {
      return res.status(400).json({
        error: 'Mailchimp is not configured. Please configure it in Settings → Integrations.'
      });
    }

    const { apiKey } = mailchimpConfig.config;

    if (!apiKey) {
      return res.status(400).json({
        error: 'Mailchimp API Key is missing from configuration.'
      });
    }

    // Initialize Mailchimp client
    const mailchimp = mailchimpTransactional(apiKey);

    // Prepare email message
    const message = {
      from_email: 'admissions@epitech.africa',
      from_name: 'Epitech Africa',
      subject: subject,
      text: body,
      html: body.replace(/\n/g, '<br>'), // Simple HTML conversion
      to: [
        {
          email: to,
          type: 'to'
        }
      ],
      metadata: {
        templateId: templateId || 'none',
        candidateId: candidateId || 'none',
      }
    };

    // Send email
    const result = await mailchimp.messages.send({
      message: message
    });

    console.log('[Mailchimp] Email sent successfully:', {
      to,
      subject,
      templateId,
      result: result[0]
    });

    res.json({
      success: true,
      message: 'Email sent successfully',
      data: {
        messageId: result[0]._id,
        status: result[0].status,
        email: result[0].email,
        rejectReason: result[0].reject_reason
      }
    });

  } catch (error) {
    console.error('[Mailchimp] Error sending email:', error);

    // Handle Mailchimp-specific errors
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Invalid Mailchimp configuration or request data',
        details: error.message
      });
    }

    if (error.status === 401) {
      return res.status(401).json({
        error: 'Invalid Mailchimp API Key. Please check your configuration.',
        details: error.message
      });
    }

    res.status(500).json({
      error: 'Failed to send email via Mailchimp',
      details: error.message
    });
  }
});

/**
 * Send bulk emails via Mailchimp
 * POST /api/mailchimp/send-bulk
 */
router.post('/send-bulk', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        recipients: { type: "array", items: { type: "object", properties: { email: { type: "string" }, candidateId: { type: "string" } } } },
        subject: { type: "string" },
        body: { type: "string" },
        templateId: { type: "string" }
      }
    }}}
  } */
  try {
    const { recipients, subject, body, templateId } = req.body;

    // Validate input
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({
        error: 'Recipients must be a non-empty array'
      });
    }

    if (!subject || !body) {
      return res.status(400).json({
        error: 'Missing required fields: subject, body'
      });
    }

    // Get Mailchimp configuration
    const mailchimpConfig = await IntegrationConfig.findOne({ key: 'mailchimp' });

    if (!mailchimpConfig || !mailchimpConfig.configured) {
      return res.status(400).json({
        error: 'Mailchimp is not configured'
      });
    }

    const { apiKey } = mailchimpConfig.config;

    if (!apiKey) {
      return res.status(400).json({
        error: 'Mailchimp API Key is missing'
      });
    }

    // Initialize Mailchimp client
    const mailchimp = mailchimpTransactional(apiKey);

    // Send emails in parallel
    const sendPromises = recipients.map(async (recipient) => {
      const message = {
        from_email: 'admissions@epitech.africa',
        from_name: 'Epitech Africa',
        subject: subject,
        text: body,
        html: body.replace(/\n/g, '<br>'),
        to: [
          {
            email: recipient.email,
            type: 'to'
          }
        ],
        metadata: {
          templateId: templateId || 'none',
          candidateId: recipient.candidateId || 'none',
        }
      };

      try {
        const result = await mailchimp.messages.send({ message });
        return {
          email: recipient.email,
          success: true,
          status: result[0].status,
          messageId: result[0]._id
        };
      } catch (error) {
        console.error(`[Mailchimp] Failed to send to ${recipient.email}:`, error.message);
        return {
          email: recipient.email,
          success: false,
          error: error.message
        };
      }
    });

    const results = await Promise.all(sendPromises);

    const successCount = results.filter(r => r.success).length;
    const failedCount = results.filter(r => !r.success).length;

    console.log('[Mailchimp] Bulk send completed:', {
      total: recipients.length,
      success: successCount,
      failed: failedCount
    });

    res.json({
      success: true,
      message: `Sent ${successCount} emails, ${failedCount} failed`,
      data: {
        total: recipients.length,
        successCount,
        failedCount,
        results
      }
    });

  } catch (error) {
    console.error('[Mailchimp] Bulk send error:', error);
    res.status(500).json({
      error: 'Failed to send bulk emails',
      details: error.message
    });
  }
});

/**
 * Test Mailchimp connection
 * POST /api/mailchimp/test
 */
router.post('/test', async (req, res) => {
  // #swagger.requestBody = false
  try {
    // Get Mailchimp configuration
    const mailchimpConfig = await IntegrationConfig.findOne({ key: 'mailchimp' });

    if (!mailchimpConfig || !mailchimpConfig.configured) {
      return res.status(400).json({
        error: 'Mailchimp is not configured',
        configured: false
      });
    }

    const { apiKey } = mailchimpConfig.config;

    if (!apiKey) {
      return res.status(400).json({
        error: 'Mailchimp API Key is missing',
        configured: false
      });
    }

    // Initialize Mailchimp client
    const mailchimp = mailchimpTransactional(apiKey);

    // Ping API to test connection
    const pingResult = await mailchimp.users.ping();

    console.log('[Mailchimp] Connection test successful:', pingResult);

    res.json({
      success: true,
      message: 'Mailchimp connection successful',
      data: {
        response: pingResult.PING,
        configured: true
      }
    });

  } catch (error) {
    console.error('[Mailchimp] Connection test failed:', error);

    if (error.status === 401) {
      return res.status(401).json({
        error: 'Invalid API Key',
        configured: false,
        details: error.message
      });
    }

    res.status(500).json({
      error: 'Connection test failed',
      configured: false,
      details: error.message
    });
  }
});

export default router;
