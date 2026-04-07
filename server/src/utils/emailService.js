import IntegrationConfig from '../models/IntegrationConfig.js';
import MessageTemplate from '../models/MessageTemplate.js';
import AppSettings from '../models/AppSettings.js';
import Team from '../models/Team.js';
import { replaceTemplateVariables } from './templateUtils.js';
import { sendEmail as sendViaSarbacane } from '../services/sarbacaneService.js';

/**
 * Utility service for sending emails with team-level provider routing
 * Supports Resend (default) and Sarbacane (configurable per team)
 */

/**
 * Resolve the email provider for a given team
 * @returns {{ provider: 'resend'|'sarbacane', fromEmail, fromName }}
 */
async function resolveEmailProvider(teamId) {
  if (teamId) {
    const team = await Team.findById(teamId).lean();
    if (team?.emailProvider === 'sarbacane') {
      return {
        provider: 'sarbacane',
        fromEmail: team.emailConfig?.fromEmail,
        fromName: team.emailConfig?.fromName,
      };
    }
    if (team?.emailConfig?.fromEmail) {
      return {
        provider: team.emailProvider || 'resend',
        fromEmail: team.emailConfig.fromEmail,
        fromName: team.emailConfig.fromName,
      };
    }
  }
  return { provider: 'resend', fromEmail: null, fromName: null };
}

/**
 * Send an email using a MessageTemplate
 * @param {Object} options - Email options
 * @param {string} options.templateId - MongoDB ObjectId of MessageTemplate
 * @param {string|string[]} options.to - Recipient email(s)
 * @param {Object} options.variables - Data object for template variable replacement
 * @param {string} [options.from] - Optional sender email (overrides config)
 * @param {string} [options.fromName] - Optional sender name (overrides config)
 * @param {Array} [options.tags] - Optional Resend tags for tracking
 * @returns {Promise<{success: boolean, emailId?: string, error?: string}>}
 */
export async function sendEmailWithTemplate({ templateId, to, variables, from, fromName, tags = [], teamId, recipientId }) {
  try {
    // 1. Load template
    const template = await MessageTemplate.findById(templateId);

    if (!template || !template.active) {
      return {
        success: false,
        error: 'Email template not found or inactive'
      };
    }

    // 2. Replace template variables
    const subject = replaceTemplateVariables(template.subject, variables);
    const body = replaceTemplateVariables(template.body, variables);

    // 3. Resolve provider based on team config
    const teamProvider = await resolveEmailProvider(teamId);

    // Route to Sarbacane if team is configured for it
    if (teamProvider.provider === 'sarbacane') {
      try {
        const result = await sendViaSarbacane({
          to: Array.isArray(to) ? to[0] : to,
          subject,
          html: body,
          from: from || teamProvider.fromEmail,
          fromName: fromName || teamProvider.fromName,
        });
        return { success: true, emailId: result.data?.id, provider: 'sarbacane' };
      } catch (error) {
        console.error('[EmailService] Sarbacane send failed, trying Resend fallback:', error.message);
        // Fall through to Resend
      }
    }

    // 4. Get Resend configuration
    const resendConfig = await IntegrationConfig.findOne({ key: 'resend', active: true });

    if (!resendConfig || !resendConfig.configured) {
      return {
        success: false,
        error: 'Resend is not configured'
      };
    }

    const { apiKey } = resendConfig.config;

    // Use provided from/fromName or fall back to team config or global config
    const senderEmail = from || teamProvider.fromEmail || resendConfig.config.fromEmail;
    const senderName = fromName || teamProvider.fromName || resendConfig.config.fromName;

    // 5. Build tags with recipientId for webhook correlation
    const emailTags = [
      { name: 'app', value: 'zeno-crm' },
      { name: 'template', value: template.name.replace(/[^a-zA-Z0-9_-]/g, '-') },
      ...(recipientId ? [{ name: 'recipientId', value: String(recipientId) }] : []),
      ...tags,
    ];

    // 6. Send email via Resend API
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: senderName ? `${senderName} <${senderEmail}>` : senderEmail,
        to: Array.isArray(to) ? to : [to],
        subject,
        html: body,
        tags: emailTags,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('[EmailService] Resend API error:', error);
      return {
        success: false,
        error: `Resend API error: ${error.message || response.statusText}`
      };
    }

    const data = await response.json();
    console.log(`[EmailService] Email sent successfully to ${Array.isArray(to) ? to.join(', ') : to}, ID: ${data.id}`);

    return {
      success: true,
      emailId: data.id
    };

  } catch (error) {
    console.error('[EmailService] Error sending email:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Send batch emails using a MessageTemplate
 * @param {Object} options - Batch email options
 * @param {string} options.templateId - MongoDB ObjectId of MessageTemplate
 * @param {Array<{to: string, variables: Object}>} options.recipients - Array of recipients with their variables
 * @param {string} [options.from] - Optional sender email
 * @param {string} [options.fromName] - Optional sender name
 * @param {Array} [options.commonTags] - Common tags for all emails
 * @returns {Promise<{success: number, failed: number, results: Array}>}
 */
export async function sendBatchEmailsWithTemplate({ templateId, recipients, from, fromName, commonTags = [] }) {
  const results = [];
  let successCount = 0;
  let failedCount = 0;

  for (const recipient of recipients) {
    const result = await sendEmailWithTemplate({
      templateId,
      to: recipient.to,
      variables: recipient.variables,
      from,
      fromName,
      tags: [...commonTags, ...(recipient.tags || [])]
    });

    if (result.success) {
      successCount++;
    } else {
      failedCount++;
    }

    results.push({
      to: recipient.to,
      ...result
    });
  }

  return {
    success: successCount,
    failed: failedCount,
    results
  };
}

/**
 * Send a raw email with pre-processed subject and body
 * Use this when you've already processed the template variables
 * @param {Object} options - Email options
 * @param {string|string[]} options.to - Recipient email(s)
 * @param {string} options.subject - Email subject (already processed)
 * @param {string} options.html - Email body HTML (already processed)
 * @param {string} [options.from] - Optional sender email (overrides config)
 * @param {string} [options.fromName] - Optional sender name (overrides config)
 * @param {string} [options.replyTo] - Optional reply-to address
 * @param {Array} [options.tags] - Optional Resend tags for tracking
 * @returns {Promise<{success: boolean, emailId?: string, error?: string}>}
 */
export async function sendRawEmail({ to, subject, html, from, fromName, replyTo, tags = [], teamId, recipientId }) {
  try {
    // Resolve provider based on team config
    const teamProvider = await resolveEmailProvider(teamId);

    // Route to Sarbacane if team is configured for it
    if (teamProvider.provider === 'sarbacane') {
      try {
        const result = await sendViaSarbacane({
          to: Array.isArray(to) ? to[0] : to,
          subject,
          html,
          from: from || teamProvider.fromEmail,
          fromName: fromName || teamProvider.fromName,
        });
        return { success: true, emailId: result.data?.id, provider: 'sarbacane' };
      } catch (error) {
        console.error('[EmailService] Sarbacane send failed, trying Resend fallback:', error.message);
      }
    }

    // Get Resend configuration
    const resendConfig = await IntegrationConfig.findOne({ key: 'resend', active: true });

    if (!resendConfig || !resendConfig.configured) {
      return {
        success: false,
        error: 'Resend is not configured'
      };
    }

    const { apiKey } = resendConfig.config;

    // Use provided from/fromName or fall back to team config or global config
    const senderEmail = from || teamProvider.fromEmail || resendConfig.config.fromEmail;
    const senderName = fromName || teamProvider.fromName || resendConfig.config.fromName;

    // Build email payload
    const emailPayload = {
      from: senderName ? `${senderName} <${senderEmail}>` : senderEmail,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      tags: [
        { name: 'app', value: 'zeno-crm' },
        ...(recipientId ? [{ name: 'recipientId', value: String(recipientId) }] : []),
        ...tags,
      ],
    };

    // Add reply-to if provided
    if (replyTo) {
      emailPayload.reply_to = replyTo;
    }

    // Send email via Resend API
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailPayload),
    });

    if (!response.ok) {
      const error = await response.json();
      console.error('[EmailService] Resend API error:', error);
      return {
        success: false,
        error: `Resend API error: ${error.message || response.statusText}`
      };
    }

    const data = await response.json();
    console.log(`[EmailService] Email sent successfully to ${Array.isArray(to) ? to.join(', ') : to}, ID: ${data.id}`);

    return {
      success: true,
      emailId: data.id
    };

  } catch (error) {
    console.error('[EmailService] Error sending email:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Get default email settings for a specific module
 * @param {string} module - Module name (e.g., 'admission')
 * @returns {Promise<{fromEmail?: string, fromName?: string}>}
 */
export async function getModuleEmailSettings(module) {
  try {
    const settings = await AppSettings.findOne({ key: 'default' });

    if (!settings || !settings[module]) {
      return {};
    }

    return {
      fromEmail: settings[module].resendFromEmail,
      fromName: settings[module].resendFromName
    };
  } catch (error) {
    console.error('[EmailService] Error loading module settings:', error);
    return {};
  }
}
