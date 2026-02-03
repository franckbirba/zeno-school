import IntegrationConfig from '../models/IntegrationConfig.js';
import MessageTemplate from '../models/MessageTemplate.js';
import AppSettings from '../models/AppSettings.js';
import { replaceTemplateVariables } from './templateUtils.js';

/**
 * Utility service for sending emails via Resend with template support
 */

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
export async function sendEmailWithTemplate({ templateId, to, variables, from, fromName, tags = [] }) {
  try {
    // 1. Load template
    const template = await MessageTemplate.findById(templateId);

    if (!template || !template.active) {
      return {
        success: false,
        error: 'Email template not found or inactive'
      };
    }

    // 2. Get Resend configuration
    const resendConfig = await IntegrationConfig.findOne({ key: 'resend', active: true });

    if (!resendConfig || !resendConfig.configured) {
      return {
        success: false,
        error: 'Resend is not configured'
      };
    }

    const { apiKey } = resendConfig.config;

    // Use provided from/fromName or fall back to config
    const senderEmail = from || resendConfig.config.fromEmail;
    const senderName = fromName || resendConfig.config.fromName;

    // 3. Replace template variables
    const subject = replaceTemplateVariables(template.subject, variables);
    const body = replaceTemplateVariables(template.body, variables);

    // 4. Send email via Resend API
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
        tags: [
          { name: 'app', value: 'zeno-crm' },
          { name: 'template', value: template.name.replace(/[^a-zA-Z0-9_-]/g, '-') },
          ...tags,
        ],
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
export async function sendRawEmail({ to, subject, html, from, fromName, replyTo, tags = [] }) {
  try {
    // Get Resend configuration
    const resendConfig = await IntegrationConfig.findOne({ key: 'resend', active: true });

    if (!resendConfig || !resendConfig.configured) {
      return {
        success: false,
        error: 'Resend is not configured'
      };
    }

    const { apiKey } = resendConfig.config;

    // Use provided from/fromName or fall back to config
    const senderEmail = from || resendConfig.config.fromEmail;
    const senderName = fromName || resendConfig.config.fromName;

    // Build email payload
    const emailPayload = {
      from: senderName ? `${senderName} <${senderEmail}>` : senderEmail,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      tags: [
        { name: 'app', value: 'zeno-crm' },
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
