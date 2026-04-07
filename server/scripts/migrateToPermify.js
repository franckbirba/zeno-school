#!/usr/bin/env node

/**
 * Migration Script: Initialize Permify and Migrate Existing Data
 *
 * This script:
 * 1. Initializes Permify with the authorization schema
 * 2. Migrates existing users, students, and their relationships
 *
 * Usage:
 *   node scripts/migrateToPermify.js
 *
 * Environment variables:
 *   MONGODB_URI - MongoDB connection string
 *   PERMIFY_ENDPOINT - Permify gRPC endpoint (default: localhost:3478)
 *   PERMIFY_TENANT - Tenant ID (default: zeno)
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '.env') });

// Import Permify utilities
import { initializePermify } from '../src/abilities/initPermify.js';
import {
  syncUserRole,
  syncStudent,
  syncPromotionManager,
  syncCandidate,
  syncGrade,
  syncPayment,
} from '../src/services/permifySync.js';

// Import models
import User from '../src/models/User.js';
import Student from '../src/models/Student.js';
import Candidate from '../src/models/Candidate.js';
import Promotion from '../src/models/Promotion.js';

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://admin:admin_password@localhost:27018/epitech_school?authSource=admin';

async function connectMongo() {
  console.log('[Migration] Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('[Migration] MongoDB connected');
}

async function disconnectMongo() {
  await mongoose.disconnect();
  console.log('[Migration] MongoDB disconnected');
}

async function migrateUsers() {
  console.log('\n[Migration] Migrating users...');

  const users = await User.find({});
  console.log(`[Migration] Found ${users.length} users`);

  let success = 0;
  let failed = 0;

  for (const user of users) {
    try {
      await syncUserRole(user._id.toString(), user.role);
      success++;
    } catch (error) {
      console.error(`[Migration] Failed to migrate user ${user._id}: ${error.message}`);
      failed++;
    }
  }

  console.log(`[Migration] Users migrated: ${success} success, ${failed} failed`);
}

async function migratePromotions() {
  console.log('\n[Migration] Migrating promotions...');

  const promotions = await Promotion.find({});
  console.log(`[Migration] Found ${promotions.length} promotions`);

  let success = 0;
  let failed = 0;

  for (const promotion of promotions) {
    try {
      // If promotion has a manager, sync it
      if (promotion.managerId) {
        await syncPromotionManager(
          promotion._id.toString(),
          promotion.managerId.toString()
        );
      }
      success++;
    } catch (error) {
      console.error(
        `[Migration] Failed to migrate promotion ${promotion._id}: ${error.message}`
      );
      failed++;
    }
  }

  console.log(`[Migration] Promotions migrated: ${success} success, ${failed} failed`);
}

async function migrateStudents() {
  console.log('\n[Migration] Migrating students...');

  const students = await Student.find({});
  console.log(`[Migration] Found ${students.length} students`);

  let success = 0;
  let failed = 0;

  for (const student of students) {
    try {
      // Find user by email (students don't have a direct userId field)
      const user = await User.findOne({ email: student.email });

      if (user) {
        await syncStudent(
          student._id.toString(),
          user._id.toString(),
          student.promotionId?.toString()
        );
        success++;
      } else {
        // Student without user account - skip but don't count as failure
        console.log(`[Migration] Student ${student._id} (${student.email}) has no user account - skipping`);
      }
    } catch (error) {
      console.error(
        `[Migration] Failed to migrate student ${student._id}: ${error.message}`
      );
      failed++;
    }
  }

  console.log(`[Migration] Students migrated: ${success} success, ${failed} failed`);
}

async function migrateCandidates() {
  console.log('\n[Migration] Migrating candidates...');

  const candidates = await Candidate.find({});
  console.log(`[Migration] Found ${candidates.length} candidates`);

  let success = 0;
  let failed = 0;

  for (const candidate of candidates) {
    try {
      await syncCandidate(
        candidate._id.toString(),
        candidate.userId?.toString()
      );
      success++;
    } catch (error) {
      console.error(
        `[Migration] Failed to migrate candidate ${candidate._id}: ${error.message}`
      );
      failed++;
    }
  }

  console.log(`[Migration] Candidates migrated: ${success} success, ${failed} failed`);
}

async function main() {
  console.log('='.repeat(60));
  console.log('PERMIFY MIGRATION SCRIPT');
  console.log('='.repeat(60));

  try {
    // Step 1: Connect to MongoDB
    await connectMongo();

    // Step 2: Initialize Permify schema
    console.log('\n[Migration] Initializing Permify...');
    const { tenantId, schemaVersion } = await initializePermify();
    console.log(`[Migration] Permify initialized (tenant: ${tenantId}, schema: ${schemaVersion})`);

    // Step 3: Migrate data
    await migrateUsers();
    await migratePromotions();
    await migrateStudents();
    await migrateCandidates();

    // Step 4: Summary
    console.log('\n' + '='.repeat(60));
    console.log('MIGRATION COMPLETE');
    console.log('='.repeat(60));
    console.log(`
Next steps:
1. Verify the migration by checking Permify relations
2. Test permissions with different user roles
3. Enable Permify in your routes by setting PERMIFY_ENABLED=true
4. Remove deprecated requireRole() calls after testing
`);
  } catch (error) {
    console.error('\n[Migration] FATAL ERROR:', error);
    process.exit(1);
  } finally {
    await disconnectMongo();
  }
}

main();
