/**
 * Script to fix candidates missing submittedAt field
 *
 * Adds submittedAt date for candidates who have stage >= 'preregistered'
 * but don't have a submittedAt timestamp
 */

import mongoose from 'mongoose';
import Candidate from '../src/models/Candidate.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://admin:admin_password@localhost:27018/epitech_school?authSource=admin';

async function fixMissingSubmittedAt() {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('✓ Connected to MongoDB');

    // Find candidates with advanced stage but no submittedAt
    const candidates = await Candidate.find({
      stage: { $in: ['preregistered', 'interview', 'interviewed', 'accepted', 'enrolled'] },
      submittedAt: { $exists: false }
    });

    console.log(`\nFound ${candidates.length} candidates missing submittedAt field\n`);

    if (candidates.length === 0) {
      console.log('✓ No candidates to fix');
      process.exit(0);
    }

    let fixed = 0;

    for (const candidate of candidates) {
      // Use interviewInvitedAt as fallback, or updatedAt, or createdAt
      const submittedAt =
        candidate.interviewInvitedAt ||
        candidate.updatedAt ||
        candidate.createdAt;

      candidate.submittedAt = submittedAt;
      await candidate.save({ validateBeforeSave: false });

      console.log(`✓ Fixed ${candidate.firstName} ${candidate.lastName} (${candidate.email})`);
      console.log(`  - Stage: ${candidate.stage}`);
      console.log(`  - submittedAt: ${submittedAt}\n`);

      fixed++;
    }

    console.log(`\n✓ Fixed ${fixed} candidates`);
    process.exit(0);

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

fixMissingSubmittedAt();
