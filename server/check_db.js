import mongoose from 'mongoose';
import AcademicRecord from './src/models/AcademicRecord.js';
import Student from './src/models/Student.js';

const MONGODB_URI = 'mongodb://localhost:27017/epitech-school';

async function check() {
  await mongoose.connect(MONGODB_URI);
  
  const studentCount = await Student.countDocuments();
  console.log(`Total students: ${studentCount}\n`);
  
  const recordCount = await AcademicRecord.countDocuments();
  console.log(`Total academic records: ${recordCount}\n`);
  
  // Sample record
  const sample = await AcademicRecord.findOne({ academicYear: '2025/2026' });
  if (sample) {
    console.log('Sample 2025/2026 record:');
    console.log(`  academicYear: "${sample.academicYear}"`);
    console.log(`  section: "${sample.section}"`);
    console.log(`  program: "${sample.program}"`);
    console.log(`  status: "${sample.status}"`);
    console.log(`  promotionId: "${sample.promotionId}"`);
  }
  
  // Count by year
  console.log('\nRecords by year:');
  const byYear = await AcademicRecord.aggregate([
    { $group: { _id: '$academicYear', count: { $sum: 1 } } },
    { $sort: { _id: -1 } }
  ]);
  byYear.forEach(y => console.log(`  ${y._id}: ${y.count}`));
  
  // Count 2025/2026 by section
  console.log('\n2025/2026 by section:');
  const bySec = await AcademicRecord.aggregate([
    { $match: { academicYear: '2025/2026' } },
    { $group: { _id: '$section', count: { $sum: 1 } } },
    { $sort: { count: -1 } }
  ]);
  bySec.forEach(s => console.log(`  "${s._id}": ${s.count}`));
  
  // Count 2025/2026 Bachelor PGE 1
  const pge1 = await AcademicRecord.countDocuments({
    academicYear: '2025/2026',
    section: 'PGE 1',
    program: 'Bachelor'
  });
  console.log(`\n2025/2026 + PGE 1 + Bachelor: ${pge1}`);
  
  await mongoose.disconnect();
}

check().catch(console.error);
