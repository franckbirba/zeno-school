import mongoose from 'mongoose';

/**
 * @deprecated This model is deprecated. Use Permify for permission management.
 * See: server/src/services/permifyRoleService.js
 *
 * RolePermission Model (Legacy)
 * This model was used to store custom permissions in MongoDB.
 * All permission management is now handled by Permify.
 */

const rolePermissionSchema = new mongoose.Schema({
  role: {
    type: String,
    required: true,
    unique: true,
    enum: ['admin', 'director', 'pedagogy', 'daf', 'admissions', 'staff', 'student'],
  },
  permissions: [{
    type: String,
    // Format: 'module.action' e.g., 'students.view', 'grades.create'
  }],
  // Whether this role has all permissions (admin/director)
  isSystemRole: {
    type: Boolean,
    default: false,
  },
  // Metadata
  description: String,
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, {
  timestamps: true,
});

// Default permissions for each role (used when no custom permissions are set)
rolePermissionSchema.statics.DEFAULT_PERMISSIONS = {
  admin: ['all'],
  director: ['all'],
  pedagogy: [
    'students.view', 'students.create', 'students.edit',
    'candidates.view', 'candidates.edit',
    'grades.view', 'grades.create', 'grades.edit', 'grades.export',
    'attendance.view', 'attendance.create', 'attendance.edit', 'attendance.perdiem',
    'modules.view', 'modules.create', 'modules.edit',
    'planning.view', 'planning.create', 'planning.edit',
    'events.view', 'events.create', 'events.edit',
    'documents.view', 'documents.upload', 'documents.templates', 'documents.contracts',
  ],
  admissions: [
    'candidates.view', 'candidates.create', 'candidates.edit', 'candidates.delete', 'candidates.pipeline',
    'students.view',
    'events.view', 'events.create', 'events.edit',
    'documents.view', 'documents.upload', 'documents.contracts',
  ],
  daf: [
    'students.view',
    'finance.view', 'finance.payments', 'finance.validate', 'finance.reports',
    'documents.view', 'documents.upload',
  ],
  staff: [
    'students.view',
    'candidates.view',
    'grades.view',
    'attendance.view', 'attendance.create',
    'modules.view',
    'planning.view',
    'events.view', 'events.create',
    'documents.view', 'documents.upload',
    'inventory.view', 'inventory.create', 'inventory.edit',
  ],
  student: [
    'grades.view',
    'attendance.view',
    'planning.view',
    'events.view',
    'documents.view',
  ],
};

// Get permissions for a role (from DB or defaults)
rolePermissionSchema.statics.getPermissionsForRole = async function(role) {
  // Admin and director always have all permissions
  if (role === 'admin' || role === 'director') {
    return ['all'];
  }

  // Try to find custom permissions in DB
  const customPerms = await this.findOne({ role });
  if (customPerms && customPerms.permissions.length > 0) {
    return customPerms.permissions;
  }

  // Fall back to defaults
  return this.DEFAULT_PERMISSIONS[role] || [];
};

// Check if a role has a specific permission
rolePermissionSchema.statics.hasPermission = async function(role, permission) {
  const permissions = await this.getPermissionsForRole(role);

  // 'all' grants everything
  if (permissions.includes('all')) {
    return true;
  }

  // Check exact match
  if (permissions.includes(permission)) {
    return true;
  }

  // Check module-level permission (e.g., 'students' grants 'students.view')
  const [module] = permission.split('.');
  if (permissions.includes(module)) {
    return true;
  }

  return false;
};

// Check if a role has any permission for a module
rolePermissionSchema.statics.hasModuleAccess = async function(role, module) {
  const permissions = await this.getPermissionsForRole(role);

  if (permissions.includes('all')) {
    return true;
  }

  return permissions.some(p => p === module || p.startsWith(`${module}.`));
};

// Update permissions for a role
rolePermissionSchema.statics.updateRolePermissions = async function(role, permissions, updatedBy) {
  // Don't allow modifying admin/director permissions
  if (role === 'admin' || role === 'director') {
    throw new Error('Cannot modify system role permissions');
  }

  return this.findOneAndUpdate(
    { role },
    {
      role,
      permissions,
      updatedBy,
    },
    { upsert: true, new: true }
  );
};

// Initialize default permissions in database
rolePermissionSchema.statics.initializeDefaults = async function() {
  const roles = Object.keys(this.DEFAULT_PERMISSIONS);

  for (const role of roles) {
    const existing = await this.findOne({ role });
    if (!existing) {
      await this.create({
        role,
        permissions: this.DEFAULT_PERMISSIONS[role],
        isSystemRole: role === 'admin' || role === 'director',
      });
      console.log(`[RolePermission] Initialized default permissions for role: ${role}`);
    }
  }
};

const RolePermission = mongoose.model('RolePermission', rolePermissionSchema);

export default RolePermission;
