import mongoose from 'mongoose';

/**
 * TemplateStorage Model
 *
 * Maps DocuSeal template IDs to MinIO storage keys.
 * Allows retrieving the original PDF for template editing/versioning.
 */
const templateStorageSchema = new mongoose.Schema({
  // DocuSeal template ID
  docusealTemplateId: {
    type: Number,
    required: true,
    index: true,
  },

  // MinIO object key (path in bucket)
  minioKey: {
    type: String,
    required: true,
  },

  // MinIO bucket name
  minioBucket: {
    type: String,
    default: 'epitech-templates',
  },

  // Original filename uploaded by user
  originalFilename: {
    type: String,
    required: true,
  },

  // File size in bytes
  fileSize: {
    type: Number,
  },

  // Template name (for reference)
  templateName: {
    type: String,
    required: true,
  },

  // Version info - if this was created from another template
  parentTemplateId: {
    type: Number,
    default: null,
  },

  // Version number
  version: {
    type: Number,
    default: 1,
  },

  // Who created this template
  createdBy: {
    type: String,
  },

  createdById: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Index for quick lookup by DocuSeal ID
templateStorageSchema.index({ docusealTemplateId: 1 }, { unique: true });

// Index for finding all versions of a template (by minioKey)
templateStorageSchema.index({ minioKey: 1 });

// Static method to find storage info by DocuSeal template ID
templateStorageSchema.statics.findByDocusealId = function(docusealTemplateId) {
  return this.findOne({ docusealTemplateId });
};

// Static method to find all templates using the same PDF
templateStorageSchema.statics.findVersions = function(minioKey) {
  return this.find({ minioKey }).sort({ version: -1 });
};

// Static method to get next version number for a PDF
templateStorageSchema.statics.getNextVersion = async function(minioKey) {
  const latest = await this.findOne({ minioKey }).sort({ version: -1 });
  return latest ? latest.version + 1 : 1;
};

const TemplateStorage = mongoose.model('TemplateStorage', templateStorageSchema);

export default TemplateStorage;
