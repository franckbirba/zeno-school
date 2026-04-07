import mongoose from 'mongoose';

const integrationConfigSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
    enum: ['docuseal', 'odoo', 'fillout', 'airtable', 'smtp', 'resend', 'mailchimp', 'sarbacane', 'ga4', 'whatsapp', 'metricool'],
  },
  name: {
    type: String,
    required: true,
  },
  description: String,
  configured: {
    type: Boolean,
    default: false,
  },
  active: {
    type: Boolean,
    default: true,
  },

  // Configuration data (varies by integration)
  config: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },

  // Examples of common config fields:
  // Moodle: { baseUrl, adminToken, userId, courseId }
  // Formbricks: { baseUrl, environmentId, apiKey }
  // DocuSeal: { baseUrl, apiKey }
  // Odoo: { baseUrl, database, username, apiKey }
  // Fillout: { apiKey, formId }
  // Airtable: { apiKey, baseId, tableId }
  // SMTP: { host, port, secure, user, pass }
  // Resend: { apiKey, fromEmail, fromName }

  // Last sync/test info
  lastTested: Date,
  lastSync: Date,
  testStatus: {
    type: String,
    enum: ['success', 'failed', 'pending', 'not_tested'],
    default: 'not_tested',
  },
  testMessage: String,

  // Metadata
  configuredBy: String,
  lastModifiedBy: String,
}, {
  timestamps: true,
});

// Indexes
// Note: key already has unique: true in schema (no need for duplicate index)
integrationConfigSchema.index({ configured: 1, active: 1 });

const IntegrationConfig = mongoose.model('IntegrationConfig', integrationConfigSchema);

export default IntegrationConfig;
