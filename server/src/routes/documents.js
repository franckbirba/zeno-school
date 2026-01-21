import express from 'express';
import multer from 'multer';
import Student from '../models/Student.js';
import Candidate from '../models/Candidate.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { uploadToMinio, getPresignedUrl } from '../config/minio.js';

const router = express.Router();

// All document routes require authentication
router.use(authenticateToken);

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

    // Ajouter le document
    candidate.documents.push({
      type,
      name: name || file.originalname,
      url,
      s3Key,
      status: 'pending',
    });

    await candidate.save();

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

    // Ajouter le document
    student.documents.push({
      type,
      name: name || file.originalname,
      url,
      s3Key,
      status: 'pending',
    });

    await student.save();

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

export default router;
