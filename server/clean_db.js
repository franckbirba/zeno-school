import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/epitech_school';

async function cleanDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Delete all students
    const studentsResult = await mongoose.connection.db.collection('students').deleteMany({});
    console.log(`🗑️  Deleted ${studentsResult.deletedCount} students`);

    // Delete all promotions
    const promotionsResult = await mongoose.connection.db.collection('promotions').deleteMany({});
    console.log(`🗑️  Deleted ${promotionsResult.deletedCount} promotions`);

    // Delete all academic records
    const academicRecordsResult = await mongoose.connection.db.collection('academicrecords').deleteMany({});
    console.log(`🗑️  Deleted ${academicRecordsResult.deletedCount} academic records`);

    // Count remaining documents
    const studentCount = await mongoose.connection.db.collection('students').countDocuments();
    const promotionCount = await mongoose.connection.db.collection('promotions').countDocuments();
    const academicRecordsCount = await mongoose.connection.db.collection('academicrecords').countDocuments();

    console.log(`\n✅ Database cleaned!`);
    console.log(`   Students remaining: ${studentCount}`);
    console.log(`   Promotions remaining: ${promotionCount}`);
    console.log(`   Academic records remaining: ${academicRecordsCount}`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

cleanDatabase();
