/**
 * Migration script to fix student promotionId references
 * Updates old slug-based promotionId values to MongoDB ObjectId references
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Student from '../src/models/Student.js';
import Promotion from '../src/models/Promotion.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://admin:admin_password@localhost:27017/epitech_school?authSource=admin';

// Mapping of old slug patterns to promotion name patterns
const SLUG_TO_NAME_MAPPING = {
  'CODING_ACADEMY_COTONOU_2020_10': 'Coding Academy Cotonou OCT 2020',
  'CODING_ACADEMY_COTONOU_2021_02': 'Coding Academy Cotonou FEV 2021',
  'CODING_ACADEMY_COTONOU_2021_10': 'Coding Academy Cotonou OCT 2021',
  'CODING_ACADEMY_COTONOU_2022_01': 'Coding Academy Cotonou JAN 2022',
  'CODING_ACADEMY_COTONOU_2022_02': 'Coding Academy Cotonou FEV 2022',
  'CODING_ACADEMY_COTONOU_2022_06': 'Coding Academy Cotonou JUN 2022',
  'CODING_ACADEMY_COTONOU_2023_06': 'Coding Academy Cotonou JUN 2023',
  'CODING_ACADEMY_COTONOU_2024_07': 'Coding Academy Cotonou JUL 2024',
  'CODING_ACADEMY_COTONOU_2024_08': 'Coding Academy Cotonou AOU 2024',
  'CODING_ACADEMY_ABIDJAN_2023_04': 'Coding Academy Abidjan AVR 2023',
  'CODING_ACADEMY_ABIDJAN_2024_06': 'Coding Academy Abidjan JUN 2024',
  'CODING_ACADEMY_ABIDJAN_2024_11': 'Coding Academy Abidjan NOV 2024',
  'BACHELOR_COTONOU_2018': 'Bachelor Cotonou 2018',
  'BACHELOR_COTONOU_2019': 'Bachelor Cotonou 2019',
  'BACHELOR_COTONOU_2020': 'Bachelor Cotonou 2020',
  'BACHELOR_COTONOU_2021': 'Bachelor Cotonou 2021',
  'BACHELOR_COTONOU_2022': 'Bachelor Cotonou 2022',
  'BACHELOR_COTONOU_2023': 'Bachelor Cotonou 2023',
  'BACHELOR_COTONOU_2024': 'Bachelor Cotonou 2024',
  'BACHELOR_COTONOU_2025': 'Bachelor Cotonou 2025',
  'MSC_PRO_COTONOU_2018': 'MSc Pro Cotonou 2018',
  'MSC_PRO_COTONOU_2019': 'MSc Pro Cotonou 2019',
  'MSC_PRO_COTONOU_2021': 'MSc Pro Cotonou 2021',
  'MSC_PRO_COTONOU_2022': 'MSc Pro Cotonou 2022',
  'MSC_PRO_COTONOU_2023': 'MSc Pro Cotonou 2023',
  'MSC_PRO_COTONOU_2024': 'MSc Pro Cotonou 2024',
  'MSC_PRO_COTONOU_2025': 'MSc Pro Cotonou 2025',
};

async function fixStudentPromotions() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Get all promotions
    const promotions = await Promotion.find({}).lean();
    console.log(`📚 Found ${promotions.length} promotions in database\n`);

    // Get all students
    const students = await Student.find({});
    console.log(`👨‍🎓 Found ${students.length} students in database\n`);

    // Get unique promotionId values
    const uniquePromoIds = [...new Set(students.map(s => s.promotionId))];
    console.log('🔍 Unique promotionId values in students:');
    uniquePromoIds.forEach(id => console.log(`   - ${id}`));
    console.log('');

    let updatedCount = 0;
    let notFoundCount = 0;
    const notFoundPromotions = new Set();

    // Update each student
    for (const student of students) {
      const oldPromotionId = student.promotionId;

      // Skip if already a valid ObjectId
      if (mongoose.Types.ObjectId.isValid(oldPromotionId) && oldPromotionId.length === 24) {
        continue;
      }

      // Try to find matching promotion
      let matchedPromotion = null;

      // First, try direct name match with mapping
      const mappedName = SLUG_TO_NAME_MAPPING[oldPromotionId];
      if (mappedName) {
        matchedPromotion = promotions.find(p => p.name === mappedName);
      }

      // If not found, try fuzzy matching by name
      if (!matchedPromotion) {
        matchedPromotion = promotions.find(p =>
          p.name.toUpperCase().replace(/[^A-Z0-9]/g, '_') === oldPromotionId ||
          p.name.toUpperCase().replace(/\s+/g, '_') === oldPromotionId
        );
      }

      if (matchedPromotion) {
        student.promotionId = matchedPromotion._id.toString();
        student.promoName = matchedPromotion.name;
        await student.save();
        console.log(`✅ Updated: ${student.firstName} ${student.lastName}`);
        console.log(`   ${oldPromotionId} → ${matchedPromotion.name} (${matchedPromotion._id})`);
        updatedCount++;
      } else {
        notFoundPromotions.add(oldPromotionId);
        notFoundCount++;
        console.log(`❌ No match found for: ${student.firstName} ${student.lastName} (${oldPromotionId})`);
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('📊 MIGRATION SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Successfully updated: ${updatedCount} students`);
    console.log(`❌ No promotion match: ${notFoundCount} students`);

    if (notFoundPromotions.size > 0) {
      console.log('\n⚠️  Promotions not found in database:');
      notFoundPromotions.forEach(id => console.log(`   - ${id}`));
      console.log('\nYou may need to create these promotions or manually update these students.');
    }

    console.log('\n✅ Migration complete!');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

// Run migration
fixStudentPromotions();
