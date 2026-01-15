import express from 'express';
import axios from 'axios';
import FormData from 'form-data';

const router = express.Router();

// Configuration DocuSeal (à mettre dans .env en production)
const DOCUSEAL_API_URL = process.env.DOCUSEAL_URL || process.env.DOCUSEAL_API_URL || 'http://localhost:3000';
const DOCUSEAL_API_KEY = process.env.DOCUSEAL_API_KEY || '';

// POST - Create template with fields
router.post('/templates', async (req, res) => {
  try {
    const { name, pdfBase64, signers, fields } = req.body;

    if (!name || !pdfBase64 || !fields) {
      return res.status(400).json({
        message: 'Missing required fields: name, pdfBase64, fields'
      });
    }

    // Convert base64 to buffer
    const pdfBuffer = Buffer.from(pdfBase64.split(',')[1] || pdfBase64, 'base64');

    // Create form data
    const formData = new FormData();
    formData.append('name', name);
    formData.append('file', pdfBuffer, { filename: `${name}.pdf`, contentType: 'application/pdf' });

    // Build schema for DocuSeal with multiple signers
    const signersList = signers && signers.length > 0 ? signers : [{ id: 1, name: 'Signer' }];

    // Group fields by signer
    const schema = signersList.map(signer => ({
      name: signer.name,
      fields: fields
        .filter(field => !field.signerId || field.signerId === signer.id)
        .map(field => ({
          name: field.name,
          type: field.type || 'text',
          required: field.required !== false,
          areas: [{
            x: field.x,
            y: field.y,
            w: field.w,
            h: field.h,
            page: field.page || 0
          }]
        }))
    })).filter(signer => signer.fields.length > 0); // Only include signers with fields

    formData.append('schema', JSON.stringify(schema));

    // Send to DocuSeal
    const response = await axios.post(
      `${DOCUSEAL_API_URL}/templates`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
          'X-Auth-Token': DOCUSEAL_API_KEY
        }
      }
    );

    res.json({
      success: true,
      template: response.data,
      message: 'Template created successfully'
    });

  } catch (error) {
    console.error('Error creating DocuSeal template:', error.response?.data || error.message);
    res.status(500).json({
      message: 'Error creating template',
      error: error.response?.data || error.message
    });
  }
});

// GET - List templates
router.get('/templates', async (req, res) => {
  try {
    const response = await axios.get(
      `${DOCUSEAL_API_URL}/templates`,
      {
        headers: {
          'X-Auth-Token': DOCUSEAL_API_KEY
        }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error('Error fetching templates:', error.response?.data || error.message);
    res.status(500).json({
      message: 'Error fetching templates',
      error: error.response?.data || error.message
    });
  }
});

// POST - Send document to contact
router.post('/submissions', async (req, res) => {
  try {
    const { templateId, contactData, sendEmail } = req.body;

    if (!templateId || !contactData) {
      return res.status(400).json({
        message: 'Missing required fields: templateId, contactData'
      });
    }

    // Create submission
    const response = await axios.post(
      `${DOCUSEAL_API_URL}/submissions`,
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
          'X-Auth-Token': DOCUSEAL_API_KEY,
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
