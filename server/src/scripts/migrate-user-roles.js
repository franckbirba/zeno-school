/**
 * Migration script to update old role names to new short role names
 *
 * Old -> New mapping:
 * - pedagogical_manager -> pedagogy
 * - finance_manager -> daf
 * - admissions_manager -> admissions
 * - academic_advisor -> pedagogy (merged)
 * - hr_manager -> staff (merged)
 * - operations_manager -> staff (merged)
 *
 * Run with: node server/src/scripts/migrate-user-roles.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from server directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech-school';

const ROLE_MAPPING = {
  'pedagogical_manager': 'pedagogy',
  'finance_manager': 'daf',
  'admissions_manager': 'admissions',
  'academic_advisor': 'pedagogy',
  'hr_manager': 'staff',
  'operations_manager': 'staff',
};

async function migrateRoles() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    const db = mongoose.connection.db;
    const usersCollection = db.collection('users');

    // Find users with old role names
    const oldRoles = Object.keys(ROLE_MAPPING);
    const usersToMigrate = await usersCollection.find({
      role: { $in: oldRoles }
    }).toArray();

    console.log(`Found ${usersToMigrate.length} users to migrate`);

    for (const user of usersToMigrate) {
      const oldRole = user.role;
      const newRole = ROLE_MAPPING[oldRole];

      console.log(`Migrating user ${user.email}: ${oldRole} -> ${newRole}`);

      await usersCollection.updateOne(
        { _id: user._id },
        { $set: { role: newRole } }
      );
    }

    console.log('Migration completed successfully');
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
}

migrateRoles();
