import express from 'express';
import axios from 'axios';
import ContractSubmission from '../models/ContractSubmission.js';
import Student from '../models/Student.js';
import Candidate from '../models/Candidate.js';
import Contact from '../models/Contact.js';
import IntegrationConfig from '../models/IntegrationConfig.js';
import MessageTemplate from '../models/MessageTemplate.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';
import { sendEmailWithTemplate, sendRawEmail } from '../utils/emailService.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const router = express.Router();

// Helper: Get DocuSeal config
async function getDocuSealConfig() {
  const config = await IntegrationConfig.findOne({ key: 'docuseal', active: true });
  if (!config || !config.configured) {
    throw new Error('DocuSeal is not configured');
  }
  let { baseUrl, apiKey } = config.config;
  if (!baseUrl || !apiKey) {
    throw new Error('DocuSeal configuration is incomplete');
  }
  return { baseUrl: baseUrl.replace(/\/$/, ''), apiKey };
}

// All routes require authentication
router.use(authenticateToken);
router.use(requirePageAccess('finance-payments'));

/**
 * GET /api/contracts
 * List all contract submissions with filters
 */
router.get('/', async (req, res) => {
  try {
    const {
      status,
      search,
      startDate,
      endDate,
      page = 1,
      limit = 50,
    } = req.query;

    const query = {};

    if (status && status !== 'all') {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { name: { $regex: escapeRegex(search), $options: 'i' } },
        { 'primaryAssociation.name': { $regex: escapeRegex(search), $options: 'i' } },
        { 'signers.email': { $regex: escapeRegex(search), $options: 'i' } },
      ];
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const total = await ContractSubmission.countDocuments(query);
    const contracts = await ContractSubmission.find(query)
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .lean();

    // Add computed fields
    const enrichedContracts = contracts.map(c => ({
      ...c,
      completedCount: c.signers.filter(s => s.status === 'completed').length,
      totalSigners: c.signers.length,
      pendingSigners: c.signers.filter(s => s.status !== 'completed' && s.status !== 'declined'),
    }));

    res.json({
      success: true,
      contracts: enrichedContracts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('[Contracts] List error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des contrats' });
  }
});

/**
 * GET /api/contracts/stats
 * Get dashboard statistics
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = await ContractSubmission.getDashboardStats();

    // Get recent activity
    const recentActivity = await ContractSubmission.aggregate([
      { $unwind: '$events' },
      { $sort: { 'events.timestamp': -1 } },
      { $limit: 20 },
      {
        $project: {
          contractId: '$_id',
          contractName: '$name',
          event: '$events',
        },
      },
    ]);

    // Get pending by template
    const byTemplate = await ContractSubmission.aggregate([
      { $match: { status: { $in: ['sent', 'partially_signed'] } } },
      {
        $group: {
          _id: '$docuseal.templateName',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]);

    res.json({
      success: true,
      stats,
      recentActivity,
      byTemplate,
    });
  } catch (error) {
    console.error('[Contracts] Stats error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' });
  }
});

/**
 * GET /api/contracts/:id
 * Get single contract details
 */
router.get('/:id', async (req, res) => {
  try {
    const contract = await ContractSubmission.findById(req.params.id).lean();
    if (!contract) {
      return res.status(404).json({ error: 'Contrat non trouvé' });
    }

    res.json({
      success: true,
      contract: {
        ...contract,
        completedCount: contract.signers.filter(s => s.status === 'completed').length,
        totalSigners: contract.signers.length,
      },
    });
  } catch (error) {
    console.error('[Contracts] Get error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du contrat' });
  }
});

/**
 * POST /api/contracts/send
 * Send a new multi-signer contract
 *
 * Body: {
 *   templateId: number,
 *   name: string,
 *   signers: [{ role: string, email: string, name: string, phone?: string }],
 *   primaryAssociation?: { type: 'student'|'candidate'|'contact', id: string },
 *   source?: { type: string, pipelineStage?: string },
 *   notifications?: { ... },
 *   expiresAt?: Date,
 *   metadata?: object,
 * }
 */
router.post('/send', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        templateId: { type: "number" },
        name: { type: "string" },
        signers: { type: "array", items: { type: "object", properties: {
          role: { type: "string" },
          email: { type: "string" },
          name: { type: "string" },
          phone: { type: "string" }
        }}},
        primaryAssociation: { type: "object", properties: {
          type: { type: "string" },
          id: { type: "string" }
        }},
        source: { type: "object" },
        notifications: { type: "object" },
        expiresAt: { type: "string", format: "date-time" },
        metadata: { type: "object" },
        sendEmail: { type: "boolean" }
      }
    }}}
  } */
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();

    const {
      templateId,
      name,
      signers,
      primaryAssociation,
      source,
      notifications,
      expiresAt,
      metadata,
      // sendEmail is ignored - we always use Resend for emails, not DocuSeal
       
      sendEmail = false,
    } = req.body;

    if (!templateId || !signers || signers.length === 0) {
      return res.status(400).json({
        error: 'templateId et signers sont requis',
      });
    }

    // Validate all signers have email and role
    for (const signer of signers) {
      if (!signer.email || !signer.role) {
        return res.status(400).json({
          error: 'Chaque signataire doit avoir un email et un rôle',
        });
      }
    }

    // Debug: Log received signers with their values
    console.log('[Contracts] Received signers:', JSON.stringify(signers.map(s => ({
      role: s.role,
      email: s.email,
      hasValues: !!s.values,
      valuesKeys: s.values ? Object.keys(s.values) : [],
    })), null, 2));

    // Get template details
    const templateResponse = await axios.get(`${baseUrl}/api/templates/${templateId}`, {
      headers: { 'X-Auth-Token': apiKey },
    });
    const template = templateResponse.data;

    // Prepare submitters for DocuSeal
    // Match signers to template submitters by role name
    const submitters = signers.map((signer, idx) => {
      // Find matching template submitter by role name
      const templateSubmitter = template.submitters?.find(
        ts => ts.name.toLowerCase() === signer.role.toLowerCase()
      ) || template.submitters?.[idx];

      // Log pre-fill values for debugging
      if (signer.values && Object.keys(signer.values).length > 0) {
        console.log(`[Contracts] Pre-fill values for ${signer.role}:`, JSON.stringify(signer.values, null, 2));
      }

      return {
        role: templateSubmitter?.name || signer.role,
        email: signer.email,
        name: signer.name || '',
        phone: signer.phone || '',
        send_email: false, // Always false - we send emails via Resend
        // Pre-fill values if provided (field names must match DocuSeal template fields)
        values: signer.values || {},
      };
    });

    // Create submission in DocuSeal (without sending emails - we handle that via Resend)
    const submissionResponse = await axios.post(
      `${baseUrl}/api/submissions`,
      {
        template_id: templateId,
        send_email: false, // Always false - we send emails via Resend
        submitters_order: 'preserved', // or 'random' for parallel signing
        expire_at: expiresAt || null,
        submitters,
      },
      {
        headers: {
          'X-Auth-Token': apiKey,
          'Content-Type': 'application/json',
        },
      }
    );

    const docusealSubmission = submissionResponse.data;
    console.log('[Contracts] DocuSeal API response:', JSON.stringify(docusealSubmission, null, 2));

    // DocuSeal returns an array of submitters (one per signer), each with:
    // - id: the individual submitter ID
    // - submission_id: the parent submission ID (shared by all submitters)
    // Webhooks use submission_id, so we MUST store that, not the individual submitter id
    const firstSubmitter = Array.isArray(docusealSubmission) ? docusealSubmission[0] : docusealSubmission;

    // IMPORTANT: Use submission_id (parent), NOT id (individual submitter)
    // submission_id is what DocuSeal sends in webhooks
    const submissionId = firstSubmitter?.submission_id || firstSubmitter?.id;

    if (!submissionId) {
      console.error('[Contracts] No submission ID in DocuSeal response');
      return res.status(500).json({
        error: 'DocuSeal n\'a pas retourné d\'ID de soumission',
        details: docusealSubmission,
      });
    }

    console.log('[Contracts] DocuSeal submission created with submission_id:', submissionId);

    // Check if a contract already exists with this submissionId (handles race conditions/retries)
    const existingContract = await ContractSubmission.findOne({ 'docuseal.submissionId': submissionId });
    if (existingContract) {
      console.log('[Contracts] Contract already exists for submissionId:', submissionId);
      // Return the existing contract instead of creating a duplicate
      return res.json({
        success: true,
        contract: {
          _id: existingContract._id,
          docusealSubmissionId: submissionId,
          name: existingContract.name,
          status: existingContract.status,
          signers: existingContract.signers.map(s => ({
            role: s.role,
            email: s.email,
            name: s.name,
            status: s.status,
            signingUrl: s.signingUrl,
          })),
        },
        message: 'Contrat existant récupéré',
        existing: true,
      });
    }

    // Build signer records with DocuSeal info
    // DocuSeal returns an array where each item is a submitter with their own id/slug/embed_src
    const docusealSubmitters = Array.isArray(docusealSubmission) ? docusealSubmission : (firstSubmitter?.submitters || []);

    const signerRecords = signers.map((signer, idx) => {
      const docusealSubmitter = docusealSubmitters[idx];

      // Try to find association
      let associationType = signer.associationType;
      let associationId = signer.associationId;

      return {
        submitterId: docusealSubmitter?.id,
        submitterSlug: docusealSubmitter?.slug,
        submitterUuid: docusealSubmitter?.uuid,
        role: signer.role,
        email: signer.email,
        name: signer.name,
        phone: signer.phone,
        associationType,
        associationId,
        associationName: signer.name,
        status: 'pending', // Always pending until invitation is sent via Resend
        sentAt: null,
        signingUrl: docusealSubmitter?.embed_src || null,
        order: signer.order || idx,
      };
    });

    // Resolve primary association
    let resolvedPrimaryAssociation = null;
    if (primaryAssociation?.id) {
      try {
        if (primaryAssociation.type === 'student') {
          const student = await Student.findById(primaryAssociation.id).populate('currentPromotion');
          if (student) {
            resolvedPrimaryAssociation = {
              type: 'student',
              id: student._id,
              name: `${student.firstName} ${student.lastName}`,
              email: student.email,
              matricule: student.matricule,
              promotionId: student.currentPromotion?._id,
              promotionName: student.currentPromotion?.name,
            };
          }
        } else if (primaryAssociation.type === 'candidate') {
          const candidate = await Candidate.findById(primaryAssociation.id);
          if (candidate) {
            resolvedPrimaryAssociation = {
              type: 'candidate',
              id: candidate._id,
              name: `${candidate.firstName} ${candidate.lastName}`,
              email: candidate.email,
            };
          }
        } else if (primaryAssociation.type === 'contact') {
          const contact = await Contact.findById(primaryAssociation.id);
          if (contact) {
            resolvedPrimaryAssociation = {
              type: 'contact',
              id: contact._id,
              name: `${contact.firstName} ${contact.lastName}`,
              email: contact.email,
            };
          }
        }
      } catch (err) {
        console.error('[Contracts] Error resolving primary association:', err);
      }
    }

    // Create contract submission record
    const contractSubmission = await ContractSubmission.create({
      docuseal: {
        submissionId: submissionId,
        templateId: templateId,
        templateName: template.name,
        slug: firstSubmitter?.slug || docusealSubmitters[0]?.slug,
      },
      name: name || `${template.name} - ${new Date().toLocaleDateString('fr-FR')}`,
      status: 'pending', // Pending until invitations are sent via Resend
      signers: signerRecords,
      primaryAssociation: resolvedPrimaryAssociation,
      source: source || { type: 'manual' },
      notifications: notifications || {
        notifyOnEachSignature: true,
        notifyOnCompletion: true,
        notifyOnDecline: true,
        reminderEnabled: true,
        reminderDays: 3,
        notifyEmails: [req.user?.email].filter(Boolean),
      },
      expiresAt: expiresAt || null,
      metadata,
      events: [{
        type: 'created',
        performedBy: {
          userId: req.user?._id,
          name: req.user?.name || `${req.user?.firstName} ${req.user?.lastName}`,
          email: req.user?.email,
        },
        timestamp: new Date(),
        details: { signersCount: signers.length, sendEmail },
      }],
      createdBy: {
        userId: req.user?._id,
        name: req.user?.name || `${req.user?.firstName} ${req.user?.lastName}`,
        email: req.user?.email,
      },
    });

    console.log('[Contracts] Contract submission created:', contractSubmission._id);

    res.json({
      success: true,
      contract: {
        _id: contractSubmission._id,
        docusealSubmissionId: submissionId,
        name: contractSubmission.name,
        status: contractSubmission.status,
        signers: contractSubmission.signers.map(s => ({
          role: s.role,
          email: s.email,
          name: s.name,
          status: s.status,
          signingUrl: s.signingUrl,
        })),
      },
      message: `Contrat envoyé à ${signers.length} signataire(s)`,
    });

  } catch (error) {
    console.error('[Contracts] Send error:', error.response?.data || error.message);
    res.status(500).json({
      error: 'Erreur lors de l\'envoi du contrat',
      details: error.response?.data || error.message,
    });
  }
});

/**
 * POST /api/contracts/:id/resend/:signerEmail
 * Resend invitation to a specific signer via Resend
 */
router.post('/:id/resend/:signerEmail', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { id, signerEmail } = req.params;

    const contract = await ContractSubmission.findById(id);
    if (!contract) {
      return res.status(404).json({ error: 'Contrat non trouvé' });
    }

    const signer = contract.signers.find(s => s.email === signerEmail);
    if (!signer) {
      return res.status(404).json({ error: 'Signataire non trouvé' });
    }

    if (signer.status === 'completed') {
      return res.status(400).json({ error: 'Ce signataire a déjà signé' });
    }

    if (!signer.signingUrl) {
      return res.status(400).json({ error: 'URL de signature non disponible pour ce signataire' });
    }

    // Send via Resend instead of DocuSeal
    const result = await sendRawEmail({
      to: signer.email,
      subject: `Rappel: Contrat en attente de signature - ${contract.name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Rappel de signature</h2>
          <p>Bonjour ${signer.name || ''},</p>
          <p>Le document <strong>${contract.name}</strong> est en attente de votre signature.</p>
          <p style="margin: 30px 0;">
            <a href="${signer.signingUrl}"
               style="background-color: #3b82f6; color: white; padding: 12px 24px;
                      text-decoration: none; border-radius: 6px; display: inline-block;">
              Signer le document
            </a>
          </p>
          <p style="color: #666; font-size: 14px;">
            Ou copiez ce lien dans votre navigateur :<br>
            <a href="${signer.signingUrl}">${signer.signingUrl}</a>
          </p>
        </div>
      `,
      tags: [{ name: 'contract_resend', value: contract._id.toString() }],
    });

    if (!result.success) {
      console.error('[Contracts] Resend email failed:', result.error);
      return res.status(500).json({ error: 'Échec de l\'envoi de l\'email: ' + result.error });
    }

    // Update signer and add event
    signer.sentAt = new Date();
    signer.status = signer.status === 'pending' ? 'sent' : signer.status;
    signer.emailHistory = signer.emailHistory || [];
    signer.emailHistory.push({
      type: 'resend',
      sentAt: new Date(),
      emailId: result.emailId,
    });

    contract.events.push({
      type: 'resent',
      signerEmail: signerEmail,
      signerRole: signer.role,
      performedBy: {
        userId: req.user?._id,
        name: req.user?.name,
        email: req.user?.email,
      },
      timestamp: new Date(),
    });

    await contract.save();

    res.json({
      success: true,
      message: `Invitation renvoyée à ${signerEmail}`,
      emailId: result.emailId,
    });

  } catch (error) {
    console.error('[Contracts] Resend error:', error);
    res.status(500).json({ error: 'Erreur lors du renvoi de l\'invitation' });
  }
});

/**
 * POST /api/contracts/:id/cancel
 * Cancel a contract submission
 */
router.post('/:id/cancel', requireRole('admin', 'director'), async (req, res) => {
  /* #swagger.requestBody = {
    required: false,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        reason: { type: "string" }
      }
    }}}
  } */
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();
    const contract = await ContractSubmission.findById(req.params.id);

    if (!contract) {
      return res.status(404).json({ error: 'Contrat non trouvé' });
    }

    if (contract.status === 'completed') {
      return res.status(400).json({ error: 'Impossible d\'annuler un contrat complété' });
    }

    // Archive in DocuSeal
    try {
      await axios.delete(
        `${baseUrl}/api/submissions/${contract.docuseal.submissionId}`,
        { headers: { 'X-Auth-Token': apiKey } }
      );
    } catch (err) {
      console.warn('[Contracts] Could not archive in DocuSeal:', err.message);
    }

    contract.status = 'cancelled';
    contract.events.push({
      type: 'cancelled',
      performedBy: {
        userId: req.user?._id,
        name: req.user?.name,
        email: req.user?.email,
      },
      timestamp: new Date(),
      details: { reason: req.body.reason },
    });

    await contract.save();

    res.json({
      success: true,
      message: 'Contrat annulé',
    });

  } catch (error) {
    console.error('[Contracts] Cancel error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'annulation' });
  }
});

/**
 * GET /api/contracts/pending-for/:email
 * Get pending contracts for a specific email
 * Used in portals to show documents awaiting signature
 */
router.get('/pending-for/:email', async (req, res) => {
  try {
    const contracts = await ContractSubmission.findPendingForSigner(req.params.email);

    res.json({
      success: true,
      contracts: contracts.map(c => ({
        _id: c._id,
        name: c.name,
        templateName: c.docuseal.templateName,
        createdAt: c.createdAt,
        signer: c.signers.find(s => s.email === req.params.email),
      })),
    });
  } catch (error) {
    console.error('[Contracts] Pending-for error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération' });
  }
});

/**
 * GET /api/contracts/templates/:templateId/roles
 * Get available signer roles for a template
 */
router.get('/templates/:templateId/roles', async (req, res) => {
  try {
    const { baseUrl, apiKey } = await getDocuSealConfig();

    const response = await axios.get(
      `${baseUrl}/api/templates/${req.params.templateId}`,
      { headers: { 'X-Auth-Token': apiKey } }
    );

    const template = response.data;

    // Build roles with their associated fields
    const roles = template.submitters?.map(s => {
      // Get fields for this submitter
      const submitterFields = template.fields?.filter(f => f.submitter_uuid === s.uuid) || [];

      // Extract field info (name is what we need for pre-filling)
      const fields = submitterFields.map(f => ({
        name: f.name,
        type: f.type, // text, signature, date, checkbox, etc.
        required: f.required || false,
        defaultValue: f.default_value || null,
      }));

      return {
        name: s.name,
        uuid: s.uuid,
        fieldsCount: fields.length,
        fields, // List of fields for this role
      };
    }) || [];

    // Also return a flat list of all fillable fields (non-signature fields)
    const allFillableFields = template.fields
      ?.filter(f => f.type !== 'signature' && f.type !== 'initials')
      .map(f => ({
        name: f.name,
        type: f.type,
        submitterUuid: f.submitter_uuid,
        submitterName: template.submitters?.find(s => s.uuid === f.submitter_uuid)?.name || '',
      })) || [];

    res.json({
      success: true,
      templateName: template.name,
      roles,
      fillableFields: allFillableFields,
    });

  } catch (error) {
    console.error('[Contracts] Get roles error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des rôles' });
  }
});

/**
 * POST /api/contracts/:id/send-invitation
 * Send signing invitation email(s) via Resend
 * Body: {
 *   signerIds: [submitterId, ...] (optional - all pending signers if not specified)
 *   templateId: ObjectId (MessageTemplate)
 *   from: string (email)
 *   fromName: string
 *   customSubject: string (optional - overrides template)
 *   customMessage: string (optional - additional message to include)
 * }
 */
router.post('/:id/send-invitation', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        signerIds: { type: "array", items: { type: "number" } },
        templateId: { type: "string" },
        from: { type: "string" },
        fromName: { type: "string" },
        customSubject: { type: "string" },
        customMessage: { type: "string" }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    const {
      signerIds,
      templateId,
      from,
      fromName,
      customSubject,
      customMessage,
    } = req.body;

    // Get contract
    const contract = await ContractSubmission.findById(id);
    if (!contract) {
      return res.status(404).json({ error: 'Contrat non trouvé' });
    }

    // Determine which signers to send to
    let signersToSend = contract.signers;
    if (signerIds && signerIds.length > 0) {
      signersToSend = contract.signers.filter(s => signerIds.includes(s.submitterId));
    } else {
      // Send to pending signers only by default
      signersToSend = contract.signers.filter(s => s.status === 'pending');
    }

    if (signersToSend.length === 0) {
      return res.status(400).json({ error: 'Aucun signataire à notifier' });
    }

    // Load template if provided
    let emailTemplate = null;
    if (templateId) {
      emailTemplate = await MessageTemplate.findById(templateId);
      if (!emailTemplate || !emailTemplate.active) {
        return res.status(400).json({ error: 'Template email non trouvé ou inactif' });
      }
    }

    const results = [];
    const errors = [];

    for (const signer of signersToSend) {
      try {
        // Build variables for template
        const variables = {
          // Signer info
          signerName: signer.name || '',
          signerEmail: signer.email,
          signerRole: signer.role,
          // Contract info
          contractName: contract.name,
          templateName: contract.docuseal?.templateName || '',
          // Signing URL (the key piece!)
          signingUrl: signer.signingUrl,
          signingLink: signer.signingUrl,
          // Custom message
          customMessage: customMessage || '',
          // Expiration
          expiresAt: contract.expiresAt ? new Date(contract.expiresAt).toLocaleDateString('fr-FR') : 'Non définie',
        };

        // If we have a template, use it
        if (emailTemplate) {
          const result = await sendEmailWithTemplate({
            templateId: emailTemplate._id,
            to: signer.email,
            variables,
            from,
            fromName,
          });

          if (result.success) {
            results.push({
              email: signer.email,
              name: signer.name,
              role: signer.role,
              emailId: result.emailId,
            });

            // Update signer status
            signer.status = 'sent';
            signer.sentAt = new Date();
            signer.emailHistory = signer.emailHistory || [];
            signer.emailHistory.push({
              type: 'invitation',
              sentAt: new Date(),
              emailId: result.emailId,
              templateId: emailTemplate._id,
              from,
            });
          } else {
            errors.push({
              email: signer.email,
              error: result.error,
            });
          }
        } else {
          // Send raw email without template
          const subject = customSubject || `Contrat à signer: ${contract.name}`;
          const html = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2>Bonjour ${signer.name || ''},</h2>
              <p>Vous êtes invité(e) à signer le document suivant :</p>
              <p><strong>${contract.name}</strong></p>
              ${customMessage ? `<p>${customMessage}</p>` : ''}
              <p style="margin: 30px 0;">
                <a href="${signer.signingUrl}"
                   style="background-color: #3b82f6; color: white; padding: 12px 24px;
                          text-decoration: none; border-radius: 6px; display: inline-block;">
                  Signer le document
                </a>
              </p>
              <p style="color: #666; font-size: 14px;">
                Ou copiez ce lien dans votre navigateur :<br>
                <a href="${signer.signingUrl}">${signer.signingUrl}</a>
              </p>
              ${contract.expiresAt ? `<p style="color: #666; font-size: 12px;">Ce lien expire le ${new Date(contract.expiresAt).toLocaleDateString('fr-FR')}</p>` : ''}
            </div>
          `;

          const result = await sendRawEmail({
            to: signer.email,
            subject,
            html,
            from,
            fromName,
            tags: [{ name: 'contract_invitation', value: contract._id.toString() }],
          });

          if (result.success) {
            results.push({
              email: signer.email,
              name: signer.name,
              role: signer.role,
              emailId: result.emailId,
            });

            // Update signer status
            signer.status = 'sent';
            signer.sentAt = new Date();
            signer.emailHistory = signer.emailHistory || [];
            signer.emailHistory.push({
              type: 'invitation',
              sentAt: new Date(),
              emailId: result.emailId,
              from,
            });
          } else {
            errors.push({
              email: signer.email,
              error: result.error,
            });
          }
        }
      } catch (signerError) {
        console.error(`[Contracts] Error sending to ${signer.email}:`, signerError);
        errors.push({
          email: signer.email,
          error: signerError.message,
        });
      }
    }

    // Update contract status if at least one email was sent
    if (results.length > 0) {
      contract.status = 'sent';
      contract.events.push({
        type: 'invitations_sent',
        performedBy: {
          userId: req.user?._id,
          name: req.user?.name || `${req.user?.firstName} ${req.user?.lastName}`,
          email: req.user?.email,
        },
        timestamp: new Date(),
        details: {
          recipients: results.map(r => r.email),
          templateId: templateId || null,
          from,
        },
      });
      await contract.save();
    }

    console.log(`[Contracts] Invitations sent: ${results.length} success, ${errors.length} errors`);

    res.json({
      success: results.length > 0,
      sent: results,
      errors: errors.length > 0 ? errors : undefined,
      message: errors.length === 0
        ? `Invitations envoyées à ${results.length} signataire(s)`
        : `${results.length} invitation(s) envoyée(s), ${errors.length} erreur(s)`,
    });

  } catch (error) {
    console.error('[Contracts] Send invitation error:', error);
    res.status(500).json({
      error: 'Erreur lors de l\'envoi des invitations',
      details: error.message,
    });
  }
});

/**
 * POST /api/contracts/:id/send-reminder
 * Send reminder email to signers who haven't signed yet
 */
router.post('/:id/send-reminder', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        signerIds: { type: "array", items: { type: "number" } },
        templateId: { type: "string" },
        from: { type: "string" },
        fromName: { type: "string" },
        customMessage: { type: "string" }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    const {
      signerIds,
      templateId,
      from,
      fromName,
      customMessage,
    } = req.body;

    const contract = await ContractSubmission.findById(id);
    if (!contract) {
      return res.status(404).json({ error: 'Contrat non trouvé' });
    }

    // Get signers who have been sent but haven't signed
    let signersToRemind = contract.signers.filter(s =>
      s.status === 'sent' || s.status === 'opened'
    );

    if (signerIds && signerIds.length > 0) {
      signersToRemind = signersToRemind.filter(s => signerIds.includes(s.submitterId));
    }

    if (signersToRemind.length === 0) {
      return res.status(400).json({ error: 'Aucun signataire à relancer' });
    }

    const results = [];
    const errors = [];

    for (const signer of signersToRemind) {
      try {
        const variables = {
          signerName: signer.name || '',
          signerEmail: signer.email,
          signerRole: signer.role,
          contractName: contract.name,
          signingUrl: signer.signingUrl,
          signingLink: signer.signingUrl,
          customMessage: customMessage || '',
          expiresAt: contract.expiresAt ? new Date(contract.expiresAt).toLocaleDateString('fr-FR') : 'Non définie',
        };

        if (templateId) {
          const result = await sendEmailWithTemplate({
            templateId,
            to: signer.email,
            variables,
            from,
            fromName,
          });

          if (result.success) {
            results.push({ email: signer.email, emailId: result.emailId });
            signer.emailHistory = signer.emailHistory || [];
            signer.emailHistory.push({
              type: 'reminder',
              sentAt: new Date(),
              emailId: result.emailId,
              templateId,
            });
          } else {
            errors.push({ email: signer.email, error: result.error });
          }
        } else {
          // Raw reminder email
          const result = await sendRawEmail({
            to: signer.email,
            subject: `Rappel: Contrat en attente de signature - ${contract.name}`,
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Rappel de signature</h2>
                <p>Bonjour ${signer.name || ''},</p>
                <p>Le document <strong>${contract.name}</strong> est toujours en attente de votre signature.</p>
                ${customMessage ? `<p>${customMessage}</p>` : ''}
                <p style="margin: 30px 0;">
                  <a href="${signer.signingUrl}"
                     style="background-color: #f59e0b; color: white; padding: 12px 24px;
                            text-decoration: none; border-radius: 6px; display: inline-block;">
                    Signer maintenant
                  </a>
                </p>
              </div>
            `,
            from,
            fromName,
            tags: [{ name: 'contract_reminder', value: contract._id.toString() }],
          });

          if (result.success) {
            results.push({ email: signer.email, emailId: result.emailId });
            signer.emailHistory = signer.emailHistory || [];
            signer.emailHistory.push({
              type: 'reminder',
              sentAt: new Date(),
              emailId: result.emailId,
            });
          } else {
            errors.push({ email: signer.email, error: result.error });
          }
        }
      } catch (err) {
        errors.push({ email: signer.email, error: err.message });
      }
    }

    if (results.length > 0) {
      contract.events.push({
        type: 'reminders_sent',
        performedBy: {
          userId: req.user?._id,
          name: req.user?.name || `${req.user?.firstName} ${req.user?.lastName}`,
          email: req.user?.email,
        },
        timestamp: new Date(),
        details: { recipients: results.map(r => r.email) },
      });
      await contract.save();
    }

    res.json({
      success: results.length > 0,
      sent: results,
      errors: errors.length > 0 ? errors : undefined,
      message: `${results.length} rappel(s) envoyé(s)`,
    });

  } catch (error) {
    console.error('[Contracts] Send reminder error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'envoi des rappels' });
  }
});

export default router;
