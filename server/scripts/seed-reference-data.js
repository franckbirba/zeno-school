import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import CareerData from '../src/models/CareerData.js';
import SEED_DATA from '../src/data/reference-seed-data.js';

/**
 * Seed all reference data types
 * Contains French data with proper accents (e, e, e, o, etc.)
 * The search still works without accents thanks to NFD normalization
 */

async function seedReferenceData() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.error('MONGODB_URI is not set in environment');
    process.exit(1);
  }

  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    const results = { created: 0, skipped: 0, errors: [] };

    for (const [type, entries] of Object.entries(SEED_DATA)) {
      console.log(`\nSeeding ${type}...`);

      for (const entry of entries) {
        try {
          const value = typeof entry === 'string' ? entry : entry.value;
          const metadata = typeof entry === 'string' ? {} : entry.metadata || {};

          // Check if already exists
          const normalizedValue = value
            .trim()
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '');

          const existing = await CareerData.findOne({ type, normalizedValue });

          if (existing) {
            results.skipped++;
          } else {
            await CareerData.create({
              type,
              value: value.trim(),
              normalizedValue,
              metadata,
              usageCount: 1,
              isActive: true,
            });
            results.created++;
            process.stdout.write('.');
          }
        } catch (err) {
          results.errors.push({ type, entry, error: err.message });
          process.stdout.write('x');
        }
      }
    }

    console.log('\n');
    console.log('===================================================');
    console.log('Reference data seeding completed!');
    console.log('===================================================');
    console.log(`   Types: ${Object.keys(SEED_DATA).length}`);
    console.log(`   Created: ${results.created}`);
    console.log(`   Skipped (already exist): ${results.skipped}`);
    if (results.errors.length > 0) {
      console.log(`   Errors: ${results.errors.length}`);
      results.errors.forEach((e) => {
        console.log(`     - ${e.type}: ${JSON.stringify(e.entry)} - ${e.error}`);
      });
    }
    console.log('===================================================');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding reference data:', error);
    process.exit(1);
  }
}

seedReferenceData();
