#!/usr/bin/env node
/**
 * Fix promotion dates based on their names and program types
 *
 * Issues to fix:
 * 1. Coding Academy promotions have wrong start months (all September instead of actual month)
 * 2. End dates don't match program duration
 *
 * Run with: node scripts/fix-promotion-dates.js
 * Dry run:  node scripts/fix-promotion-dates.js --dry-run
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

// Month mapping from French abbreviations
const MONTH_MAP = {
  'JAN': 0,  // January
  'FEV': 1,  // February
  'MAR': 2,  // March
  'AVR': 3,  // April
  'MAI': 4,  // May
  'JUN': 5,  // June
  'JUL': 6,  // July
  'AOU': 7,  // August
  'SEP': 8,  // September
  'OCT': 9,  // October
  'NOV': 10, // November
  'DEC': 11, // December
};

// Program durations in months
const PROGRAM_DURATIONS = {
  'Coding Academy': 12,  // 12 months
  'MSc Pro': 24,         // 2 years
  'Bachelor': 36,        // 3 years (Tek1-Tek3)
};

const isDryRun = process.argv.includes('--dry-run');
const isVerbose = process.argv.includes('--verbose') || isDryRun;

async function main() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    if (isDryRun) {
      console.log('\n🔍 DRY RUN MODE - No changes will be made\n');
    }

    const Promotion = mongoose.connection.collection('promotions');
    const Cursus = mongoose.connection.collection('cursus');

    // Get all cursus for duration lookup
    const cursusList = await Cursus.find({}).toArray();
    const cursusDurations = {};
    for (const c of cursusList) {
      cursusDurations[c._id.toString()] = c.durationMonths || PROGRAM_DURATIONS[c.name] || 36;
    }

    const promotions = await Promotion.find({}).toArray();

    let updatedCount = 0;
    const updates = [];

    for (const promo of promotions) {
      const name = promo.name || '';
      const program = promo.program || '';

      // Extract year from name (e.g., "Bachelor Cotonou 2024" -> 2024)
      const yearMatch = name.match(/\b(20\d{2})\b/);
      const year = yearMatch ? parseInt(yearMatch[1]) : null;

      if (!year) {
        console.log(`⚠️  Skipping "${name}" - no year found`);
        continue;
      }

      // Extract month from name for Coding Academy (e.g., "Coding Academy Cotonou OCT 2020")
      let startMonth = 8; // Default September

      // Check for month abbreviation in name
      for (const [abbr, monthNum] of Object.entries(MONTH_MAP)) {
        if (name.includes(` ${abbr} `)) {
          startMonth = monthNum;
          break;
        }
      }

      // Calculate correct start date
      const correctStartDate = new Date(year, startMonth, 1);

      // Use program default duration (more reliable than cursus which might have test values)
      const durationMonths = PROGRAM_DURATIONS[program] || 36;

      // Calculate end date based on duration
      const correctEndDate = new Date(correctStartDate);
      correctEndDate.setMonth(correctEndDate.getMonth() + durationMonths);
      // Set to last day of the month before
      correctEndDate.setDate(0);

      // Check if update is needed
      const currentStart = promo.startDate ? new Date(promo.startDate) : null;
      const currentEnd = promo.endDate ? new Date(promo.endDate) : null;

      const startNeedsUpdate = !currentStart ||
        currentStart.getMonth() !== correctStartDate.getMonth() ||
        currentStart.getFullYear() !== correctStartDate.getFullYear();

      const endNeedsUpdate = !currentEnd ||
        currentEnd.getMonth() !== correctEndDate.getMonth() ||
        currentEnd.getFullYear() !== correctEndDate.getFullYear();

      if (startNeedsUpdate || endNeedsUpdate) {
        const update = {
          name: name,
          program: program,
          oldStart: currentStart ? currentStart.toISOString().split('T')[0] : 'N/A',
          oldEnd: currentEnd ? currentEnd.toISOString().split('T')[0] : 'N/A',
          newStart: correctStartDate.toISOString().split('T')[0],
          newEnd: correctEndDate.toISOString().split('T')[0],
          durationMonths: durationMonths,
        };
        updates.push({ _id: promo._id, ...update });

        if (isVerbose) {
          console.log(`\n📅 ${name}`);
          console.log(`   Programme: ${program} (${durationMonths} mois)`);
          if (startNeedsUpdate) {
            console.log(`   Début: ${update.oldStart} → ${update.newStart}`);
          }
          if (endNeedsUpdate) {
            console.log(`   Fin: ${update.oldEnd} → ${update.newEnd}`);
          }
        }

        if (!isDryRun) {
          await Promotion.updateOne(
            { _id: promo._id },
            {
              $set: {
                startDate: correctStartDate,
                endDate: correctEndDate,
              }
            }
          );
          updatedCount++;
        }
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log(`📊 RÉSUMÉ`);
    console.log('='.repeat(60));
    console.log(`Total promotions: ${promotions.length}`);
    console.log(`Promotions à corriger: ${updates.length}`);

    if (isDryRun) {
      console.log('\n🔍 Mode dry-run - Aucune modification effectuée');
      console.log('   Relancez sans --dry-run pour appliquer les corrections');
    } else {
      console.log(`✅ Promotions mises à jour: ${updatedCount}`);
    }

  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
  }
}

main();
