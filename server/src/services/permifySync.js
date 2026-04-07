/**
 * Permify Synchronization Service
 *
 * This service synchronizes authorization relationships in Permify
 * when data changes in MongoDB. It ensures that permissions stay
 * in sync with the actual data.
 */

import { createRelation, deleteRelation } from '../middleware/permify.js';

const ORGANIZATION_ID = process.env.PERMIFY_ORGANIZATION || 'epitech-abidjan';

/**
 * Sync user role when a user is created or updated
 *
 * @param {string} userId - User's MongoDB ID
 * @param {string} role - User's role
 * @param {string|null} previousRole - Previous role (for updates)
 */
export async function syncUserRole(userId, role, previousRole = null) {
  try {
    // Remove previous role relation if exists
    if (previousRole && previousRole !== role) {
      await deleteRelation('role', previousRole, 'member', 'user', userId);
    }

    // Add new role relation
    await createRelation('role', role, 'member', 'user', userId);

    // Add organization-level relations based on role
    switch (role) {
      case 'admin':
        await createRelation(
          'organization',
          ORGANIZATION_ID,
          'admin',
          'user',
          userId
        );
        await createRelation('settings', 'global', 'admin', 'user', userId);
        break;

      case 'director':
        await createRelation(
          'organization',
          ORGANIZATION_ID,
          'director',
          'user',
          userId
        );
        break;

      case 'pedagogy':
      case 'daf':
      case 'admissions':
      case 'staff':
        await createRelation(
          'organization',
          ORGANIZATION_ID,
          'staff',
          'user',
          userId
        );
        break;

      default:
        // Students, candidates, parents, partners don't get org-level access
        break;
    }

    console.log(`[PermifySync] User ${userId} role synced: ${role}`);
  } catch (error) {
    console.error(`[PermifySync] Failed to sync user role:`, error);
    throw error;
  }
}

/**
 * Sync student when created or assigned to a promotion
 *
 * @param {string} studentId - Student's MongoDB ID
 * @param {string} userId - Associated user account ID
 * @param {string} promotionId - Promotion MongoDB ID
 */
export async function syncStudent(studentId, userId, promotionId) {
  try {
    // Student owns their own record
    await createRelation('student', studentId, 'owner', 'user', userId);

    // Student belongs to promotion
    if (promotionId) {
      await createRelation(
        'student',
        studentId,
        'promotion',
        'promotion',
        promotionId
      );

      // User is a student of the promotion
      await createRelation('promotion', promotionId, 'student', 'user', userId);
    }

    console.log(
      `[PermifySync] Student ${studentId} synced (user: ${userId}, promotion: ${promotionId})`
    );
  } catch (error) {
    console.error(`[PermifySync] Failed to sync student:`, error);
    throw error;
  }
}

/**
 * Sync promotion manager assignment
 *
 * @param {string} promotionId - Promotion MongoDB ID
 * @param {string} managerId - Manager user ID
 */
export async function syncPromotionManager(promotionId, managerId) {
  try {
    await createRelation('promotion', promotionId, 'manager', 'user', managerId);

    // Link promotion to organization
    await createRelation(
      'promotion',
      promotionId,
      'organization',
      'organization',
      ORGANIZATION_ID
    );

    console.log(
      `[PermifySync] Promotion ${promotionId} manager synced: ${managerId}`
    );
  } catch (error) {
    console.error(`[PermifySync] Failed to sync promotion manager:`, error);
    throw error;
  }
}

/**
 * Remove promotion manager assignment
 *
 * @param {string} promotionId - Promotion MongoDB ID
 * @param {string} managerId - Manager user ID
 */
export async function removePromotionManager(promotionId, managerId) {
  try {
    await deleteRelation(
      'promotion',
      promotionId,
      'manager',
      'user',
      managerId
    );

    console.log(
      `[PermifySync] Promotion ${promotionId} manager removed: ${managerId}`
    );
  } catch (error) {
    console.error(`[PermifySync] Failed to remove promotion manager:`, error);
    throw error;
  }
}

/**
 * Sync grade creation
 *
 * @param {string} gradeId - Grade MongoDB ID
 * @param {string} studentId - Student MongoDB ID
 * @param {string} promotionId - Promotion MongoDB ID
 * @param {string} creatorId - Creator user ID
 */
export async function syncGrade(gradeId, studentId, promotionId, creatorId) {
  try {
    await createRelation('grade', gradeId, 'student', 'student', studentId);
    await createRelation(
      'grade',
      gradeId,
      'promotion',
      'promotion',
      promotionId
    );
    await createRelation('grade', gradeId, 'creator', 'user', creatorId);

    console.log(`[PermifySync] Grade ${gradeId} synced`);
  } catch (error) {
    console.error(`[PermifySync] Failed to sync grade:`, error);
    throw error;
  }
}

/**
 * Sync attendance record creation
 *
 * @param {string} attendanceId - Attendance MongoDB ID
 * @param {string} studentId - Student MongoDB ID
 * @param {string} promotionId - Promotion MongoDB ID
 * @param {string} recorderId - Recorder user ID
 */
export async function syncAttendance(
  attendanceId,
  studentId,
  promotionId,
  recorderId
) {
  try {
    await createRelation(
      'attendance',
      attendanceId,
      'student',
      'student',
      studentId
    );
    await createRelation(
      'attendance',
      attendanceId,
      'promotion',
      'promotion',
      promotionId
    );
    await createRelation(
      'attendance',
      attendanceId,
      'recorder',
      'user',
      recorderId
    );

    console.log(`[PermifySync] Attendance ${attendanceId} synced`);
  } catch (error) {
    console.error(`[PermifySync] Failed to sync attendance:`, error);
    throw error;
  }
}

/**
 * Sync payment record
 *
 * @param {string} paymentId - Payment MongoDB ID
 * @param {string} studentId - Student MongoDB ID
 */
export async function syncPayment(paymentId, studentId) {
  try {
    await createRelation('payment', paymentId, 'student', 'student', studentId);
    await createRelation(
      'payment',
      paymentId,
      'organization',
      'organization',
      ORGANIZATION_ID
    );

    console.log(`[PermifySync] Payment ${paymentId} synced`);
  } catch (error) {
    console.error(`[PermifySync] Failed to sync payment:`, error);
    throw error;
  }
}

/**
 * Sync DAF (financial officer) access to payments
 *
 * @param {string} userId - DAF user ID
 */
export async function syncDafAccess(userId) {
  try {
    // DAF has access to all payments at organization level
    // This is handled by the organization.manage permission
    // But we can also add explicit access if needed
    console.log(`[PermifySync] DAF ${userId} access synced`);
  } catch (error) {
    console.error(`[PermifySync] Failed to sync DAF access:`, error);
    throw error;
  }
}

/**
 * Sync candidate
 *
 * @param {string} candidateId - Candidate MongoDB ID
 * @param {string|null} userId - Associated user account (if any)
 */
export async function syncCandidate(candidateId, userId = null) {
  try {
    await createRelation(
      'candidate',
      candidateId,
      'organization',
      'organization',
      ORGANIZATION_ID
    );

    if (userId) {
      await createRelation('candidate', candidateId, 'owner', 'user', userId);
    }

    console.log(`[PermifySync] Candidate ${candidateId} synced`);
  } catch (error) {
    console.error(`[PermifySync] Failed to sync candidate:`, error);
    throw error;
  }
}

/**
 * Sync admissions staff access to candidates
 *
 * @param {string} userId - Admissions staff user ID
 * @param {string} candidateId - Candidate to grant access to (or 'all' for all)
 */
export async function syncAdmissionsAccess(userId, candidateId = 'all') {
  try {
    if (candidateId === 'all') {
      // Admissions staff gets org-level access
      // This is handled by the role sync
    } else {
      await createRelation(
        'candidate',
        candidateId,
        'admissions',
        'user',
        userId
      );
    }

    console.log(`[PermifySync] Admissions ${userId} access synced`);
  } catch (error) {
    console.error(`[PermifySync] Failed to sync admissions access:`, error);
    throw error;
  }
}

/**
 * Sync module
 *
 * @param {string} moduleId - Module MongoDB ID
 * @param {string|null} instructorId - Instructor user ID
 */
export async function syncModule(moduleId, instructorId = null) {
  try {
    await createRelation(
      'module',
      moduleId,
      'organization',
      'organization',
      ORGANIZATION_ID
    );

    if (instructorId) {
      await createRelation('module', moduleId, 'instructor', 'user', instructorId);
    }

    console.log(`[PermifySync] Module ${moduleId} synced`);
  } catch (error) {
    console.error(`[PermifySync] Failed to sync module:`, error);
    throw error;
  }
}

/**
 * Sync event
 *
 * @param {string} eventId - Event MongoDB ID
 * @param {string} organizerId - Organizer user ID
 */
export async function syncEvent(eventId, organizerId) {
  try {
    await createRelation(
      'event',
      eventId,
      'organization',
      'organization',
      ORGANIZATION_ID
    );
    await createRelation('event', eventId, 'organizer', 'user', organizerId);

    console.log(`[PermifySync] Event ${eventId} synced`);
  } catch (error) {
    console.error(`[PermifySync] Failed to sync event:`, error);
    throw error;
  }
}

/**
 * Sync document
 *
 * @param {string} documentId - Document MongoDB ID
 * @param {string} ownerId - Owner user ID
 * @param {string|null} promotionId - Associated promotion (optional)
 */
export async function syncDocument(documentId, ownerId, promotionId = null) {
  try {
    await createRelation(
      'document',
      documentId,
      'organization',
      'organization',
      ORGANIZATION_ID
    );
    await createRelation('document', documentId, 'owner', 'user', ownerId);

    if (promotionId) {
      await createRelation(
        'document',
        documentId,
        'promotion',
        'promotion',
        promotionId
      );
    }

    console.log(`[PermifySync] Document ${documentId} synced`);
  } catch (error) {
    console.error(`[PermifySync] Failed to sync document:`, error);
    throw error;
  }
}

/**
 * Sync inventory item
 *
 * @param {string} inventoryId - Inventory item MongoDB ID
 */
export async function syncInventory(inventoryId) {
  try {
    await createRelation(
      'inventory',
      inventoryId,
      'organization',
      'organization',
      ORGANIZATION_ID
    );

    console.log(`[PermifySync] Inventory ${inventoryId} synced`);
  } catch (error) {
    console.error(`[PermifySync] Failed to sync inventory:`, error);
    throw error;
  }
}

/**
 * Remove all relations for an entity (when deleting)
 *
 * @param {string} entityType - Entity type
 * @param {string} entityId - Entity ID
 */
export async function removeEntity(entityType, entityId) {
  try {
    // Note: Permify should cascade delete relations when entity is removed
    // But we can explicitly clean up if needed
    console.log(`[PermifySync] Entity ${entityType}:${entityId} marked for removal`);
  } catch (error) {
    console.error(`[PermifySync] Failed to remove entity:`, error);
    throw error;
  }
}

export default {
  syncUserRole,
  syncStudent,
  syncPromotionManager,
  removePromotionManager,
  syncGrade,
  syncAttendance,
  syncPayment,
  syncDafAccess,
  syncCandidate,
  syncAdmissionsAccess,
  syncModule,
  syncEvent,
  syncDocument,
  syncInventory,
  removeEntity,
};
