import Promotion from '../models/Promotion.js';
import DocumentMetadata from '../models/DocumentMetadata.js';
import { uploadToMinio, getPresignedUrl } from '../config/minio.js';

/**
 * Map legacy document types to standardized types
 */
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

/**
 * Create a document upload handler for a given entity type.
 *
 * @param {import('mongoose').Model} Model - The Mongoose model (Student or Candidate)
 * @param {'student' | 'candidate'} entityType - The entity type string
 * @returns {Function} Express route handler
 */
export function createDocumentUploadHandler(Model, entityType) {
  const isStudent = entityType === 'student';
  const entityLabel = isStudent ? 'Étudiant' : 'Candidat';
  const paramName = isStudent ? 'studentId' : 'candidateId';
  const authField = isStudent ? 'role' : 'type';
  const authValue = entityType;

  return async (req, res) => {
    try {
      const entityId = req.params[paramName];

      // Entity can only upload their own documents
      if (req.user[authField] === authValue && req.user.id !== entityId) {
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

      const entity = await Model.findById(entityId);
      if (!entity) {
        return res.status(404).json({ error: `${entityLabel} non trouvé` });
      }

      // Sanitize filename for S3 key (ASCII-safe), keep original for display
      const displayName = name || Buffer.from(file.originalname, 'latin1').toString('utf8');
      const safeFilename = displayName
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // strip accents
        .replace(/[^a-zA-Z0-9._-]/g, '_') // replace non-ASCII
        .replace(/_+/g, '_'); // collapse underscores
      const s3Key = `persons/${entityId}/${type}/${Date.now()}_${safeFilename}`;
      const url = await uploadToMinio(file.buffer, s3Key, file.mimetype);

      // Add document to entity
      entity.documents.push({
        type,
        name: displayName,
        url,
        s3Key,
        status: 'pending',
      });

      await entity.save();

      // Build associations for DocumentMetadata
      let associations;
      if (isStudent) {
        const promotion = entity.currentPromotion
          ? await Promotion.findById(entity.currentPromotion).lean()
          : null;

        associations = {
          studentId: entity._id,
          studentMatricule: entity.matricule,
          studentName: `${entity.firstName} ${entity.lastName}`,
          promotionId: promotion?._id,
          promotionName: promotion?.name,
        };
      } else {
        associations = {
          candidateId: entity._id,
          candidateName: `${entity.firstName} ${entity.lastName}`,
        };
      }

      // Create DocumentMetadata for file explorer
      await DocumentMetadata.create({
        filename: name || file.originalname,
        originalFilename: file.originalname,
        minioKey: s3Key,
        minioBucket: 'epitech-documents',
        mimeType: file.mimetype,
        fileSize: file.size,
        documentType: mapLegacyDocType(type),
        status: 'pending',
        associations,
        uploadedBy: {
          userId: req.user.id,
          name: req.user.name || `${req.user.firstName} ${req.user.lastName}`,
          email: req.user.email,
        },
      });

      console.log(`[Documents] Document uploaded for ${entityType} ${entityId}: ${type}`);

      res.json({
        success: true,
        message: 'Document téléversé avec succès',
        document: entity.documents[entity.documents.length - 1],
      });
    } catch (error) {
      console.error('[Documents] Upload error:', error);
      res.status(500).json({ error: 'Erreur lors du téléversement du document' });
    }
  };
}

/**
 * Create a document validation handler for a given entity type.
 *
 * @param {import('mongoose').Model} Model - The Mongoose model (Student or Candidate)
 * @param {'student' | 'candidate'} entityType - The entity type string
 * @returns {Function} Express route handler
 */
export function createDocumentValidationHandler(Model, entityType) {
  const entityLabel = entityType === 'student' ? 'Étudiant' : 'Candidat';
  const paramName = entityType === 'student' ? 'studentId' : 'candidateId';

  return async (req, res) => {
    try {
      const entityId = req.params[paramName];
      const { documentId } = req.params;
      const { status, rejectionReason, validatedBy } = req.body;

      if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Statut invalide' });
      }

      const entity = await Model.findById(entityId);
      if (!entity) {
        return res.status(404).json({ error: `${entityLabel} non trouvé` });
      }

      const doc = entity.documents.id(documentId);
      if (!doc) {
        return res.status(404).json({ error: 'Document non trouvé' });
      }

      doc.status = status;
      doc.validatedBy = validatedBy;
      doc.validatedAt = new Date();
      if (status === 'rejected' && rejectionReason) {
        doc.rejectionReason = rejectionReason;
      }

      await entity.save();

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
  };
}

/**
 * Create a document view handler for a given entity type.
 *
 * @param {import('mongoose').Model} Model - The Mongoose model (Student or Candidate)
 * @param {'student' | 'candidate'} entityType - The entity type string
 * @returns {Function} Express route handler
 */
export function createDocumentViewHandler(Model, entityType) {
  const entityLabel = entityType === 'student' ? 'Étudiant' : 'Candidat';
  const paramName = entityType === 'student' ? 'studentId' : 'candidateId';
  const authField = entityType === 'student' ? 'role' : 'type';

  return async (req, res) => {
    try {
      const entityId = req.params[paramName];
      const { documentId } = req.params;

      // Users can only view their own documents
      if (req.user[authField] === entityType && req.user.id !== entityId) {
        return res.status(403).json({ error: 'Accès refusé' });
      }

      const entity = await Model.findById(entityId);
      if (!entity) {
        return res.status(404).json({ error: `${entityLabel} non trouvé` });
      }

      const doc = entity.documents.id(documentId);
      if (!doc) {
        return res.status(404).json({ error: 'Document non trouvé' });
      }

      const signedUrl = await getPresignedUrl(doc.s3Key, 3600);

      res.json({
        success: true,
        url: signedUrl,
      });
    } catch (error) {
      console.error('[Documents] Get view URL error:', error);
      res.status(500).json({ error: "Erreur lors de la génération de l'URL" });
    }
  };
}
