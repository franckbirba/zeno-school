import mongoose from 'mongoose';

/**
 * Folder Model
 * Hierarchical folder structure for organizing documents in MinIO
 */
const folderSchema = new mongoose.Schema({
  // Basic info
  name: {
    type: String,
    required: true,
    trim: true,
  },

  // Hierarchy
  parentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Folder',
    default: null,
    index: true,
  },

  // Computed path for easy navigation (e.g., "/Contracts/2025/Students")
  path: {
    type: String,
    required: true,
  },

  // Visual customization
  color: {
    type: String,
    default: '#3B82F6', // blue-500
  },
  icon: {
    type: String,
    default: 'Folder',
  },

  // Ownership & permissions
  ownerId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'ownerModel',
  },
  ownerModel: {
    type: String,
    enum: ['User', 'Team'],
  },

  // Metadata
  description: String,
  tags: [String],

  // Access control (simple version)
  isPublic: {
    type: Boolean,
    default: false,
  },
  allowedRoles: [{
    type: String,
    enum: ['admin', 'director', 'pedagogy', 'staff', 'finance', 'admissions'],
  }],

  // Stats (computed periodically)
  fileCount: {
    type: Number,
    default: 0,
  },
  totalSize: {
    type: Number,
    default: 0, // bytes
  },

  // Soft delete
  deletedAt: Date,
  deletedBy: {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
  },

  // Audit
  createdBy: {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
    email: String,
  },
  updatedBy: {
    userId: mongoose.Schema.Types.ObjectId,
    name: String,
  },

}, {
  timestamps: true,
});

// Indexes
folderSchema.index({ parentId: 1, name: 1 });
folderSchema.index({ path: 1, deletedAt: 1 });
folderSchema.index({ path: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
folderSchema.index({ deletedAt: 1 });
folderSchema.index({ 'createdBy.userId': 1 });

// Virtual for subfolder count
folderSchema.virtual('subfolderCount', {
  ref: 'Folder',
  localField: '_id',
  foreignField: 'parentId',
  count: true,
});

/**
 * Pre-validate hook to compute path before required validation
 */
folderSchema.pre('validate', async function(next) {
  if (this.isNew || this.isModified('name') || this.isModified('parentId')) {
    await this.computePath();
  }
  next();
});

/**
 * Compute full path from root
 */
folderSchema.methods.computePath = async function() {
  if (!this.parentId) {
    // Root folder
    this.path = `/${this.name}`;
  } else {
    // Get parent and append
    const parent = await this.constructor.findById(this.parentId);
    if (!parent) {
      throw new Error('Parent folder not found');
    }
    this.path = `${parent.path}/${this.name}`;
  }
};

/**
 * Get all ancestors (parent chain)
 */
folderSchema.methods.getAncestors = async function() {
  const ancestors = [];
  let current = this;

  while (current.parentId) {
    const parent = await this.constructor.findById(current.parentId);
    if (!parent) break;
    ancestors.unshift(parent);
    current = parent;
  }

  return ancestors;
};

/**
 * Get all descendants (recursive)
 */
folderSchema.methods.getDescendants = async function() {
  const descendants = [];

  const collectDescendants = async (folderId) => {
    const children = await this.constructor.find({ parentId: folderId, deletedAt: null });
    for (const child of children) {
      descendants.push(child);
      await collectDescendants(child._id);
    }
  };

  await collectDescendants(this._id);
  return descendants;
};

/**
 * Check if folder can be deleted (no files, no subfolders)
 */
folderSchema.methods.canDelete = async function() {
  // Check for subfolders
  const subfolderCount = await this.constructor.countDocuments({
    parentId: this._id,
    deletedAt: null
  });

  if (subfolderCount > 0) {
    return { canDelete: false, reason: 'Folder contains subfolders' };
  }

  // Check for documents
  const DocumentMetadata = mongoose.model('DocumentMetadata');
  const documentCount = await DocumentMetadata.countDocuments({
    folderId: this._id,
    deletedAt: null
  });

  if (documentCount > 0) {
    return { canDelete: false, reason: `Folder contains ${documentCount} documents` };
  }

  return { canDelete: true };
};

/**
 * Static method: Get folder tree structure
 */
folderSchema.statics.getTree = async function(options = {}) {
  const { userId, role } = options;

  const query = { deletedAt: null };

  // Apply permissions filter
  if (role !== 'admin' && role !== 'director') {
    query.$or = [
      { isPublic: true },
      { 'createdBy.userId': userId },
      { allowedRoles: role },
    ];
  }

  const folders = await this.find(query).sort({ path: 1 }).lean();

  // Build tree structure
  const folderMap = {};
  const tree = [];

  folders.forEach(folder => {
    folderMap[folder._id] = { ...folder, children: [] };
  });

  folders.forEach(folder => {
    if (!folder.parentId) {
      tree.push(folderMap[folder._id]);
    } else if (folderMap[folder.parentId]) {
      folderMap[folder.parentId].children.push(folderMap[folder._id]);
    }
  });

  return tree;
};

/**
 * Static method: Find by path
 */
folderSchema.statics.findByPath = function(path) {
  return this.findOne({ path, deletedAt: null });
};

/**
 * Static method: Create folder with auto-path
 */
folderSchema.statics.createFolder = async function(data, user) {
  const folder = new this({
    ...data,
    createdBy: {
      userId: user.id,
      name: user.name || `${user.firstName} ${user.lastName}`,
      email: user.email,
    },
  });

  await folder.save(); // Path will be computed in pre-save hook
  return folder;
};

/**
 * Update folder stats (file count, total size)
 */
folderSchema.methods.updateStats = async function() {
  const DocumentMetadata = mongoose.model('DocumentMetadata');

  const stats = await DocumentMetadata.aggregate([
    { $match: { folderId: this._id, deletedAt: null } },
    {
      $group: {
        _id: null,
        fileCount: { $sum: 1 },
        totalSize: { $sum: '$fileSize' },
      },
    },
  ]);

  if (stats.length > 0) {
    this.fileCount = stats[0].fileCount;
    this.totalSize = stats[0].totalSize;
  } else {
    this.fileCount = 0;
    this.totalSize = 0;
  }

  await this.save();
};

const Folder = mongoose.model('Folder', folderSchema);

// Sync indexes to drop stale unique index on path and apply partial unique
Folder.syncIndexes().catch(err => console.warn('[Folder] syncIndexes warning:', err.message));

export default Folder;
