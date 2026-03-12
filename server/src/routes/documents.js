import express from 'express';
import multer from 'multer';
import mongoose from 'mongoose';
import axios from 'axios';
import Student from '../models/Student.js';
import Candidate from '../models/Candidate.js';
import Contact from '../models/Contact.js';
import Promotion from '../models/Promotion.js';
import DocumentMetadata from '../models/DocumentMetadata.js';
import IntegrationConfig from '../models/IntegrationConfig.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';
import { uploadToMinio, getPresignedUrl, downloadFromMinio } from '../config/minio.js';

const router = express.Router();

// ============================================
// FILE EXPLORER ENDPOINTS
// ============================================

/**
 * Get all documents with search and filtering
 * GET /api/documents/explorer
 */
router.get('/explorer', authenticateToken, async (req, res) => {
  try {
    const {
      query,
      documentType,
      promotionId,
      studentId,
      candidateId,
      status,
      tags,
      dateFrom,
      dateTo,
      folderId,
      page = 1,
      limit = 50,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = req.query;

    const result = await DocumentMetadata.search({
      query,
      documentType,
      promotionId,
      studentId,
      candidateId,
      status,
      tags: tags ? tags.split(',') : undefined,
      dateFrom,
      dateTo,
      folderId: folderId === 'root' ? null : folderId,
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder,
    });

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('[Documents] Explorer search error:', error);
    res.status(500).json({ error: 'Erreur lors de la recherche de documents' });
  }
});

/**
 * Get document statistics
 * GET /api/documents/explorer/stats
 */
router.get('/explorer/stats', authenticateToken, async (req, res) => {
  try {
    const { promotionId } = req.query;
    const stats = await DocumentMetadata.getStats({ promotionId });

    // Also get recent documents
    const recentDocuments = await DocumentMetadata.find({ deletedAt: null })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    res.json({
      success: true,
      stats,
      recentDocuments,
    });
  } catch (error) {
    console.error('[Documents] Stats error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' });
  }
});

/**
 * Get available filter options (promotions, document types, etc.)
 * GET /api/documents/explorer/filters
 */
router.get('/explorer/filters', authenticateToken, async (req, res) => {
  try {
    // Get unique promotions that have documents
    const promotions = await Promotion.find({ status: 'active' })
      .select('name programName startYear endYear')
      .sort({ startYear: -1 })
      .lean();

    // Get document type counts
    const typeCounts = await DocumentMetadata.aggregate([
      { $match: { deletedAt: null } },
      { $group: { _id: '$documentType', count: { $sum: 1 } } },
    ]);

    // Get status counts
    const statusCounts = await DocumentMetadata.aggregate([
      { $match: { deletedAt: null } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Get all unique tags
    const tags = await DocumentMetadata.distinct('tags', { deletedAt: null });

    res.json({
      success: true,
      filters: {
        promotions,
        documentTypes: typeCounts.map(t => ({ type: t._id, count: t.count })),
        statuses: statusCounts.map(s => ({ status: s._id, count: s.count })),
        tags: tags.filter(Boolean).sort(),
      },
    });
  } catch (error) {
    console.error('[Documents] Filters error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des filtres' });
  }
});

/**
 * Get single document details
 * GET /api/documents/explorer/:id
 */
router.get('/explorer/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const document = await DocumentMetadata.findById(id).lean();
    if (!document) {
      return res.status(404).json({ error: 'Document non trouvé' });
    }

    res.json({
      success: true,
      document,
    });
  } catch (error) {
    console.error('[Documents] Get document error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du document' });
  }
});

/**
 * Get presigned URL for viewing/downloading a document
 * GET /api/documents/explorer/:id/url
 */
router.get('/explorer/:id/url', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { download } = req.query;

    const document = await DocumentMetadata.findById(id);
    if (!document) {
      return res.status(404).json({ error: 'Document non trouvé' });
    }

    // Generate presigned URL (valid 1 hour)
    const signedUrl = await getPresignedUrl(document.minioKey, 3600);

    res.json({
      success: true,
      url: signedUrl,
      filename: document.originalFilename,
      mimeType: document.mimeType,
    });
  } catch (error) {
    console.error('[Documents] Get URL error:', error);
    res.status(500).json({ error: 'Erreur lors de la génération de l\'URL' });
  }
});

/**
 * Sync existing documents from Student/Candidate to DocumentMetadata
 * POST /api/documents/explorer/sync
 * Staff only - run once to populate DocumentMetadata from existing data
 */
router.post('/explorer/sync', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    let syncedCount = 0;
    let skippedCount = 0;

    // Sync student documents
    const students = await Student.find({ 'documents.0': { $exists: true } })
      .populate('currentPromotion')
      .lean();

    for (const student of students) {
      for (const doc of student.documents) {
        // Check if already synced
        const existing = await DocumentMetadata.findOne({ minioKey: doc.s3Key });
        if (existing) {
          skippedCount++;
          continue;
        }

        await DocumentMetadata.create({
          filename: doc.name,
          originalFilename: doc.name,
          minioKey: doc.s3Key,
          minioBucket: 'epitech-documents',
          mimeType: doc.url?.includes('.pdf') ? 'application/pdf' : 'image/jpeg',
          documentType: mapLegacyDocType(doc.type),
          status: mapLegacyStatus(doc.status),
          associations: {
            studentId: student._id,
            studentMatricule: student.matricule,
            studentName: `${student.firstName} ${student.lastName}`,
            promotionId: student.currentPromotion?._id,
            promotionName: student.currentPromotion?.name,
          },
          uploadedAt: doc.uploadedAt || doc.createdAt || new Date(),
        });
        syncedCount++;
      }
    }

    // Sync candidate documents
    const candidates = await Candidate.find({ 'documents.0': { $exists: true } }).lean();

    for (const candidate of candidates) {
      for (const doc of candidate.documents) {
        // Check if already synced
        const existing = await DocumentMetadata.findOne({ minioKey: doc.s3Key });
        if (existing) {
          skippedCount++;
          continue;
        }

        await DocumentMetadata.create({
          filename: doc.name,
          originalFilename: doc.name,
          minioKey: doc.s3Key,
          minioBucket: 'epitech-documents',
          mimeType: doc.url?.includes('.pdf') ? 'application/pdf' : 'image/jpeg',
          documentType: mapLegacyDocType(doc.type),
          status: mapLegacyStatus(doc.status),
          associations: {
            candidateId: candidate._id,
            candidateName: `${candidate.firstName} ${candidate.lastName}`,
          },
          uploadedAt: doc.uploadedAt || doc.createdAt || new Date(),
        });
        syncedCount++;
      }
    }

    console.log(`[Documents] Sync completed: ${syncedCount} synced, ${skippedCount} skipped`);

    // Also sync DocuSeal submissions
    const docusealResult = await syncDocuSealSubmissions();
    syncedCount += docusealResult.synced;
    skippedCount += docusealResult.skipped;

    res.json({
      success: true,
      message: `Synchronisation terminée`,
      syncedCount,
      skippedCount,
      docusealPending: docusealResult.pending || 0,
    });
  } catch (error) {
    console.error('[Documents] Sync error:', error);
    res.status(500).json({ error: 'Erreur lors de la synchronisation' });
  }
});

/**
 * Sync DocuSeal submissions to DocumentMetadata
 * Fetches all completed submissions and creates entries for missing ones
 * DocuSeal API structure: each item is a submission with nested submitters array
 */
async function syncDocuSealSubmissions() {
  let synced = 0;
  let skipped = 0;
  let pending = 0;

  try {
    // Get DocuSeal config
    const config = await IntegrationConfig.findOne({ key: 'docuseal', active: true });
    if (!config || !config.configured || !config.config?.baseUrl || !config.config?.apiKey) {
      console.log('[Documents] DocuSeal not configured, skipping submission sync');
      return { synced: 0, skipped: 0, pending: 0 };
    }

    const { baseUrl, apiKey } = config.config;
    const cleanBaseUrl = baseUrl.replace(/\/$/, '');

    // Fetch all submissions from DocuSeal
    const response = await axios.get(`${cleanBaseUrl}/api/submissions`, {
      headers: { 'X-Auth-Token': apiKey },
    });

    const submissions = Array.isArray(response.data) ? response.data : (response.data.data || []);
    console.log(`[Documents] Found ${submissions.length} DocuSeal submissions to check`);

    for (const submission of submissions) {
      // Check submission status - must be 'completed'
      if (submission.status !== 'completed') {
        pending++;
        continue;
      }

      // Check if already synced in DocumentMetadata
      const existing = await DocumentMetadata.findOne({ 'docuseal.submissionId': submission.id });
      if (existing) {
        skipped++;
        continue;
      }

      // Get first signer's email for association lookup
      const firstSigner = submission.submitters?.[0];
      const signerEmail = firstSigner?.email;
      let associations = {};

      if (signerEmail) {
        // Try students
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

      // Download signed document from combined_document_url
      let minioKey = null;
      let fileSize = 0;

      const docUrl = submission.combined_document_url;
      if (docUrl) {
        try {
          console.log(`[Documents] Downloading signed document from: ${docUrl}`);
          const pdfResponse = await axios.get(docUrl, {
            responseType: 'arraybuffer',
            headers: { 'X-Auth-Token': apiKey },
          });
          const pdfBuffer = Buffer.from(pdfResponse.data);
          fileSize = pdfBuffer.length;

          const timestamp = Date.now();
          const templateName = submission.template?.name || 'contract';
          const sanitizedName = templateName.replace(/[^a-zA-Z0-9]/g, '_');
          minioKey = `contracts/${new Date().getFullYear()}/${submission.id}_${sanitizedName}_${timestamp}.pdf`;

          await uploadToMinio(pdfBuffer, minioKey, 'application/pdf');
          console.log(`[Documents] Signed document uploaded to MinIO: ${minioKey}`);
        } catch (downloadError) {
          console.error('[Documents] Failed to download/upload signed document:', downloadError.message);
        }
      }

      // Get template info
      const templateName = submission.template?.name || 'Contract';
      const templateId = submission.template?.id;

      // Create DocumentMetadata
      await DocumentMetadata.create({
        filename: `${templateName}_signed.pdf`,
        originalFilename: `${templateName}.pdf`,
        minioKey: minioKey || `docuseal/submission_${submission.id}`,
        minioBucket: 'epitech-documents',
        mimeType: 'application/pdf',
        fileSize,
        documentType: 'contract',
        status: 'signed',
        associations,
        docuseal: {
          submissionId: submission.id,
          templateId: templateId,
          templateName: templateName,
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
        tags: ['docuseal', 'signed', templateName.toLowerCase()].filter(Boolean),
      });

      synced++;
      console.log(`[Documents] Synced DocuSeal submission ${submission.id} (${templateName}) for ${signerEmail}`);
    }

    console.log(`[Documents] DocuSeal sync: ${synced} synced, ${skipped} already present, ${pending} still pending signature`);
    return { synced, skipped, pending };
  } catch (error) {
    console.error('[Documents] DocuSeal sync error:', error.message);
    if (error.response) {
      console.error('[Documents] DocuSeal API response:', error.response.status, error.response.data);
    }
    return { synced, skipped, pending };
  }
}

/**
 * Debug endpoint to check DocuSeal submissions structure
 * GET /api/documents/explorer/docuseal-debug
 */
router.get('/explorer/docuseal-debug', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    const config = await IntegrationConfig.findOne({ key: 'docuseal', active: true });
    if (!config || !config.configured || !config.config?.baseUrl || !config.config?.apiKey) {
      return res.json({ error: 'DocuSeal not configured', configured: false });
    }

    const { baseUrl, apiKey } = config.config;
    const cleanBaseUrl = baseUrl.replace(/\/$/, '');

    // Fetch submissions from DocuSeal
    const response = await axios.get(`${cleanBaseUrl}/api/submissions`, {
      headers: { 'X-Auth-Token': apiKey },
    });

    const submitters = Array.isArray(response.data) ? response.data : (response.data.data || []);

    // Return debug info
    res.json({
      success: true,
      docusealUrl: cleanBaseUrl,
      totalSubmitters: submitters.length,
      submitters: submitters.slice(0, 10), // Return first 10 for debugging
      sampleStructure: submitters[0] || null,
      statusValues: [...new Set(submitters.map(s => s.status))],
    });
  } catch (error) {
    res.json({
      error: error.message,
      response: error.response?.data,
      status: error.response?.status,
    });
  }
});

// Helper to map legacy document types
function mapLegacyDocType(type) {
  const mapping = {
    'cni': 'identity',
    'passport': 'identity',
    'id_card': 'identity',
    'photo': 'identity',
    'bac': 'diploma',
    'diploma': 'diploma',
    'transcript': 'transcript',
    'invoice': 'invoice',
    'receipt': 'receipt',
    'contract': 'contract',
  };
  return mapping[type] || 'other';
}

// Helper to map legacy status
function mapLegacyStatus(status) {
  const mapping = {
    'pending': 'pending',
    'approved': 'completed',
    'rejected': 'archived',
    'validated': 'completed',
  };
  return mapping[status] || 'completed';
}

// ============================================
// PORTAL ROUTES (candidates & students — auth only, no page access check)
// ============================================

const portalStorage = multer.memoryStorage();
const portalUpload = multer({
  storage: portalStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Type de fichier non autorisé. Utilisez JPG, PNG ou PDF.'));
  },
});

// Candidate: upload own document
router.post('/candidate/:candidateId/upload', authenticateToken, portalUpload.single('file'), async (req, res) => {
  try {
    const { candidateId } = req.params;
    if (req.user.type === 'candidate' && req.user.id !== candidateId) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) return res.status(404).json({ error: 'Candidat non trouvé' });
    if (!req.file) return res.status(400).json({ error: 'Aucun fichier fourni' });

    const { type, label } = req.body;
    const s3Key = `candidates/${candidateId}/documents/${Date.now()}-${req.file.originalname}`;
    await uploadToMinio(s3Key, req.file.buffer, req.file.mimetype);

    const newDoc = {
      type: type || 'other',
      label: label || req.file.originalname,
      s3Key,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      status: 'pending',
      uploadedAt: new Date(),
    };

    candidate.documents.push(newDoc);
    await candidate.save();

    const savedDoc = candidate.documents[candidate.documents.length - 1];
    res.status(201).json({ success: true, document: savedDoc });
  } catch (error) {
    console.error('[Documents] Portal candidate upload error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'upload' });
  }
});

// Candidate: view own document
router.get('/candidate/:candidateId/:documentId/view', authenticateToken, async (req, res) => {
  try {
    const { candidateId, documentId } = req.params;
    if (req.user.type === 'candidate' && req.user.id !== candidateId) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) return res.status(404).json({ error: 'Candidat non trouvé' });

    const doc = candidate.documents.id(documentId);
    if (!doc) return res.status(404).json({ error: 'Document non trouvé' });

    const signedUrl = await getPresignedUrl(doc.s3Key, 3600);
    res.json({ success: true, url: signedUrl });
  } catch (error) {
    console.error('[Documents] Portal candidate view error:', error);
    res.status(500).json({ error: 'Erreur lors de la génération de l\'URL' });
  }
});

// Student: upload own document
router.post('/student/:studentId/upload', authenticateToken, portalUpload.single('file'), async (req, res) => {
  try {
    const { studentId } = req.params;
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ error: 'Étudiant non trouvé' });
    if (!req.file) return res.status(400).json({ error: 'Aucun fichier fourni' });

    const { type, label } = req.body;
    const s3Key = `students/${studentId}/documents/${Date.now()}-${req.file.originalname}`;
    await uploadToMinio(s3Key, req.file.buffer, req.file.mimetype);

    const newDoc = {
      type: type || 'other',
      label: label || req.file.originalname,
      s3Key,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      status: 'pending',
      uploadedAt: new Date(),
    };

    student.documents.push(newDoc);
    await student.save();

    const savedDoc = student.documents[student.documents.length - 1];
    res.status(201).json({ success: true, document: savedDoc });
  } catch (error) {
    console.error('[Documents] Portal student upload error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'upload' });
  }
});

// Student: view own document
router.get('/student/:studentId/:documentId/view', authenticateToken, async (req, res) => {
  try {
    const { studentId, documentId } = req.params;
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const student = await Student.findById(studentId);
    if (!student) return res.status(404).json({ error: 'Étudiant non trouvé' });

    const doc = student.documents.id(documentId);
    if (!doc) return res.status(404).json({ error: 'Document non trouvé' });

    const signedUrl = await getPresignedUrl(doc.s3Key, 3600);
    res.json({ success: true, url: signedUrl });
  } catch (error) {
    console.error('[Documents] Portal student view error:', error);
    res.status(500).json({ error: 'Erreur lors de la génération de l\'URL' });
  }
});

// ============================================
// STAFF DOCUMENT ROUTES (with metadata tracking)
// ============================================

// All staff document routes require authentication + page access
router.use(authenticateToken);
router.use(requirePageAccess('documents'));

// Configuration Multer pour upload
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Type de fichier non autorisé. Utilisez JPG, PNG ou PDF.'));
    }
  },
});

/**
 * Upload document pour un candidat
 * POST /api/documents/candidate/:candidateId/upload
 * Candidates can upload their own documents, staff can upload for anyone
 */
router.post('/candidate/:candidateId/upload', upload.single('file'), async (req, res) => {
  try {
    const { candidateId } = req.params;

    // Candidates can only upload their own documents
    if (req.user.type === 'candidate' && req.user.id !== candidateId) {
      return res.status(403).json({ error: 'Accès refusé' });
    }
    const { type, name } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Aucun fichier fourni' });
    }

    if (!type) {
      return res.status(400).json({ error: 'Type de document requis' });
    }

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidat non trouvé' });
    }

    // Upload vers MinIO - un seul dossier par personne (peu importe candidat ou étudiant)
    const s3Key = `persons/${candidateId}/${type}/${Date.now()}_${file.originalname}`;
    const url = await uploadToMinio(file.buffer, s3Key, file.mimetype);

    // Ajouter le document au candidat
    candidate.documents.push({
      type,
      name: name || file.originalname,
      url,
      s3Key,
      status: 'pending',
    });

    await candidate.save();

    // Also create DocumentMetadata for file explorer
    await DocumentMetadata.create({
      filename: name || file.originalname,
      originalFilename: file.originalname,
      minioKey: s3Key,
      minioBucket: 'epitech-documents',
      mimeType: file.mimetype,
      fileSize: file.size,
      documentType: mapLegacyDocType(type),
      status: 'pending',
      associations: {
        candidateId: candidate._id,
        candidateName: `${candidate.firstName} ${candidate.lastName}`,
      },
      uploadedBy: {
        userId: req.user.id,
        name: req.user.name || `${req.user.firstName} ${req.user.lastName}`,
        email: req.user.email,
      },
    });

    // TODO: Envoyer email aux admissions pour validation
    console.log(`[Documents] Document uploaded for candidate ${candidateId}: ${type}`);

    res.json({
      success: true,
      message: 'Document téléversé avec succès',
      document: candidate.documents[candidate.documents.length - 1],
    });

  } catch (error) {
    console.error('[Documents] Upload error:', error);
    res.status(500).json({ error: 'Erreur lors du téléversement du document' });
  }
});

/**
 * Upload document pour un étudiant
 * POST /api/documents/student/:studentId/upload
 * Students can upload their own documents, staff can upload for anyone
 */
router.post('/student/:studentId/upload', upload.single('file'), async (req, res) => {
  try {
    const { studentId } = req.params;

    // Students can only upload their own documents
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Accès refusé' });
    }
    const { type, name } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Aucun fichier fourni' });
    }

    if (!type) {
      return res.status(400).json({ error: 'Type de document requis' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ error: 'Étudiant non trouvé' });
    }

    // Upload vers MinIO - un seul dossier par personne (peu importe candidat ou étudiant)
    const s3Key = `persons/${studentId}/${type}/${Date.now()}_${file.originalname}`;
    const url = await uploadToMinio(file.buffer, s3Key, file.mimetype);

    // Ajouter le document à l'étudiant
    student.documents.push({
      type,
      name: name || file.originalname,
      url,
      s3Key,
      status: 'pending',
    });

    await student.save();

    // Also create DocumentMetadata for file explorer
    const promotion = student.currentPromotion
      ? await Promotion.findById(student.currentPromotion).lean()
      : null;

    await DocumentMetadata.create({
      filename: name || file.originalname,
      originalFilename: file.originalname,
      minioKey: s3Key,
      minioBucket: 'epitech-documents',
      mimeType: file.mimetype,
      fileSize: file.size,
      documentType: mapLegacyDocType(type),
      status: 'pending',
      associations: {
        studentId: student._id,
        studentMatricule: student.matricule,
        studentName: `${student.firstName} ${student.lastName}`,
        promotionId: promotion?._id,
        promotionName: promotion?.name,
      },
      uploadedBy: {
        userId: req.user.id,
        name: req.user.name || `${req.user.firstName} ${req.user.lastName}`,
        email: req.user.email,
      },
    });

    // TODO: Envoyer email au service scolarité pour validation
    console.log(`[Documents] Document uploaded for student ${studentId}: ${type}`);

    res.json({
      success: true,
      message: 'Document téléversé avec succès',
      document: student.documents[student.documents.length - 1],
    });

  } catch (error) {
    console.error('[Documents] Upload error:', error);
    res.status(500).json({ error: 'Erreur lors du téléversement du document' });
  }
});

/**
 * Valider un document (candidat)
 * PUT /api/documents/candidate/:candidateId/:documentId/validate
 * Staff only
 */
router.put('/candidate/:candidateId/:documentId/validate', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { candidateId, documentId } = req.params;
    const { status, rejectionReason, validatedBy } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Statut invalide' });
    }

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidat non trouvé' });
    }

    const doc = candidate.documents.id(documentId);
    if (!doc) {
      return res.status(404).json({ error: 'Document non trouvé' });
    }

    doc.status = status;
    doc.validatedBy = validatedBy;
    doc.validatedAt = new Date();
    if (status === 'rejected' && rejectionReason) {
      doc.rejectionReason = rejectionReason;
    }

    await candidate.save();

    // TODO: Envoyer email au candidat pour l'informer
    console.log(`[Documents] Document ${documentId} validated as ${status}`);

    res.json({
      success: true,
      message: `Document ${status === 'approved' ? 'approuvé' : 'rejeté'}`,
      document: doc,
    });

  } catch (error) {
    console.error('[Documents] Validation error:', error);
    res.status(500).json({ error: 'Erreur lors de la validation du document' });
  }
});

/**
 * Valider un document (étudiant)
 * PUT /api/documents/student/:studentId/:documentId/validate
 * Staff only
 */
router.put('/student/:studentId/:documentId/validate', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { studentId, documentId } = req.params;
    const { status, rejectionReason, validatedBy } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Statut invalide' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ error: 'Étudiant non trouvé' });
    }

    const doc = student.documents.id(documentId);
    if (!doc) {
      return res.status(404).json({ error: 'Document non trouvé' });
    }

    doc.status = status;
    doc.validatedBy = validatedBy;
    doc.validatedAt = new Date();
    if (status === 'rejected' && rejectionReason) {
      doc.rejectionReason = rejectionReason;
    }

    await student.save();

    // TODO: Envoyer email à l'étudiant pour l'informer
    console.log(`[Documents] Document ${documentId} validated as ${status}`);

    res.json({
      success: true,
      message: `Document ${status === 'approved' ? 'approuvé' : 'rejeté'}`,
      document: doc,
    });

  } catch (error) {
    console.error('[Documents] Validation error:', error);
    res.status(500).json({ error: 'Erreur lors de la validation du document' });
  }
});

/**
 * Récupérer tous les documents en attente de validation
 * GET /api/documents/pending
 * Staff only
 */
router.get('/pending', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const candidates = await Candidate.find({
      'documents.status': 'pending',
    }).select('firstName lastName preferredName email phone dateOfBirth birthPlace nationality gender age address city country postalCode bac higherEducation legalGuardian financialGuardian documents');

    const students = await Student.find({
      'documents.status': 'pending',
    }).select('firstName lastName email matricule documents');

    const pendingCandidates = candidates.map(c => ({
      ...c.toObject(),
      type: 'candidate',
      documents: c.documents.filter(d => d.status === 'pending'),
    }));

    const pendingStudents = students.map(s => ({
      ...s.toObject(),
      type: 'student',
      documents: s.documents.filter(d => d.status === 'pending'),
    }));

    res.json({
      success: true,
      pending: [...pendingCandidates, ...pendingStudents],
      count: pendingCandidates.length + pendingStudents.length,
    });

  } catch (error) {
    console.error('[Documents] Get pending error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des documents' });
  }
});

/**
 * Obtenir une URL signée pour voir un document (candidat)
 * GET /api/documents/candidate/:candidateId/:documentId/view
 */
router.get('/candidate/:candidateId/:documentId/view', async (req, res) => {
  try {
    const { candidateId, documentId } = req.params;

    // Candidates can only view their own documents
    if (req.user.type === 'candidate' && req.user.id !== candidateId) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidat non trouvé' });
    }

    const doc = candidate.documents.id(documentId);
    if (!doc) {
      return res.status(404).json({ error: 'Document non trouvé' });
    }

    // Générer URL signée valide 1 heure
    const signedUrl = await getPresignedUrl(doc.s3Key, 3600);

    res.json({
      success: true,
      url: signedUrl,
    });

  } catch (error) {
    console.error('[Documents] Get view URL error:', error);
    res.status(500).json({ error: 'Erreur lors de la génération de l\'URL' });
  }
});

/**
 * Obtenir une URL signée pour voir un document (étudiant)
 * GET /api/documents/student/:studentId/:documentId/view
 */
router.get('/student/:studentId/:documentId/view', async (req, res) => {
  try {
    const { studentId, documentId } = req.params;

    // Students can only view their own documents
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ error: 'Étudiant non trouvé' });
    }

    const doc = student.documents.id(documentId);
    if (!doc) {
      return res.status(404).json({ error: 'Document non trouvé' });
    }

    // Générer URL signée valide 1 heure
    const signedUrl = await getPresignedUrl(doc.s3Key, 3600);

    res.json({
      success: true,
      url: signedUrl,
    });

  } catch (error) {
    console.error('[Documents] Get view URL error:', error);
    res.status(500).json({ error: 'Erreur lors de la génération de l\'URL' });
  }
});

// ============================================
// FOLDER OPERATIONS
// ============================================

/**
 * Move documents to a folder (batch operation)
 * POST /api/documents/move
 */
router.post('/move', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { documentIds, folderId } = req.body;

    if (!Array.isArray(documentIds) || documentIds.length === 0) {
      return res.status(400).json({ error: 'Liste de documents requise' });
    }

    // Verify folder exists (if not 'root')
    let folder = null;
    let folderPath = '/';
    if (folderId && folderId !== 'root' && folderId !== 'null') {
      const Folder = mongoose.model('Folder');
      folder = await Folder.findById(folderId);
      if (!folder || folder.deletedAt) {
        return res.status(404).json({ error: 'Dossier de destination non trouvé' });
      }
      folderPath = folder.path;
    }

    // Update documents
    const result = await DocumentMetadata.updateMany(
      { _id: { $in: documentIds }, deletedAt: null },
      {
        $set: {
          folderId: folder ? folder._id : null,
          folderPath,
        },
      }
    );

    // Update folder stats if moved into a folder
    if (folder) {
      await folder.updateStats();
    }

    res.json({
      success: true,
      message: `${result.modifiedCount} document(s) déplacé(s)`,
      movedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error('[Documents] Move error:', error);
    res.status(500).json({ error: 'Erreur lors du déplacement des documents' });
  }
});

/**
 * Copy documents to a folder (batch operation)
 * POST /api/documents/copy
 */
router.post('/copy', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { documentIds, folderId } = req.body;

    if (!Array.isArray(documentIds) || documentIds.length === 0) {
      return res.status(400).json({ error: 'Liste de documents requise' });
    }

    // Verify folder exists
    let folder = null;
    let folderPath = '/';
    if (folderId && folderId !== 'root' && folderId !== 'null') {
      const Folder = mongoose.model('Folder');
      folder = await Folder.findById(folderId);
      if (!folder || folder.deletedAt) {
        return res.status(404).json({ error: 'Dossier de destination non trouvé' });
      }
      folderPath = folder.path;
    }

    // Get original documents
    const originalDocs = await DocumentMetadata.find({
      _id: { $in: documentIds },
      deletedAt: null,
    }).lean();

    if (originalDocs.length === 0) {
      return res.status(404).json({ error: 'Aucun document trouvé' });
    }

    // Create copies
    const copies = await Promise.all(
      originalDocs.map(async (doc) => {
        const { _id, createdAt, updatedAt, ...docData } = doc;

        // Update MinIO key with copy suffix
        const timestamp = Date.now();
        const keyParts = doc.minioKey.split('/');
        const filename = keyParts.pop();
        const newKey = [...keyParts, `copy_${timestamp}_${filename}`].join('/');

        // Copy the file in MinIO
        try {
          const buffer = await downloadFromMinio(doc.minioKey);
          await uploadToMinio(buffer, newKey, doc.mimeType);
        } catch (err) {
          console.warn(`[Documents] Could not copy MinIO file for ${doc._id}:`, err.message);
        }

        return DocumentMetadata.create({
          ...docData,
          minioKey: newKey,
          filename: `Copie de ${doc.filename}`,
          folderId: folder ? folder._id : null,
          folderPath,
          uploadedBy: {
            userId: req.user.id,
            name: req.user.name || `${req.user.firstName} ${req.user.lastName}`,
            email: req.user.email,
          },
        });
      })
    );

    // Update folder stats
    if (folder) {
      await folder.updateStats();
    }

    res.json({
      success: true,
      message: `${copies.length} document(s) copié(s)`,
      copiedCount: copies.length,
      documents: copies,
    });
  } catch (error) {
    console.error('[Documents] Copy error:', error);
    res.status(500).json({ error: 'Erreur lors de la copie des documents' });
  }
});

/**
 * Update document folder via explorer endpoint
 * GET /api/documents/explorer - add folderId filter support
 * Already implemented via search() static method
 */
router.get('/explorer/by-folder/:folderId', authenticateToken, async (req, res) => {
  try {
    const { folderId } = req.params;
    const { page = 1, limit = 50, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const result = await DocumentMetadata.search({
      folderId: folderId === 'root' ? null : folderId,
      page: parseInt(page),
      limit: parseInt(limit),
      sortBy,
      sortOrder,
    });

    res.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error('[Documents] Get by folder error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des documents' });
  }
});

export default router;
