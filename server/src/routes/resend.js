import express from 'express';
import IntegrationConfig from '../models/IntegrationConfig.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Require authentication and staff roles for all resend routes
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff'));

// Helper function to get Resend config from database
async function getResendConfig() {
  const config = await IntegrationConfig.findOne({ key: 'resend', active: true });

  if (!config || !config.configured) {
    throw new Error('Resend is not configured. Please configure it in Settings > Integrations.');
  }

  const { apiKey } = config.config;

  if (!apiKey) {
    throw new Error('Resend configuration is incomplete (missing apiKey).');
  }

  return { apiKey };
}

// GET - Get configured domains from Resend
router.get('/domains', async (req, res) => {
  try {
    const { apiKey } = await getResendConfig();

    console.log('[Resend Domains] Fetching domains with API key:', apiKey.substring(0, 10) + '...');

    const response = await fetch('https://api.resend.com/domains', {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });

    console.log('[Resend Domains] API Response status:', response.status, response.statusText);

    if (!response.ok) {
      const error = await response.json();
      console.error('[Resend Domains] API Error:', error);
      return res.status(400).json({
        success: false,
        message: `Resend API error: ${error.message || response.statusText}`,
        error: error,
      });
    }

    const data = await response.json();

    console.log('[Resend Domains] Response:', JSON.stringify(data, null, 2));

    // Filtrer uniquement les domaines avec sending activé
    const activeDomains = data.data.filter(domain =>
      domain.capabilities && domain.capabilities.sending === 'enabled'
    );

    console.log(`[Resend Domains] Found ${data.data.length} total domains, ${activeDomains.length} with sending enabled`);

    res.json({
      success: true,
      domains: activeDomains.map(d => ({
        id: d.id,
        name: d.name,
        status: d.status,
        region: d.region,
        createdAt: d.created_at,
        capabilities: d.capabilities,
      })),
    });

  } catch (error) {
    console.error('Resend domains error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching Resend domains',
      error: error.message
    });
  }
});

// POST - Test Resend connection
router.post('/test', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        apiKey: { type: "string" },
        fromEmail: { type: "string" },
        fromName: { type: "string" }
      }
    }}}
  } */
  try {
    const { apiKey, fromEmail, fromName } = req.body;

    if (!apiKey || !fromEmail) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: apiKey, fromEmail'
      });
    }

    // Test API call to Resend
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `${fromName || 'Zeno'} <${fromEmail}>`,
        to: [fromEmail], // Send test email to the configured address
        subject: 'Resend Integration Test - Zeno',
        html: `
          <h1>✅ Resend Integration Test Successful!</h1>
          <p>Your Resend integration is configured correctly.</p>
          <p><strong>From:</strong> ${fromName || 'Zeno'} &lt;${fromEmail}&gt;</p>
          <p><strong>Time:</strong> ${new Date().toISOString()}</p>
          <hr>
          <p style="color: #666; font-size: 12px;">This is an automated test email from Zeno's Zeno CRM.</p>
        `,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      return res.status(400).json({
        success: false,
        message: `Resend API error: ${error.message || response.statusText}`,
        error: error,
      });
    }

    const data = await response.json();

    res.json({
      success: true,
      message: 'Test email sent successfully! Check your inbox.',
      emailId: data.id,
    });

  } catch (error) {
    console.error('Resend test error:', error);
    res.status(500).json({
      success: false,
      message: 'Error testing Resend connection',
      error: error.message
    });
  }
});

// POST - Send email via Resend
router.post('/send', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        to: { type: "string" },
        from: { type: "string" },
        fromName: { type: "string" },
        subject: { type: "string" },
        html: { type: "string" },
        text: { type: "string" },
        replyTo: { type: "string" },
        tags: { type: "array", items: { type: "object" } }
      }
    }}}
  } */
  try {
    const { apiKey } = await getResendConfig();

    const { to, from, fromName, subject, html, text, replyTo, tags } = req.body;

    if (!to || !subject || (!html && !text)) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: to, subject, and (html or text)'
      });
    }

    if (!from) {
      return res.status(400).json({
        success: false,
        message: 'Missing required field: from (email address)'
      });
    }

    // Send email via Resend API
    const fromString = fromName ? `${fromName} <${from}>` : from;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromString,
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
        text,
        reply_to: replyTo,
        tags: tags || [
          { name: 'app', value: 'zeno-crm' },
          { name: 'env', value: process.env.NODE_ENV || 'development' }
        ],
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      return res.status(400).json({
        success: false,
        message: `Resend API error: ${error.message || response.statusText}`,
        error: error,
      });
    }

    const data = await response.json();

    res.json({
      success: true,
      emailId: data.id,
      message: 'Email sent successfully'
    });

  } catch (error) {
    console.error('Resend send error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error sending email',
      error: error.message
    });
  }
});

// POST - Send batch emails via Resend
router.post('/send-batch', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        emails: { type: "array", items: { type: "object", properties: { to: { type: "string" }, from: { type: "string" }, fromName: { type: "string" }, subject: { type: "string" }, html: { type: "string" }, text: { type: "string" }, replyTo: { type: "string" }, tags: { type: "array" } } } }
      }
    }}}
  } */
  try {
    const { apiKey } = await getResendConfig();

    const { emails } = req.body;

    if (!Array.isArray(emails) || emails.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing required field: emails (array)'
      });
    }

    // Validate each email
    for (const email of emails) {
      if (!email.to || !email.from || !email.subject || (!email.html && !email.text)) {
        return res.status(400).json({
          success: false,
          message: 'Each email must have: to, from, subject, and (html or text)'
        });
      }
    }

    // Send batch via Resend API
    const response = await fetch('https://api.resend.com/emails/batch', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(
        emails.map(email => {
          const fromString = email.fromName ? `${email.fromName} <${email.from}>` : email.from;
          return {
            from: fromString,
            to: Array.isArray(email.to) ? email.to : [email.to],
            subject: email.subject,
            html: email.html,
            text: email.text,
            reply_to: email.replyTo,
            tags: email.tags || [
              { name: 'app', value: 'zeno-crm' },
              { name: 'env', value: process.env.NODE_ENV || 'development' }
            ],
          };
        })
      ),
    });

    if (!response.ok) {
      const error = await response.json();
      return res.status(400).json({
        success: false,
        message: `Resend API error: ${error.message || response.statusText}`,
        error: error,
      });
    }

    const data = await response.json();

    res.json({
      success: true,
      data: data.data,
      message: `${emails.length} emails sent successfully`
    });

  } catch (error) {
    console.error('Resend batch send error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error sending batch emails',
      error: error.message
    });
  }
});

export default router;
