import express from 'express';
import axios from 'axios';
import { randomBytes } from 'crypto';
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import IntegrationConfig from '../models/IntegrationConfig.js';
import TemplateStorage from '../models/TemplateStorage.js';
import DocumentMetadata from '../models/DocumentMetadata.js';
import Student from '../models/Student.js';
import Candidate from '../models/Candidate.js';
import Contact from '../models/Contact.js';
import { uploadToMinio, downloadFromMinio } from '../config/minio.js';
import pkg from 'pg';
const { Pool } = pkg;

const execAsync = promisify(exec);

// Bucket name for template PDFs
const TEMPLATES_BUCKET = 'epitech-templates';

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

/**
 * Copy PDF to container using docker cp (simple and efficient)
 */
async function copyPdfToContainer(pdfBuffer) {
  const containerName = process.env.DOCUSEAL_CONTAINER_NAME || 'epitech-docuseal';
  const tempDir = '/tmp/docuseal_uploads';

  // Use only alphanumeric filename to avoid any shell issues
  const uniqueFilename = `template_${Date.now()}.pdf`;

  // Write to temp file on host
  await fs.mkdir(tempDir, { recursive: true });
  const hostPath = path.join(tempDir, uniqueFilename);
  await fs.writeFile(hostPath, pdfBuffer);

  // Copy to container using docker cp (no shell escaping issues with simple filenames)
  const containerPath = `/tmp/${uniqueFilename}`;
  try {
    await execAsync(`docker cp ${hostPath} ${containerName}:${containerPath}`);
    console.log(`[DocuSeal] PDF copied to container: ${containerPath}`);

    // Clean up host file immediately
    await fs.unlink(hostPath).catch(() => {});

    return containerPath;
  } catch (error) {
    await fs.unlink(hostPath).catch(() => {});
    throw error;
  }
}

/**
 * Run Ruby code inside DocuSeal container via rails runner
 */
async function runDocuSealRuby(rubyCode) {
  const containerName = process.env.DOCUSEAL_CONTAINER_NAME || 'epitech-docuseal';

  // Write Ruby code to a temp file in the container to avoid shell escaping issues
  const rubyFileName = `ruby_script_${Date.now()}.rb`;
  const rubyFilePath = `/tmp/${rubyFileName}`;

  // Escape for shell and write to file
  const base64Ruby = Buffer.from(rubyCode).toString('base64');

  console.log('[DocuSeal] Writing Ruby script to container...');
  await execAsync(
    `docker exec ${containerName} sh -c 'echo "${base64Ruby}" | base64 -d > ${rubyFilePath}'`,
    { timeout: 10000 }
  );

  console.log('[DocuSeal] Executing Ruby script...');
  try {
    const { stdout, stderr } = await execAsync(
      `docker exec ${containerName} sh -c 'cd /app && RAILS_ENV=production bundle exec rails runner ${rubyFilePath}'`,
      { maxBuffer: 10 * 1024 * 1024, timeout: 120000 } // 2 min timeout
    );

    if (stderr && !stderr.includes('WARNING: Nokogiri')) {
      console.warn('[DocuSeal Ruby] Stderr:', stderr);
    }

    return stdout.trim();
  } finally {
    // Cleanup Ruby script
    execAsync(`docker exec ${containerName} rm -f ${rubyFilePath}`).catch(() => {});
  }
}

/**
 * Create a template using DocuSeal's internal Ruby code
 * PDF is copied to container first via stdin, then Ruby reads it from file
 */
async function createTemplateViaRuby(pdfContainerPath, templateName, signers, fields) {
  // Build Ruby code to create template
  const signersJson = JSON.stringify(signers || [{ name: 'Signer' }]);
  const fieldsJson = JSON.stringify(fields || []);

  // Sanitize template name for Ruby string
  const safeTemplateName = templateName.replace(/'/g, "\\'").replace(/\\/g, '\\\\');

  const rubyCode = `
require 'json'
require 'tempfile'

# Read PDF from container path
pdf_data = File.binread('${pdfContainerPath}')
filename = '${safeTemplateName}.pdf'

# Create a mock uploaded file
tempfile = Tempfile.new(['template', '.pdf'])
tempfile.binmode
tempfile.write(pdf_data)
tempfile.rewind

file = ActionDispatch::Http::UploadedFile.new(
  tempfile: tempfile,
  filename: filename,
  type: 'application/pdf'
)

# Create template
template = Template.new(
  name: '${safeTemplateName}',
  author_id: 1,
  account_id: 1,
  folder_id: 1,
  source: 'api'
)

# Parse signers and create submitters with ID mapping
signers = JSON.parse('${signersJson.replace(/'/g, "\\'")}')

# Create mapping from signer ID to submitter index (critical for non-sequential IDs like 1, 4, 5)
signer_id_to_index = {}
signers.each_with_index do |s, idx|
  signer_id_to_index[s['id']] = idx
end

template.submitters = signers.map { |s| { 'name' => s['name'], 'uuid' => SecureRandom.uuid } }

template.save!

# Create attachment (previews will be generated after template save)
blob = ActiveStorage::Blob.create_and_upload!(
  io: tempfile,
  filename: filename,
  content_type: 'application/pdf'
)

attachment = ActiveStorage::Attachment.create!(
  name: 'documents',
  record: template,
  blob: blob
)

# Build schema
schema = [{ 'attachment_uuid' => attachment.uuid, 'name' => filename.sub('.pdf', '') }]

# Parse fields from request and map to submitters
request_fields = JSON.parse('${fieldsJson.replace(/'/g, "\\'")}')
template_fields = []

request_fields.each do |field|
  # Find submitter by signerId using the mapping (handles non-sequential IDs like 1, 4, 5)
  signer_id = field['signerId'] || signers.first['id']
  signer_index = signer_id_to_index[signer_id] || 0
  submitter = template.submitters[signer_index]

  template_fields << {
    'uuid' => SecureRandom.uuid,
    'submitter_uuid' => submitter['uuid'],
    'name' => field['name'],
    'type' => field['type'] || 'text',
    'required' => field['required'] != false,
    'preferences' => {},
    'areas' => [{
      'x' => field['x'].to_f,
      'y' => field['y'].to_f,
      'w' => field['w'].to_f,
      'h' => field['h'].to_f,
      'page' => (field['page'] || 0).to_i,
      'attachment_uuid' => attachment.uuid
    }]
  }
end

template.fields = template_fields if template_fields.any?
template.schema = schema
template.save!

# === GENERATE PDF PREVIEW IMAGES ===
# This is critical for the signing UI to display the document
begin
  puts "Generating preview images..."

  # Read the PDF file that was already uploaded
  file_path = ActiveStorage::Blob.service.path_for(attachment.blob.key)
  pdf_data = File.binread(file_path)

  # Open with PDFium
  pdfium_doc = Pdfium::Document.open_bytes(pdf_data)
  page_count = pdfium_doc.page_count

  puts "Processing #{page_count} pages..."

  page_count.times do |page_num|
    begin
      page = pdfium_doc.get_page(page_num)
      bitmap_data, width, height = page.render_to_bitmap(width: 1400)

      image = Vips::Image.new_from_memory(bitmap_data, width, height, 4, :uchar)
      image = image.copy(interpretation: :srgb)
      jpeg_data = image.jpegsave_buffer(Q: 50, interlace: true)

      # Create preview blob with correct filename (0.jpg, 1.jpg, etc.)
      preview_blob = ActiveStorage::Blob.create_and_upload!(
        io: StringIO.new(jpeg_data),
        filename: "#{page_num}.jpg",
        content_type: "image/jpeg"
      )

      # Attach to the document
      ActiveStorage::Attachment.create!(
        name: "preview_images",
        record: attachment,
        blob: preview_blob
      )
    rescue => page_error
      puts "Warning: Page #{page_num} preview failed: #{page_error.message}"
    end
  end

  puts "Preview generation complete: #{attachment.preview_images.count} images"
rescue => e
  # Don't fail template creation if preview generation fails
  puts "Warning: Preview generation failed: #{e.message}"
end

# Output result as JSON
puts({ id: template.id, slug: template.slug, submitters: template.submitters }.to_json)

# Cleanup
tempfile.close
tempfile.unlink
`.trim();

  const result = await runDocuSealRuby(rubyCode);

  // Parse the JSON output (last line)
  const lines = result.split('\n');
  const jsonLine = lines[lines.length - 1];

  try {
    return JSON.parse(jsonLine);
  } catch (e) {
    console.error('[DocuSeal] Failed to parse Ruby output:', result);
    throw new Error('Failed to parse template creation result');
  }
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

// POST - Create template with fields using DocuSeal's Ruby code
// This ensures proper file handling, checksums, and automatic preview generation
// PDF is copied via stdin (no size limits), then Ruby reads from file
router.post('/templates', async (req, res) => {
  let pdfContainerPath = null;

  try {
    const { name, pdfBase64, signers, fields, parentTemplateId, originalFilename } = req.body;

    if (!name || !pdfBase64) {
      return res.status(400).json({
        message: 'Missing required fields: name, pdfBase64'
      });
    }

    // Clean base64 string (remove data URL prefix if present)
    const cleanBase64 = pdfBase64.includes(',') ? pdfBase64.split(',')[1] : pdfBase64;
    const pdfBuffer = Buffer.from(cleanBase64, 'base64');

    console.log(`[DocuSeal] Creating template "${name}" with ${signers?.length || 0} signers and ${fields?.length || 0} fields`);
    console.log(`[DocuSeal] PDF size: ${pdfBuffer.length} bytes`);

    // Copy PDF to container via stdin (no command line size limits)
    pdfContainerPath = await copyPdfToContainer(pdfBuffer);

    // Create template using DocuSeal's Ruby code
    const result = await createTemplateViaRuby(
      pdfContainerPath,
      name,
      signers || [{ name: 'Signer' }],
      fields || []
    );

    const templateId = result.id;
    const templateSlug = result.slug;

    console.log(`[DocuSeal] Template created via Ruby: ${templateId} (slug: ${templateSlug})`);
    console.log(`[DocuSeal] Submitters:`, result.submitters);

    // Upload PDF to MinIO for future editing
    let minioKey = null;

    try {
      minioKey = `templates/${templateId}-${Date.now()}.pdf`;
      await uploadToMinio(pdfBuffer, minioKey, 'application/pdf', TEMPLATES_BUCKET);
      console.log(`[DocuSeal] PDF uploaded to MinIO bucket '${TEMPLATES_BUCKET}': ${minioKey}`);

      let version = 1;
      if (parentTemplateId) {
        const parentStorage = await TemplateStorage.findByDocusealId(parentTemplateId);
        if (parentStorage) {
          version = await TemplateStorage.getNextVersion(parentStorage.minioKey);
        }
      }

      await TemplateStorage.create({
        docusealTemplateId: templateId,
        minioKey,
        minioBucket: TEMPLATES_BUCKET,
        originalFilename: originalFilename || `${name}.pdf`,
        fileSize: pdfBuffer.length,
        templateName: name,
        parentTemplateId: parentTemplateId || null,
        version,
        createdBy: req.user?.name || 'system',
        createdById: req.user?._id || null,
      });

      console.log(`[DocuSeal] Template storage mapping saved: DocuSeal ${templateId} -> MinIO ${minioKey}`);
    } catch (minioError) {
      console.error('[DocuSeal] MinIO upload failed (template still created):', minioError.message);
    }

    res.json({
      success: true,
      templateId,
      templateSlug,
      submitters: result.submitters,
      minioKey,
      message: 'Template created successfully'
    });

  } catch (error) {
    console.error('Error creating DocuSeal template:', error);
    res.status(500).json({
      message: 'Error creating template',
      error: error.message
    });
  } finally {
    // Cleanup temp PDF from container
    if (pdfContainerPath) {
      const containerName = process.env.DOCUSEAL_CONTAINER_NAME || 'epitech-docuseal';
      execAsync(`docker exec ${containerName} rm -f "${pdfContainerPath}"`).catch(() => {});
    }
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

    // Enrich templates with storage info
    const templates = Array.isArray(response.data) ? response.data : (response.data.data || []);
    const enrichedTemplates = await Promise.all(
      templates.map(async (template) => {
        try {
          const storage = await TemplateStorage.findByDocusealId(template.id);
          return {
            ...template,
            hasStoredPdf: !!storage,
            storageInfo: storage ? {
              minioKey: storage.minioKey,
              originalFilename: storage.originalFilename,
              version: storage.version,
              parentTemplateId: storage.parentTemplateId,
            } : null,
          };
        } catch {
          return { ...template, hasStoredPdf: false, storageInfo: null };
        }
      })
    );

    res.json(enrichedTemplates);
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

// GET - Get single template with full details (including fields)
router.get('/templates/:templateId', async (req, res) => {
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();
    const { templateId } = req.params;

    const response = await axios.get(
      `${baseUrl}/api/templates/${templateId}`,
      {
        headers: {
          'X-Auth-Token': apiKey
        }
      }
    );

    const template = response.data;

    // Enrich with storage info
    const storage = await TemplateStorage.findByDocusealId(parseInt(templateId));

    res.json({
      ...template,
      hasStoredPdf: !!storage,
      storageInfo: storage ? {
        minioKey: storage.minioKey,
        originalFilename: storage.originalFilename,
        version: storage.version,
        parentTemplateId: storage.parentTemplateId,
      } : null,
    });

  } catch (error) {
    console.error('Error fetching template:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      message: 'Error fetching template',
      error: error.response?.data || error.message
    });
  }
});

// GET - Get template PDF for editing
router.get('/templates/:templateId/pdf', async (req, res) => {
  try {
    const { templateId } = req.params;

    // Find storage info
    const storage = await TemplateStorage.findByDocusealId(parseInt(templateId));

    if (!storage) {
      return res.status(404).json({
        success: false,
        message: 'PDF non trouvé pour ce template. Le template a peut-être été créé avant l\'activation du stockage MinIO.'
      });
    }

    // Download PDF from MinIO
    const pdfBuffer = await downloadFromMinio(storage.minioKey, storage.minioBucket);

    // Return as base64 for frontend consumption
    const pdfBase64 = pdfBuffer.toString('base64');

    res.json({
      success: true,
      templateId: parseInt(templateId),
      pdfBase64,
      originalFilename: storage.originalFilename,
      version: storage.version,
      contentType: 'application/pdf',
    });

  } catch (error) {
    console.error('Error fetching template PDF:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du PDF',
      error: error.message
    });
  }
});

// GET - Get template builder URL for editing
router.get('/templates/:templateId/builder', async (req, res) => {
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();
    const { templateId } = req.params;

    // DocuSeal API endpoint to get embedded builder URL
    const response = await axios.post(
      `${baseUrl}/api/templates/${templateId}/clone`,
      {},
      {
        headers: {
          'X-Auth-Token': apiKey,
          'Content-Type': 'application/json'
        }
      }
    );

    // The cloned template will have an edit_url or we construct it
    const clonedTemplate = response.data;

    res.json({
      success: true,
      templateId: clonedTemplate.id,
      editUrl: `${baseUrl}/templates/${clonedTemplate.id}`,
      message: 'Template cloned for editing'
    });
  } catch (error) {
    console.error('Error getting builder URL:', error.response?.data || error.message);

    // Fallback: return direct URL to template (requires DocuSeal login)
    try {
      const { baseUrl } = await getDocuSealConfig();
      const { templateId } = req.params;

      res.json({
        success: true,
        templateId: templateId,
        editUrl: `${baseUrl}/templates/${templateId}`,
        requiresLogin: true,
        message: 'Direct URL to DocuSeal template editor'
      });
    } catch (configError) {
      res.status(500).json({
        message: 'Error getting builder URL',
        error: error.response?.data || error.message
      });
    }
  }
});

// PUT - Update template name/metadata
router.put('/templates/:templateId', async (req, res) => {
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();
    const { templateId } = req.params;
    const { name, folder_name, external_id } = req.body;

    const response = await axios.put(
      `${baseUrl}/api/templates/${templateId}`,
      { name, folder_name, external_id },
      {
        headers: {
          'X-Auth-Token': apiKey,
          'Content-Type': 'application/json'
        }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error('Error updating template:', error.response?.data || error.message);
    res.status(500).json({
      message: 'Error updating template',
      error: error.response?.data || error.message
    });
  }
});

// DELETE - Delete a template
router.delete('/templates/:templateId', async (req, res) => {
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();
    const { templateId } = req.params;

    await axios.delete(
      `${baseUrl}/api/templates/${templateId}`,
      {
        headers: {
          'X-Auth-Token': apiKey
        }
      }
    );

    res.json({ success: true, message: 'Template deleted' });
  } catch (error) {
    console.error('Error deleting template:', error.response?.data || error.message);
    res.status(500).json({
      message: 'Error deleting template',
      error: error.response?.data || error.message
    });
  }
});

// POST - Send document to contact
router.post('/submissions', async (req, res) => {
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();

    // Support both formats:
    // Format 1 (legacy): { templateId, contactData, sendEmail }
    // Format 2 (new/DocuSeal): { template_id, submitters, send_email }
    const templateId = req.body.templateId || req.body.template_id;
    const sendEmail = req.body.sendEmail ?? req.body.send_email ?? true;
    const submitters = req.body.submitters;
    const contactData = req.body.contactData;

    if (!templateId) {
      return res.status(400).json({
        message: 'Missing required field: templateId or template_id'
      });
    }

    // Build payload for DocuSeal API
    let docusealPayload;

    if (submitters && Array.isArray(submitters) && submitters.length > 0) {
      // New format: use submitters directly
      // 'values' is used to pre-fill fields (field_name: value)
      // 'fields' is used to override field definitions (rarely needed)
      docusealPayload = {
        template_id: templateId,
        send_email: sendEmail,
        submitters: submitters.map(s => ({
          role: s.role || 'Signer',
          email: s.email,
          name: s.name,
          phone: s.phone,
          values: s.values || {},
        })),
      };
    } else if (contactData) {
      // Legacy format: single signer from contactData
      docusealPayload = {
        template_id: templateId,
        send_email: sendEmail,
        submitters: [{
          role: 'Signer',
          email: contactData.email,
          values: contactData
        }]
      };
    } else {
      return res.status(400).json({
        message: 'Missing required fields: submitters or contactData'
      });
    }

    console.log('[DocuSeal] Creating submission with payload:', JSON.stringify(docusealPayload, null, 2));

    // Create submission
    const response = await axios.post(
      `${baseUrl}/api/submissions`,
      docusealPayload,
      {
        headers: {
          'X-Auth-Token': apiKey,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('[DocuSeal] Submission created:', response.data);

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

    console.log('📬 DocuSeal Webhook received:', event.event_type, JSON.stringify(event.data?.id || event.data?.submission_id));

    // Handle different event types
    switch (event.event_type) {
      case 'submission.completed':
        // All signers have completed - full submission is done
        await handleSubmissionCompleted(event.data);
        await updateContractSubmissionStatus(event.data, 'completed');
        break;

      case 'form.completed':
        // Individual signer completed their part
        await handleSignerCompleted(event.data);
        break;

      case 'form.viewed':
      case 'form.started':
        // Signer opened the document
        await handleSignerOpened(event.data);
        break;

      case 'submission.created':
        console.log('📝 Document created:', event.data?.id);
        break;

      case 'template.created':
        console.log('📄 Template created:', event.data?.id);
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

/**
 * Handle when an individual signer opens the document
 */
async function handleSignerOpened(data) {
  try {
    const ContractSubmission = (await import('../models/ContractSubmission.js')).default;

    const submissionId = data.submission_id || data.submissionId;
    const signerEmail = data.email;

    if (!submissionId || !signerEmail) {
      console.log('[DocuSeal] Webhook form.viewed missing data:', data);
      return;
    }

    const contract = await ContractSubmission.findByDocusealId(submissionId);
    if (!contract) {
      console.log(`[DocuSeal] No ContractSubmission found for submission ${submissionId}`);
      return;
    }

    const signer = contract.signers.find(s => s.email === signerEmail);
    if (!signer) {
      console.log(`[DocuSeal] Signer ${signerEmail} not found in contract`);
      return;
    }

    // Only update if not already completed
    if (signer.status === 'completed') return;

    signer.status = 'opened';
    signer.openedAt = new Date();

    contract.events.push({
      type: 'opened',
      signerEmail,
      signerRole: signer.role,
      timestamp: new Date(),
    });

    await contract.save();
    console.log(`[DocuSeal] Signer ${signerEmail} opened document for submission ${submissionId}`);

  } catch (error) {
    console.error('[DocuSeal] Error handling signer opened:', error);
  }
}

/**
 * Handle when an individual signer completes their signature
 */
async function handleSignerCompleted(data) {
  try {
    const ContractSubmission = (await import('../models/ContractSubmission.js')).default;

    const submissionId = data.submission_id || data.submissionId;
    const signerEmail = data.email;

    if (!submissionId || !signerEmail) {
      console.log('[DocuSeal] Webhook form.completed missing data:', data);
      return;
    }

    console.log(`[DocuSeal] Processing signer completion: ${signerEmail} for submission ${submissionId}`);

    const contract = await ContractSubmission.findByDocusealId(submissionId);
    if (!contract) {
      console.log(`[DocuSeal] No ContractSubmission found for submission ${submissionId}`);
      return;
    }

    // Update signer status
    await contract.updateSignerStatus(signerEmail, 'completed', {
      completedAt: data.completed_at || new Date(),
    });

    // Check if we should send notification
    if (contract.notifications?.notifyOnEachSignature) {
      await sendSignatureNotification(contract, signerEmail);
    }

    console.log(`[DocuSeal] Signer ${signerEmail} completed for submission ${submissionId}`);
    console.log(`[DocuSeal] Contract status: ${contract.status} (${contract.signers.filter(s => s.status === 'completed').length}/${contract.signers.length} signed)`);

  } catch (error) {
    console.error('[DocuSeal] Error handling signer completed:', error);
  }
}

/**
 * Update ContractSubmission status when submission is fully completed
 */
async function updateContractSubmissionStatus(submissionData, status) {
  try {
    const ContractSubmission = (await import('../models/ContractSubmission.js')).default;

    const contract = await ContractSubmission.findByDocusealId(submissionData.id);
    if (!contract) {
      console.log(`[DocuSeal] No ContractSubmission found for submission ${submissionData.id}`);
      return;
    }

    if (status === 'completed') {
      contract.status = 'completed';
      contract.completedAt = new Date();
      contract.signedDocumentUrl = submissionData.combined_document_url;

      // Mark all signers as completed if not already
      contract.signers.forEach(signer => {
        if (signer.status !== 'completed') {
          signer.status = 'completed';
          signer.completedAt = new Date();
        }
      });

      contract.events.push({
        type: 'completed',
        timestamp: new Date(),
        details: { allSignersCompleted: true },
      });

      // Send completion notification
      if (contract.notifications?.notifyOnCompletion) {
        await sendCompletionNotification(contract);
      }
    }

    await contract.save();
    console.log(`[DocuSeal] ContractSubmission ${contract._id} marked as ${status}`);

  } catch (error) {
    console.error('[DocuSeal] Error updating contract status:', error);
  }
}

/**
 * Send notification when a signer completes (partial signature)
 */
async function sendSignatureNotification(contract, signerEmail) {
  try {
    const signer = contract.signers.find(s => s.email === signerEmail);
    const completedCount = contract.signers.filter(s => s.status === 'completed').length;
    const totalSigners = contract.signers.length;
    const pendingSigners = contract.signers.filter(s => s.status !== 'completed' && s.status !== 'declined');

    console.log(`[DocuSeal] Signature notification: ${signer?.role || signerEmail} signed (${completedCount}/${totalSigners})`);
    console.log(`[DocuSeal] Pending signers: ${pendingSigners.map(s => s.role).join(', ')}`);

    // TODO: Send email notification via Resend
    // For now, just log
    if (contract.notifications?.notifyEmails?.length > 0) {
      console.log(`[DocuSeal] Would notify: ${contract.notifications.notifyEmails.join(', ')}`);
    }

  } catch (error) {
    console.error('[DocuSeal] Error sending signature notification:', error);
  }
}

/**
 * Send notification when all signers have completed
 */
async function sendCompletionNotification(contract) {
  try {
    console.log(`[DocuSeal] Completion notification for contract: ${contract.name}`);
    console.log(`[DocuSeal] All ${contract.signers.length} signers have completed`);

    // TODO: Send email notification via Resend with signed document attached
    if (contract.notifications?.notifyEmails?.length > 0) {
      console.log(`[DocuSeal] Would notify: ${contract.notifications.notifyEmails.join(', ')}`);
    }

  } catch (error) {
    console.error('[DocuSeal] Error sending completion notification:', error);
  }
}

/**
 * Handle submission completed event
 * Downloads signed PDF, saves to MinIO, and creates DocumentMetadata
 */
async function handleSubmissionCompleted(submissionData) {
  try {
    console.log('✅ Processing completed submission:', submissionData.id);

    const { baseUrl, apiKey } = await getDocuSealConfig();

    // Get full submission details
    const submissionResponse = await axios.get(
      `${baseUrl}/api/submissions/${submissionData.id}`,
      { headers: { 'X-Auth-Token': apiKey } }
    );
    const submission = submissionResponse.data;

    // Find related contact/student/candidate by email
    const signerEmail = submission.submitters?.[0]?.email;
    let associations = {};

    if (signerEmail) {
      // Try to find in students
      const student = await Student.findOne({ email: signerEmail }).populate('currentPromotion');
      if (student) {
        associations = {
          studentId: student._id,
          studentMatricule: student.matricule,
          studentName: `${student.firstName} ${student.lastName}`,
          promotionId: student.currentPromotion?._id,
          promotionName: student.currentPromotion?.name,
        };
      } else {
        // Try candidates
        const candidate = await Candidate.findOne({ email: signerEmail });
        if (candidate) {
          associations = {
            candidateId: candidate._id,
            candidateName: `${candidate.firstName} ${candidate.lastName}`,
          };
        } else {
          // Try contacts
          const contact = await Contact.findOne({ email: signerEmail });
          if (contact) {
            associations = {
              contactId: contact._id,
              contactName: `${contact.firstName} ${contact.lastName}`,
            };
          }
        }
      }
    }

    // Download the signed document if URL is available
    let minioKey = null;
    let fileSize = 0;

    // DocuSeal provides document URLs in submission.documents array
    const documents = submission.documents || [];
    for (const doc of documents) {
      if (doc.url) {
        try {
          // Download PDF from DocuSeal
          const pdfResponse = await axios.get(doc.url, {
            responseType: 'arraybuffer',
            headers: { 'X-Auth-Token': apiKey },
          });
          const pdfBuffer = Buffer.from(pdfResponse.data);
          fileSize = pdfBuffer.length;

          // Upload to MinIO
          const timestamp = Date.now();
          const sanitizedName = submission.template?.name?.replace(/[^a-zA-Z0-9]/g, '_') || 'contract';
          minioKey = `contracts/${new Date().getFullYear()}/${submissionData.id}_${sanitizedName}_${timestamp}.pdf`;

          await uploadToMinio(pdfBuffer, minioKey, 'application/pdf');
          console.log(`[DocuSeal] Signed document uploaded to MinIO: ${minioKey}`);
        } catch (downloadError) {
          console.error('[DocuSeal] Failed to download/upload signed document:', downloadError.message);
        }
      }
    }

    // Create DocumentMetadata entry
    await DocumentMetadata.create({
      filename: `${submission.template?.name || 'Contract'}_signed.pdf`,
      originalFilename: `${submission.template?.name || 'Contract'}.pdf`,
      minioKey: minioKey || `docuseal/submission_${submissionData.id}`,
      minioBucket: 'epitech-documents',
      mimeType: 'application/pdf',
      fileSize,
      documentType: 'contract',
      status: 'signed',
      associations,
      docuseal: {
        submissionId: submissionData.id,
        templateId: submission.template?.id,
        templateName: submission.template?.name,
        signers: submission.submitters?.map(s => ({
          email: s.email,
          name: s.name,
          role: s.role,
          signedAt: s.completed_at ? new Date(s.completed_at) : null,
          status: s.status,
        })) || [],
        completedAt: submission.completed_at ? new Date(submission.completed_at) : new Date(),
      },
      signedAt: submission.completed_at ? new Date(submission.completed_at) : new Date(),
      tags: ['docuseal', 'signed', submission.template?.name?.toLowerCase()].filter(Boolean),
    });

    console.log(`[DocuSeal] DocumentMetadata created for submission ${submissionData.id}`);

  } catch (error) {
    console.error('[DocuSeal] Error processing completed submission:', error);
  }
}

export default router;
