import mongoose from 'mongoose';

/**
 * DocumentMetadata Model
 *
 * Centralized document registry for the file explorer.
 * Stores metadata about all documents in MinIO for easy searching and browsing.
 */
const documentMetadataSchema = new mongoose.Schema({
  // File identification
  filename: {
    type: String,
    required: true,
  },
  originalFilename: {
    type: String,
    required: true,
  },

  // MinIO storage info
  minioKey: {
    type: String,
    required: true,
    index: true,
  },
  minioBucket: {
    type: String,
    required: true,
    default: 'epitech-documents',
  },

  // Folder organization
  folderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    index: true,
    default: null,
  },
  folderPath: {
    type: String,
    default: '/',
  },

  // File properties
  mimeType: {
    type: String,
  },
  fileSize: {
    type: Number, // in bytes
  },

  // Document classification
  documentType: {
    type: String,
    enum: [
      'contract',           // Signed contracts (DocuSeal)
      'template',           // PDF templates
      'identity',           // ID documents
      'diploma',            // Diplomas, certificates
      'transcript',         // Grade transcripts
      'invoice',            // Financial documents
      'receipt',            // Payment receipts
      'attendance',         // Attendance reports
      'report',             // Various reports
      'other',              // Other documents
    ],
    default: 'other',
    index: true,
  },

  // Document status
  status: {
    type: String,
    enum: ['pending', 'signed', 'completed', 'archived', 'deleted'],
    default: 'completed',
    index: true,
  },

  // Association with entities
  associations: {
    // Student association
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      index: true,
    },
    studentMatricule: String,
    studentName: String,

    // Candidate association
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Candidate',
      index: true,
    },
    candidateName: String,

    // Contact association (for CRM)
    contactId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Contact',
      index: true,
    },
    contactName: String,

    // Promotion association
    promotionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Promotion',
      index: true,
    },
    promotionName: String,

    // Academic year
    academicYear: String,
  },

  // DocuSeal integration (for signed documents)
  docuseal: {
    submissionId: {
      type: Number,
      index: true,
    },
    templateId: Number,
    templateName: String,
    signers: [{
      email: String,
      name: String,
      role: String,
      signedAt: Date,
      status: String,
    }],
    completedAt: Date,
  },

  // Tags for flexible categorization
  tags: [{
    type: String,
    index: true,
  }],

  // Description/notes
  description: String,

  // Audit trail
  uploadedBy: {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    email: String,
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
    index: true,
  },

  // For contracts: signature dates
  signedAt: {
    type: Date,
    index: true,
  },

  // Soft delete
  deletedAt: Date,
  deletedBy: {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
  },

}, {
  timestamps: true,
});

// Compound indexes for common queries
documentMetadataSchema.index({ documentType: 1, 'associations.promotionId': 1 });
documentMetadataSchema.index({ documentType: 1, signedAt: -1 });
documentMetadataSchema.index({ 'associations.studentId': 1, documentType: 1 });
documentMetadataSchema.index({ tags: 1, documentType: 1 });
documentMetadataSchema.index({ createdAt: -1 });
documentMetadataSchema.index({ folderId: 1, documentType: 1 });
documentMetadataSchema.index({ folderId: 1, createdAt: -1 });

// Text index for search
documentMetadataSchema.index({
  filename: 'text',
  originalFilename: 'text',
  description: 'text',
  'associations.studentName': 'text',
  'associations.candidateName': 'text',
  'associations.contactName': 'text',
  'associations.promotionName': 'text',
  tags: 'text',
});

// Static methods

/**
 * Find documents by student
 */
documentMetadataSchema.statics.findByStudent = function(studentId, options = {}) {
  const query = { 'associations.studentId': studentId, deletedAt: null };
  if (options.documentType) query.documentType = options.documentType;
  return this.find(query).sort({ createdAt: -1 });
};

/**
 * Find documents by promotion
 */
documentMetadataSchema.statics.findByPromotion = function(promotionId, options = {}) {
  const query = { 'associations.promotionId': promotionId, deletedAt: null };
  if (options.documentType) query.documentType = options.documentType;
  return this.find(query).sort({ createdAt: -1 });
};

/**
 * Find documents by folder
 */
documentMetadataSchema.statics.findByFolder = function(folderId, options = {}) {
  const query = { folderId, deletedAt: null };
  if (options.documentType) query.documentType = options.documentType;
  return this.find(query).sort({ createdAt: -1 });
};

/**
 * Find documents by date range
 */
documentMetadataSchema.statics.findByDateRange = function(startDate, endDate, options = {}) {
  const dateField = options.useSigned ? 'signedAt' : 'uploadedAt';
  const query = {
    [dateField]: { $gte: startDate, $lte: endDate },
    deletedAt: null,
  };
  if (options.documentType) query.documentType = options.documentType;
  return this.find(query).sort({ [dateField]: -1 });
};

/**
 * Search documents
 */
documentMetadataSchema.statics.search = async function(searchParams) {
  const {
    query: textQuery,
    documentType,
    promotionId,
    studentId,
    candidateId,
    status,
    tags,
    folderId,
    dateFrom,
    dateTo,
    page = 1,
    limit = 50,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = searchParams;

  const filter = { deletedAt: null };

  // Text search
  if (textQuery) {
    filter.$text = { $search: textQuery };
  }

  // Filters
  if (documentType) filter.documentType = documentType;
  if (promotionId) filter['associations.promotionId'] = promotionId;
  if (studentId) filter['associations.studentId'] = studentId;
  if (candidateId) filter['associations.candidateId'] = candidateId;
  if (status) filter.status = status;
  if (tags && tags.length > 0) filter.tags = { $in: tags };
  if (folderId !== undefined) {
    // Support 'root' for documents without folder
    filter.folderId = folderId === 'root' || folderId === null ? null : folderId;
  }

  // Date range
  if (dateFrom || dateTo) {
    filter.uploadedAt = {};
    if (dateFrom) filter.uploadedAt.$gte = new Date(dateFrom);
    if (dateTo) filter.uploadedAt.$lte = new Date(dateTo);
  }

  const skip = (page - 1) * limit;
  const sortDirection = sortOrder === 'asc' ? 1 : -1;

  const [documents, total] = await Promise.all([
    this.find(filter)
      .sort({ [sortBy]: sortDirection })
      .skip(skip)
      .limit(limit)
      .lean(),
    this.countDocuments(filter),
  ]);

  return {
    documents,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  };
};

/**
 * Get document statistics
 */
documentMetadataSchema.statics.getStats = async function(filters = {}) {
  const matchStage = { deletedAt: null };
  if (filters.promotionId) matchStage['associations.promotionId'] = new mongoose.Types.ObjectId(filters.promotionId);

  const stats = await this.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalDocuments: { $sum: 1 },
        totalSize: { $sum: '$fileSize' },
        byType: {
          $push: '$documentType',
        },
        byStatus: {
          $push: '$status',
        },
      },
    },
    {
      $project: {
        _id: 0,
        totalDocuments: 1,
        totalSize: 1,
        typeBreakdown: {
          $arrayToObject: {
            $map: {
              input: { $setUnion: ['$byType'] },
              as: 'type',
              in: {
                k: '$$type',
                v: {
                  $size: {
                    $filter: {
                      input: '$byType',
                      cond: { $eq: ['$$this', '$$type'] },
                    },
                  },
                },
              },
            },
          },
        },
        statusBreakdown: {
          $arrayToObject: {
            $map: {
              input: { $setUnion: ['$byStatus'] },
              as: 'status',
              in: {
                k: '$$status',
                v: {
                  $size: {
                    $filter: {
                      input: '$byStatus',
                      cond: { $eq: ['$$this', '$$status'] },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  ]);

  return stats[0] || {
    totalDocuments: 0,
    totalSize: 0,
    typeBreakdown: {},
    statusBreakdown: {},
  };
};

const DocumentMetadata = mongoose.model('DocumentMetadata', documentMetadataSchema);

export default DocumentMetadata;
