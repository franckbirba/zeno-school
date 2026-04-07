import express from 'express';
import mongoose from 'mongoose';
import axios from 'axios';
import Internship from '../models/Internship.js';
import ContractSubmission from '../models/ContractSubmission.js';
import IntegrationConfig from '../models/IntegrationConfig.js';
import AppSettings from '../models/AppSettings.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { escapeRegex } from '../utils/escapeRegex.js';

function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function getDocuSealConfig() {
  const config = await IntegrationConfig.findOne({ key: 'docuseal', active: true });
  if (!config || !config.configured) throw new Error('DocuSeal not configured');
  let { baseUrl, apiKey } = config.config;
  baseUrl = baseUrl.replace(/\/$/, '');
  // SSRF protection — only allow HTTPS external URLs (H5)
  if (!/^https:\/\//i.test(baseUrl)) {
    throw new Error('DocuSeal baseUrl must use HTTPS');
  }
  const url = new URL(baseUrl);
  const blockedHosts = ['localhost', '127.0.0.1', '0.0.0.0', '169.254.169.254', '[::1]'];
  if (blockedHosts.includes(url.hostname) || /^(10|172\.(1[6-9]|2\d|3[01])|192\.168)\./.test(url.hostname)) {
    throw new Error('DocuSeal baseUrl cannot point to internal/private addresses');
  }
  return { baseUrl, apiKey };
}

const router = express.Router();
router.use(authenticateToken);

// ObjectId validation middleware (H1)
router.param('id', (req, res, next, id) => {
  if (!isValidId(id)) return res.status(400).json({ error: 'Invalid ID format' });
  next();
});

// GET all internships (paginated, filterable)
router.get('/', async (req, res) => {
  /* #swagger.tags = ['Internships']
     #swagger.summary = 'List internships with filters'
     #swagger.parameters['status'] = { in: 'query', type: 'string' }
     #swagger.parameters['yearLevel'] = { in: 'query', type: 'number' }
     #swagger.parameters['promotionId'] = { in: 'query', type: 'string' }
     #swagger.parameters['studentId'] = { in: 'query', type: 'string' }
     #swagger.parameters['partnerId'] = { in: 'query', type: 'string' }
     #swagger.parameters['alertLevel'] = { in: 'query', type: 'string' }
  */
  try {
    const { status, yearLevel, promotionId, studentId, partnerId, alertLevel, search } = req.query;
    const filter = {};
    // Type-cast all filter values to prevent NoSQL injection (H2)
    if (status) filter.status = String(status);
    if (yearLevel) filter.yearLevel = Number(yearLevel);
    if (promotionId) filter.promotionId = String(promotionId);
    if (studentId) filter.studentId = String(studentId);
    if (partnerId) filter.partnerId = String(partnerId);
    if (alertLevel) filter.alertLevel = String(alertLevel);

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { title: regex },
        { 'company.name': regex },
        { 'company.supervisorName': regex },
      ];
    }

    const pag = getPagination(req.query);
    const [items, total] = await Promise.all([
      Internship.find(filter)
        .populate('studentId', 'firstName lastName matricule email')
        .populate('partnerId', 'name')
        .populate('promotionId', 'name')
        .sort({ createdAt: -1 })
        .skip(pag.skip)
        .limit(pag.limit),
      Internship.countDocuments(filter),
    ]);

    res.json(paginatedResponse(items, total, pag));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET internship stats
router.get('/stats', async (req, res) => {
  /* #swagger.tags = ['Internships']
     #swagger.summary = 'Internship dashboard stats' */
  try {
    const { promotionId, yearLevel } = req.query;
    const match = {};
    if (promotionId) match.promotionId = promotionId;
    if (yearLevel) match.yearLevel = Number(yearLevel);

    const [byStatus, byAlert, byYear] = await Promise.all([
      Internship.aggregate([
        { $match: match },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Internship.aggregate([
        { $match: { ...match, alertLevel: { $in: ['orange', 'red'] } } },
        { $group: { _id: '$alertLevel', count: { $sum: 1 } } },
      ]),
      Internship.aggregate([
        { $match: match },
        { $group: { _id: '$yearLevel', count: { $sum: 1 }, signed: { $sum: { $cond: [{ $in: ['$status', ['director_signed', 'active', 'completed', 'evaluation_pending', 'evaluated']] }, 1, 0] } } } },
      ]),
    ]);

    res.json({ byStatus, byAlert, byYear });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET active alerts (orange + red)
router.get('/alerts', async (req, res) => {
  /* #swagger.tags = ['Internships']
     #swagger.summary = 'Internship deadline alerts' */
  try {
    const alerts = await Internship.find({
      alertLevel: { $in: ['orange', 'red'] },
      alertDismissed: { $ne: true },
      status: { $nin: ['director_signed', 'active', 'completed', 'evaluation_pending', 'evaluated', 'cancelled'] },
    })
      .populate('studentId', 'firstName lastName matricule email promotionId')
      .populate('promotionId', 'name')
      .sort({ conventionDeadline: 1 });

    res.json(alerts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single internship
router.get('/:id', async (req, res) => {
  /* #swagger.tags = ['Internships']
     #swagger.summary = 'Get internship detail' */
  try {
    const internship = await Internship.findById(req.params.id)
      .populate('studentId', 'firstName lastName matricule email phone promotionId')
      .populate('partnerId', 'name contactEmail contactPhone')
      .populate('promotionId', 'name')
      .populate('convention.contractSubmissionId');

    if (!internship) {
      return res.status(404).json({ error: 'Internship not found' });
    }
    res.json(internship);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create internship
router.post('/', async (req, res) => {
  /* #swagger.tags = ['Internships']
     #swagger.summary = 'Create a new internship'
     #swagger.requestBody = {
       required: true,
       content: { "application/json": { schema: {
         type: "object",
         required: ["studentId", "promotionId", "title", "startDate", "endDate", "yearLevel", "type", "company"],
         properties: {
           studentId: { type: "string" },
           promotionId: { type: "string" },
           partnerId: { type: "string" },
           title: { type: "string" },
           description: { type: "string" },
           startDate: { type: "string", format: "date" },
           endDate: { type: "string", format: "date" },
           yearLevel: { type: "number", enum: [1,2,3] },
           type: { type: "string", enum: ["observation","application","end_of_studies"] },
           company: { type: "object" },
           remuneration: { type: "object" }
         }
       }}}
     } */
  try {
    // Allowlist — prevent mass assignment (C1)
    const { studentId, promotionId, partnerId, jobOfferId, title, description,
      startDate, endDate, yearLevel, type, company, remuneration, notes, tags } = req.body;
    const internship = new Internship({
      studentId, promotionId, partnerId, jobOfferId, title, description,
      startDate, endDate, yearLevel, type, company, remuneration, notes, tags,
      createdBy: {
        userId: req.user?._id,
        name: req.user ? `${req.user.firstName} ${req.user.lastName}` : 'System',
      },
    });
    await internship.save();
    res.status(201).json(internship);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update internship (only draft/submitted)
router.put('/:id', async (req, res) => {
  /* #swagger.tags = ['Internships']
     #swagger.summary = 'Update internship (draft/submitted only)' */
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ error: 'Internship not found' });
    }
    if (!['draft', 'submitted'].includes(internship.status)) {
      return res.status(400).json({ error: 'Only draft or submitted internships can be edited' });
    }

    // Allowlist — prevent mass assignment (C2)
    const EDITABLE = ['title', 'description', 'startDate', 'endDate', 'yearLevel',
      'type', 'company', 'remuneration', 'partnerId', 'jobOfferId', 'notes', 'tags'];
    for (const key of EDITABLE) {
      if (req.body[key] !== undefined) internship[key] = req.body[key];
    }
    await internship.save();
    res.json(internship);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PATCH transition status
router.patch('/:id/status', async (req, res) => {
  /* #swagger.tags = ['Internships']
     #swagger.summary = 'Transition internship status'
     #swagger.requestBody = {
       required: true,
       content: { "application/json": { schema: {
         type: "object",
         required: ["status"],
         properties: {
           status: { type: "string" },
           reason: { type: "string" }
         }
       }}}
     } */
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ error: 'Internship not found' });
    }

    const { status: newStatus, reason } = req.body;
    const userName = req.user ? `${req.user.firstName} ${req.user.lastName}` : 'System';
    await internship.transition(newStatus, req.user?._id, userName, reason);

    res.json(internship);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST submit evaluation
router.post('/:id/evaluation', async (req, res) => {
  /* #swagger.tags = ['Internships']
     #swagger.summary = 'Submit internship evaluation' */
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ error: 'Internship not found' });
    }
    if (internship.status !== 'evaluation_pending') {
      return res.status(400).json({ error: 'Internship is not in evaluation_pending status' });
    }

    // Allowlist — prevent mass assignment (H4)
    const { companyRating, companyComments, schoolRating, schoolComments } = req.body;
    internship.evaluation = {
      companyRating, companyComments, schoolRating, schoolComments,
      evaluatedAt: new Date(),
      evaluatedBy: req.user ? `${req.user.firstName} ${req.user.lastName}` : 'System',
    };
    const userName = req.user ? `${req.user.firstName} ${req.user.lastName}` : 'System';
    await internship.transition('evaluated', req.user?._id, userName, 'Evaluation submitted');

    res.json(internship);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST send convention via DocuSeal (3 sequential signers)
router.post('/:id/send-convention', async (req, res) => {
  /* #swagger.tags = ['Internships']
     #swagger.summary = 'Send convention tripartite via DocuSeal' */
  try {
    const internship = await Internship.findById(req.params.id)
      .populate('studentId', 'firstName lastName email phone matricule')
      .populate('promotionId', 'name');

    if (!internship) return res.status(404).json({ error: 'Internship not found' });
    if (internship.status !== 'approved') {
      return res.status(400).json({ error: 'Internship must be in approved status to send convention' });
    }

    const { baseUrl, apiKey } = await getDocuSealConfig();

    // Get convention template ID from settings
    const settings = await AppSettings.findOne({ key: 'conventionTemplateId' });
    const templateId = req.body.templateId || settings?.value;
    if (!templateId) {
      return res.status(400).json({ error: 'Convention template ID not configured. Set it in Settings or pass templateId in body.' });
    }

    // Get director email from settings
    const directorSettings = await AppSettings.findOne({ key: 'directorEmail' });
    const directorEmail = req.body.directorEmail || directorSettings?.value;
    const directorName = req.body.directorName || 'Direction Epitech Africa';
    if (!directorEmail) {
      return res.status(400).json({ error: 'Director email not configured. Set it in Settings or pass directorEmail in body.' });
    }

    const student = internship.studentId;
    const studentFullName = `${student.firstName} ${student.lastName}`;

    // Format dates for convention
    const formatDate = (d) => d ? new Date(d).toLocaleDateString('fr-FR') : '';

    // Pre-fill convention template fields
    const values = {
      'Nom Étudiant': student.lastName,
      'Prénom Étudiant': student.firstName,
      'Email Étudiant': student.email,
      'Téléphone Étudiant': student.phone || '',
      'Matricule': student.matricule || '',
      'Promotion': internship.promotionId?.name || '',
      'Entreprise': internship.company.name,
      'Adresse Entreprise': internship.company.address || '',
      'Ville Entreprise': internship.company.city || '',
      'Pays Entreprise': internship.company.country || '',
      'Tuteur Entreprise': internship.company.supervisorName,
      'Email Tuteur': internship.company.supervisorEmail,
      'Téléphone Tuteur': internship.company.supervisorPhone || '',
      'Fonction Tuteur': internship.company.supervisorTitle || '',
      'Poste': internship.title,
      'Description': internship.description || '',
      'Date début': formatDate(internship.startDate),
      'Date fin': formatDate(internship.endDate),
      'Durée': `${internship.duration || 0} semaines`,
      'Type de stage': internship.type,
      'Rémunération': internship.remuneration?.amount
        ? `${internship.remuneration.amount} ${internship.remuneration.currency}/${internship.remuneration.frequency}`
        : 'Non rémunéré',
    };

    // Create DocuSeal submission with 3 ordered signers
    const docusealPayload = {
      template_id: Number(templateId),
      send_email: true,
      order: 'preserved',
      submitters: [
        {
          role: 'Etudiant',
          email: student.email,
          name: studentFullName,
          values,
          order: 1,
        },
        {
          role: 'Entreprise',
          email: internship.company.supervisorEmail,
          name: internship.company.supervisorName,
          values,
          order: 2,
        },
        {
          role: 'Directeur',
          email: directorEmail,
          name: directorName,
          values,
          order: 3,
        },
      ],
    };

    const response = await axios.post(
      `${baseUrl}/api/submissions`,
      docusealPayload,
      { headers: { 'X-Auth-Token': apiKey, 'Content-Type': 'application/json' } },
    );

    const submissionData = Array.isArray(response.data) ? response.data : [response.data];
    const submissionId = submissionData[0]?.submission_id || submissionData[0]?.id;

    // Create ContractSubmission record
    const contract = await ContractSubmission.create({
      docuseal: {
        submissionId,
        templateId: Number(templateId),
        templateName: 'Convention Tripartite',
      },
      name: `Convention — ${studentFullName} — ${internship.company.name}`,
      category: 'internship',
      status: 'sent',
      internshipId: internship._id,
      signers: [
        {
          role: 'Etudiant',
          email: student.email,
          name: studentFullName,
          associationType: 'student',
          associationId: student._id,
          status: 'sent',
          sentAt: new Date(),
          order: 1,
        },
        {
          role: 'Entreprise',
          email: internship.company.supervisorEmail,
          name: internship.company.supervisorName,
          associationType: 'external',
          status: 'pending',
          order: 2,
        },
        {
          role: 'Directeur',
          email: directorEmail,
          name: directorName,
          associationType: 'staff',
          status: 'pending',
          order: 3,
        },
      ],
      primaryAssociation: {
        type: 'student',
        id: student._id,
        name: studentFullName,
        email: student.email,
        matricule: student.matricule,
      },
      source: { type: 'internship_convention' },
      events: [{
        type: 'created',
        performedBy: {
          userId: req.user?._id,
          name: req.user ? `${req.user.firstName} ${req.user.lastName}` : 'System',
        },
        timestamp: new Date(),
      }],
    });

    // Update internship
    internship.convention = {
      contractSubmissionId: contract._id,
      templateId: Number(templateId),
      sentAt: new Date(),
    };
    const userName = req.user ? `${req.user.firstName} ${req.user.lastName}` : 'System';
    await internship.transition('convention_sent', req.user?._id, userName, 'Convention envoyée via DocuSeal');

    res.json({
      success: true,
      internship,
      contractId: contract._id,
      contractStatus: contract.status,
    });
  } catch (error) {
    console.error('[Internships] Error sending convention:', error.response?.data || error.message);
    res.status(500).json({ error: 'Erreur lors de l\'envoi de la convention. Vérifiez la configuration DocuSeal.' });
  }
});

// DELETE internship (draft only)
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  /* #swagger.tags = ['Internships']
     #swagger.summary = 'Delete internship (draft only)' */
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ error: 'Internship not found' });
    }
    if (internship.status !== 'draft') {
      return res.status(400).json({ error: 'Only draft internships can be deleted' });
    }
    await Internship.findByIdAndDelete(req.params.id);
    res.json({ message: 'Internship deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
