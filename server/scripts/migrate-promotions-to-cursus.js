/**
 * Migration Script: Link Promotions to Cursus
 *
 * This script reconciles legacy "program" text values with actual Cursus entries:
 * 1. Finds all unique "program" values in existing promotions
 * 2. Creates missing Cursus entries (marked as "legacy" or "archived")
 * 3. Updates each promotion with the correct cursusId
 *
 * Run with: node scripts/migrate-promotions-to-cursus.js
 *
 * Options:
 *   --dry-run    Show what would be done without making changes
 *   --verbose    Show detailed output
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Models
const promotionSchema = new mongoose.Schema({
  code: String,
  name: String,
  year: Number,
  program: String,
  cursusId: mongoose.Schema.Types.ObjectId,
  startDate: Date,
  endDate: Date,
  status: String,
  capacity: Number,
  enrolled: Number,
  coordinator: String,
  description: String,
  airtableTableId: String,
}, { timestamps: true });

const cursusSchema = new mongoose.Schema({
  name: String,
  description: String,
  duration: String,
  level: String,
  color: String,
  icon: String,
  status: String,
  admissionQuizId: mongoose.Schema.Types.ObjectId,
  requiredDiploma: String,
  structure: mongoose.Schema.Types.Mixed,
  importedFrom: String,
  importedAt: Date,
  enrollmentConfig: mongoose.Schema.Types.Mixed,
}, { timestamps: true });

const Promotion = mongoose.model('Promotion', promotionSchema);
const Cursus = mongoose.model('Cursus', cursusSchema);

// Parse command line args
const args = process.argv.slice(2);
const DRY_RUN = args.includes('--dry-run');
const VERBOSE = args.includes('--verbose');

// Mapping of known program names to cursus properties
// This helps create meaningful cursus entries
const PROGRAM_MAPPINGS = {
  // MSc Pro variants
  'msc pro': { level: 'Graduate', duration: '2 ans', color: 'bg-blue-500', icon: 'Code' },
  'msc': { level: 'Graduate', duration: '2 ans', color: 'bg-blue-500', icon: 'Code' },
  'master': { level: 'Graduate', duration: '2 ans', color: 'bg-blue-500', icon: 'GraduationCap' },

  // Data programs
  'data': { level: 'Graduate', duration: '2 ans', color: 'bg-purple-500', icon: 'Database' },
  'data & go': { level: 'Graduate', duration: '2 ans', color: 'bg-purple-500', icon: 'Database' },
  'data science': { level: 'Graduate', duration: '2 ans', color: 'bg-purple-500', icon: 'BarChart' },

  // Security
  'cybersecurity': { level: 'Graduate', duration: '2 ans', color: 'bg-red-500', icon: 'Shield' },
  'security': { level: 'Graduate', duration: '2 ans', color: 'bg-red-500', icon: 'Shield' },

  // Bachelor/Undergraduate
  'bachelor': { level: 'Undergraduate', duration: '3 ans', color: 'bg-green-500', icon: 'Book' },
  'tek': { level: 'Undergraduate', duration: '5 ans', color: 'bg-indigo-500', icon: 'Code' },

  // Default for unknown
  'default': { level: 'Graduate', duration: '2 ans', color: 'bg-gray-500', icon: 'Folder' },
};

function getCursusProperties(programName) {
  const normalized = programName.toLowerCase().trim();

  // Try exact match first
  if (PROGRAM_MAPPINGS[normalized]) {
    return PROGRAM_MAPPINGS[normalized];
  }

  // Try partial match
  for (const [key, props] of Object.entries(PROGRAM_MAPPINGS)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return props;
    }
  }

  return PROGRAM_MAPPINGS['default'];
}

async function migrate() {
  console.log('🚀 Migration: Link Promotions to Cursus');
  console.log('=' .repeat(50));

  if (DRY_RUN) {
    console.log('⚠️  DRY RUN MODE - No changes will be made\n');
  }

  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech-school';
    console.log(`📡 Connecting to MongoDB...`);
    await mongoose.connect(mongoUri);
    console.log('✅ Connected\n');

    // Step 1: Get all promotions
    const promotions = await Promotion.find({});
    console.log(`📊 Found ${promotions.length} promotions\n`);

    // Step 2: Find unique program values
    const programValues = new Map(); // program -> [promotionIds]
    const alreadyLinked = [];
    const needsLinking = [];

    for (const promo of promotions) {
      if (promo.cursusId) {
        alreadyLinked.push(promo);
      } else if (promo.program) {
        const key = promo.program.trim();
        if (!programValues.has(key)) {
          programValues.set(key, []);
        }
        programValues.get(key).push(promo._id);
        needsLinking.push(promo);
      } else {
        console.log(`⚠️  Promotion "${promo.name}" has no program and no cursusId`);
      }
    }

    console.log(`📋 Status:`);
    console.log(`   - Already linked to cursus: ${alreadyLinked.length}`);
    console.log(`   - Need linking: ${needsLinking.length}`);
    console.log(`   - Unique program values: ${programValues.size}\n`);

    if (VERBOSE) {
      console.log('📝 Unique program values:');
      for (const [program, promoIds] of programValues) {
        console.log(`   - "${program}" (${promoIds.length} promotions)`);
      }
      console.log('');
    }

    // Step 3: Get existing cursus
    const existingCursus = await Cursus.find({});
    const cursusMap = new Map(); // name (lowercase) -> cursus
    for (const c of existingCursus) {
      cursusMap.set(c.name.toLowerCase().trim(), c);
    }

    console.log(`📚 Found ${existingCursus.length} existing cursus\n`);

    // Step 4: Create missing cursus and link promotions
    let cursusCreated = 0;
    let promotionsUpdated = 0;

    for (const [program, promoIds] of programValues) {
      const programLower = program.toLowerCase().trim();
      let cursus = cursusMap.get(programLower);

      // Try to find by partial match
      if (!cursus) {
        for (const [name, c] of cursusMap) {
          if (name.includes(programLower) || programLower.includes(name)) {
            cursus = c;
            console.log(`🔗 Matched "${program}" to existing cursus "${c.name}"`);
            break;
          }
        }
      }

      // Create new cursus if not found
      if (!cursus) {
        const props = getCursusProperties(program);
        const newCursus = {
          name: program,
          description: `Cursus importé automatiquement depuis les données de promotion (programme: ${program})`,
          duration: props.duration,
          level: props.level,
          color: props.color,
          icon: props.icon,
          status: 'archived', // Mark as archived since it's legacy
          importedFrom: 'migration',
          importedAt: new Date(),
        };

        console.log(`➕ Creating cursus for "${program}" (${props.level}, ${props.duration})`);

        if (!DRY_RUN) {
          cursus = await Cursus.create(newCursus);
          cursusMap.set(programLower, cursus);
        }
        cursusCreated++;
      }

      // Link promotions to cursus
      if (cursus || DRY_RUN) {
        const cursusId = cursus?._id || 'DRY_RUN_ID';

        if (VERBOSE) {
          console.log(`   Linking ${promoIds.length} promotion(s) to cursusId: ${cursusId}`);
        }

        if (!DRY_RUN) {
          await Promotion.updateMany(
            { _id: { $in: promoIds } },
            { $set: { cursusId: cursusId } }
          );
        }
        promotionsUpdated += promoIds.length;
      }
    }

    console.log('\n' + '=' .repeat(50));
    console.log('📊 Migration Summary:');
    console.log(`   - Cursus created: ${cursusCreated}`);
    console.log(`   - Promotions updated: ${promotionsUpdated}`);

    if (DRY_RUN) {
      console.log('\n⚠️  This was a DRY RUN. Run without --dry-run to apply changes.');
    } else {
      console.log('\n✅ Migration completed successfully!');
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
