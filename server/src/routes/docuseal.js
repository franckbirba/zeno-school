import express from 'express';
import axios from 'axios';
import { randomBytes } from 'crypto';
import IntegrationConfig from '../models/IntegrationConfig.js';
import pkg from 'pg';
const { Pool } = pkg;

const router = express.Router();

// PostgreSQL connection pool for direct DocuSeal DB access
let pgPool = null;

async function getDocuSealPgPool() {
  if (!pgPool) {
    pgPool = new Pool({
      host: process.env.DOCUSEAL_PG_HOST || 'localhost',
      port: process.env.DOCUSEAL_PG_PORT || 5432,
      database: process.env.DOCUSEAL_PG_DATABASE || 'docuseal',
      user: process.env.DOCUSEAL_PG_USER || 'docuseal',
      password: process.env.DOCUSEAL_PG_PASSWORD || 'docuseal_password',
    });
  }
  return pgPool;
}

// Helper function to get DocuSeal config from database
async function getDocuSealConfig() {
  const config = await IntegrationConfig.findOne({ key: 'docuseal', active: true });

  if (!config || !config.configured) {
    throw new Error('DocuSeal is not configured. Please configure it in Settings > Integrations.');
  }

  let { baseUrl, apiKey } = config.config;

  if (!baseUrl || !apiKey) {
    throw new Error('DocuSeal configuration is incomplete (missing baseUrl or apiKey).');
  }

  // Remove trailing slash from baseUrl
  baseUrl = baseUrl.replace(/\/$/, '');

  return { baseUrl, apiKey };
}

// POST - Create template with fields (Direct PostgreSQL access - bypasses API limitations)
router.post('/templates', async (req, res) => {
  const pool = await getDocuSealPgPool();
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { name, pdfBase64, signers, fields } = req.body;

    if (!name || !pdfBase64) {
      return res.status(400).json({
        message: 'Missing required fields: name, pdfBase64'
      });
    }

    // Clean base64 string
    const cleanBase64 = pdfBase64.includes(',') ? pdfBase64.split(',')[1] : pdfBase64;
    const pdfBuffer = Buffer.from(cleanBase64, 'base64');

    // Generate unique IDs
    const attachmentUuid = randomBytes(16).toString('hex').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5');
    const blobKey = randomBytes(16).toString('hex');
    const templateSlug = randomBytes(8).toString('base64url').substring(0, 14);

    // Step 1: Insert PDF into active_storage_blobs
    const blobResult = await client.query(
      `INSERT INTO active_storage_blobs
       (key, filename, content_type, metadata, service_name, byte_size, checksum, created_at, uuid)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), $8)
       RETURNING id`,
      [blobKey, `${name}.pdf`, 'application/pdf', '{}', 'local', pdfBuffer.length, '', attachmentUuid]
    );
    const blobId = blobResult.rows[0].id;

    // Step 2: Save PDF file to disk (DocuSeal storage directory)
    const fs = await import('fs');
    const path = await import('path');
    const storageDir = process.env.DOCUSEAL_STORAGE_DIR || '/data/storage';
    const blobDir = path.join(storageDir, blobKey.substring(0, 2), blobKey.substring(2, 4));
    await fs.promises.mkdir(blobDir, { recursive: true });
    await fs.promises.writeFile(path.join(blobDir, blobKey), pdfBuffer);

    // Step 3: Prepare submitters
    const signersList = signers && signers.length > 0 ? signers : [{ id: 1, name: 'Signer' }];
    const templateSubmitters = signersList.map(signer => ({
      name: signer.name,
      uuid: randomBytes(16).toString('hex').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5')
    }));

    // Step 4: Prepare fields with correct mapping
    const templateFields = [];
    if (fields && fields.length > 0) {
      signersList.forEach(signer => {
        const submitter = templateSubmitters.find(s => s.name === signer.name);
        const signerFields = fields.filter(field => !field.signerId || field.signerId === signer.id);

        signerFields.forEach(field => {
          templateFields.push({
            uuid: randomBytes(16).toString('hex').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5'),
            submitter_uuid: submitter.uuid,
            name: field.name, // Nom exact du champ CRM
            type: field.type || 'text',
            required: field.required !== false,
            preferences: {},
            areas: [{
              x: field.x,
              y: field.y,
              w: field.w,
              h: field.h,
              page: field.page || 0,
              attachment_uuid: attachmentUuid
            }]
          });
        });
      });
    }

    // Step 5: Create template in database
    const schema = [{ attachment_uuid: attachmentUuid, name }];
    const templateResult = await client.query(
      `INSERT INTO templates
       (slug, name, schema, fields, submitters, author_id, account_id, folder_id, source, preferences, shared_link, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW(), NOW())
       RETURNING id`,
      [
        templateSlug,
        name,
        JSON.stringify(schema),
        JSON.stringify(templateFields),
        JSON.stringify(templateSubmitters),
        1, // author_id (default admin)
        1, // account_id (default account)
        1, // folder_id (default folder)
        'native',
        '{}',
        false
      ]
    );
    const templateId = templateResult.rows[0].id;

    // Step 6: Link blob to template via active_storage_attachments
    const attachmentUuidForLink = randomBytes(16).toString('hex').replace(/(.{8})(.{4})(.{4})(.{4})(.{12})/, '$1-$2-$3-$4-$5');
    await client.query(
      `INSERT INTO active_storage_attachments
       (name, uuid, record_type, record_id, blob_id, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())`,
      ['documents', attachmentUuidForLink, 'Template', templateId, blobId]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      templateId,
      templateSlug,
      message: 'Template created successfully with field mappings'
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating DocuSeal template:', error);
    res.status(500).json({
      message: 'Error creating template',
      error: error.message
    });
  } finally {
    client.release();
  }
});

// GET - List templates
router.get('/templates', async (req, res) => {
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();

    const response = await axios.get(
      `${baseUrl}/api/templates`,
      {
        headers: {
          'X-Auth-Token': apiKey
        }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error('Error fetching templates:', error.response?.data || error.message);

    // If DocuSeal is not configured, return 400 instead of 500
    if (error.message && error.message.includes('not configured')) {
      return res.status(400).json({
        message: 'DocuSeal is not configured',
        error: error.message,
        action: 'Please configure DocuSeal in Settings > Integrations'
      });
    }

    res.status(500).json({
      message: 'Error fetching templates',
      error: error.response?.data || error.message
    });
  }
});

// POST - Send document to contact
router.post('/submissions', async (req, res) => {
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();

    const { templateId, contactData, sendEmail } = req.body;

    if (!templateId || !contactData) {
      return res.status(400).json({
        message: 'Missing required fields: templateId, contactData'
      });
    }

    // Create submission
    const response = await axios.post(
      `${baseUrl}/api/submissions`,
      {
        template_id: templateId,
        send_email: sendEmail !== false,
        submitters: [{
          role: 'Signer',
          email: contactData.email,
          values: contactData
        }]
      },
      {
        headers: {
          'X-Auth-Token': apiKey,
          'Content-Type': 'application/json'
        }
      }
    );

    res.json({
      success: true,
      submission: response.data,
      message: 'Document sent successfully'
    });

  } catch (error) {
    console.error('Error creating submission:', error.response?.data || error.message);
    res.status(500).json({
      message: 'Error creating submission',
      error: error.response?.data || error.message
    });
  }
});

// GET - Get submission by ID
router.get('/submissions/:id', async (req, res) => {
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();
    const { id } = req.params;

    const response = await axios.get(
      `${baseUrl}/api/submissions/${id}`,
      {
        headers: {
          'X-Auth-Token': apiKey
        }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error('Error fetching submission:', error.response?.data || error.message);
    res.status(500).json({
      message: 'Error fetching submission',
      error: error.response?.data || error.message
    });
  }
});

// GET - List all submissions
router.get('/submissions', async (req, res) => {
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();

    const response = await axios.get(
      `${baseUrl}/api/submissions`,
      {
        headers: {
          'X-Auth-Token': apiKey
        }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error('Error fetching submissions:', error.response?.data || error.message);
    res.status(500).json({
      message: 'Error fetching submissions',
      error: error.response?.data || error.message
    });
  }
});

// POST - Webhook receiver (for signed documents)
router.post('/webhook', async (req, res) => {
  try {
    const event = req.body;

    console.log('📬 DocuSeal Webhook received:', event.event_type);

    // Handle different event types
    switch (event.event_type) {
      case 'submission.completed':
        console.log('✅ Document signed:', event.data);
        // TODO: Update contact in database
        break;

      case 'submission.created':
        console.log('📝 Document created:', event.data);
        break;

      case 'template.created':
        console.log('📄 Template created:', event.data);
        break;

      default:
        console.log('ℹ️ Unknown event type:', event.event_type);
    }

    // Always respond with 200 to acknowledge receipt
    res.json({ received: true });

  } catch (error) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ message: 'Error processing webhook' });
  }
});

export default router;
