/**
 * Migration Script: Convert Cursus duration (string) to durationMonths (number)
 *
 * Run with: node scripts/migrate-cursus-duration.js
 * Options:
 *   --dry-run    Show what would be done without making changes
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const cursusSchema = new mongoose.Schema({
  name: String,
  duration: String,
  durationMonths: Number,
}, { strict: false });

const Cursus = mongoose.model('Cursus', cursusSchema);

const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');

// Parse duration string to months
function parseDurationToMonths(durationStr) {
  if (!durationStr) return null;

  const str = durationStr.toLowerCase().trim();

  // Try to extract number and unit
  const match = str.match(/(\d+)\s*(ans?|années?|years?|mois|months?|semestres?|semesters?)/i);

  if (match) {
    const value = parseInt(match[1]);
    const unit = match[2].toLowerCase();

    if (unit.startsWith('an') || unit.startsWith('year')) {
      return value * 12;
    }
    if (unit.startsWith('mois') || unit.startsWith('month')) {
      return value;
    }
    if (unit.startsWith('semestre') || unit.startsWith('semester')) {
      return value * 6;
    }
  }

  // Try just a number (assume years if >= 1 and <= 10)
  const num = parseInt(str);
  if (!isNaN(num) && num >= 1 && num <= 10) {
    return num * 12;
  }

  return null;
}

async function migrate() {
  console.log('🚀 Migration: Convert Cursus duration to durationMonths');
  console.log('=' .repeat(50));

  if (DRY_RUN) {
    console.log('⚠️  DRY RUN MODE - No changes will be made\n');
  }

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech-school';
    console.log('📡 Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('✅ Connected\n');

    const allCursus = await Cursus.find({});
    console.log(`📊 Found ${allCursus.length} cursus\n`);

    let updated = 0;
    let skipped = 0;
    let failed = 0;

    for (const c of allCursus) {
      console.log(`Processing: "${c.name}"`);
      console.log(`  - Current duration: "${c.duration}"`);
      console.log(`  - Current durationMonths: ${c.durationMonths}`);

      // Skip if already has durationMonths
      if (c.durationMonths && c.durationMonths > 0) {
        console.log(`  ✓ Already migrated, skipping\n`);
        skipped++;
        continue;
      }

      const months = parseDurationToMonths(c.duration);

      if (months) {
        console.log(`  → Converting to: ${months} mois (${months / 12} ans)`);

        if (!DRY_RUN) {
          await Cursus.updateOne(
            { _id: c._id },
            { $set: { durationMonths: months } }
          );
        }
        updated++;
        console.log(`  ✅ Updated\n`);
      } else {
        console.log(`  ❌ Could not parse duration, setting default (24 months)`);

        if (!DRY_RUN) {
          await Cursus.updateOne(
            { _id: c._id },
            { $set: { durationMonths: 24 } }
          );
        }
        failed++;
        console.log('');
      }
    }

    console.log('=' .repeat(50));
    console.log('📊 Migration Summary:');
    console.log(`   - Updated: ${updated}`);
    console.log(`   - Skipped (already migrated): ${skipped}`);
    console.log(`   - Failed (set default): ${failed}`);

    if (DRY_RUN) {
      console.log('\n⚠️  This was a DRY RUN. Run without --dry-run to apply changes.');
    } else {
      console.log('\n✅ Migration completed!');
    }

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('\n📡 Disconnected from MongoDB');
  }
}

migrate();
