import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import Student from '../models/Student.js';
import Promotion from '../models/Promotion.js';
import Module from '../models/Module.js';
import Candidate from '../models/Candidate.js';

dotenv.config();

const seedData = async () => {
  try {
    console.log('🌱 Starting database seeding...\n');

    // Connect to MongoDB
    await connectDB();

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      Student.deleteMany({}),
      Promotion.deleteMany({}),
      Module.deleteMany({}),
      Candidate.deleteMany({}),
    ]);
    console.log('✅ Existing data cleared\n');

    // Seed Promotions
    console.log('📚 Seeding promotions...');
    const promotions = await Promotion.insertMany([
      {
        name: 'Promo 2024',
        year: 2024,
        program: 'Bachelor Tech',
        startDate: new Date('2024-09-01'),
        endDate: new Date('2027-06-30'),
        status: 'active',
        capacity: 30,
        enrolled: 15,
        coordinator: 'M. Kouassi',
      },
      {
        name: 'Promo 2023',
        year: 2023,
        program: 'Bachelor Tech',
        startDate: new Date('2023-09-01'),
        endDate: new Date('2026-06-30'),
        status: 'active',
        capacity: 30,
        enrolled: 25,
        coordinator: 'Mme. Touré',
      },
    ]);
    console.log(`✅ ${promotions.length} promotions seeded\n`);

    // Seed Modules
    console.log('📖 Seeding modules...');
    const modules = await Module.insertMany([
      {
        code: 'B-CPE-100',
        name: 'Programmation C',
        description: 'Introduction à la programmation en C',
        credits: 5,
        semester: 1,
        year: 1,
        type: 'core',
        moodleQuizId: '',
        testType: 'technical',
        isAdmissionTest: true,
      },
      {
        code: 'B-WEB-200',
        name: 'Développement Web',
        description: 'HTML, CSS, JavaScript',
        credits: 5,
        semester: 2,
        year: 1,
        type: 'core',
        moodleQuizId: '',
        testType: 'technical',
        isAdmissionTest: false,
      },
      {
        code: 'B-ENG-100',
        name: 'Anglais Technique',
        description: 'Anglais pour l\'IT',
        credits: 3,
        semester: 1,
        year: 1,
        type: 'core',
        moodleQuizId: '',
        testType: 'language',
        isAdmissionTest: true,
      },
    ]);
    console.log(`✅ ${modules.length} modules seeded\n`);

    // Seed Students
    console.log('👨‍🎓 Seeding students...');
    const students = await Student.insertMany([
      {
        matricule: 'EPT240001',
        firstName: 'Jean',
        lastName: 'Kouassi',
        email: 'jean.kouassi@epitech.ci',
        phone: '+225 07 12 34 56 78',
        address: 'Cocody, Abidjan',
        birthDate: new Date('2005-03-15'),
        promotionId: promotions[0]._id.toString(),
        promoName: promotions[0].name,
        status: 'active',
        gpa: 3.2,
        credits: 45,
        totalCredits: 180,
        attendanceRate: 92,
        tuitionTotal: 3000000,
        tuitionPaid: 1500000,
        tuitionStatus: 'partial',
        emergencyContact: 'Papa Kouassi - +225 07 98 76 54 32',
      },
      {
        matricule: 'EPT240002',
        firstName: 'Aïcha',
        lastName: 'Diallo',
        email: 'aicha.diallo@epitech.ci',
        phone: '+225 05 11 22 33 44',
        address: 'Plateau, Abidjan',
        birthDate: new Date('2004-08-22'),
        promotionId: promotions[0]._id.toString(),
        promoName: promotions[0].name,
        status: 'active',
        gpa: 3.7,
        credits: 50,
        totalCredits: 180,
        attendanceRate: 95,
        tuitionTotal: 3000000,
        tuitionPaid: 3000000,
        tuitionStatus: 'paid',
        emergencyContact: 'Maman Diallo - +225 07 55 66 77 88',
      },
    ]);
    console.log(`✅ ${students.length} students seeded\n`);

    // Seed Candidates
    console.log('🎯 Seeding candidates...');
    const candidates = await Candidate.insertMany([
      {
        firstName: 'Marie',
        lastName: 'Traoré',
        email: 'marie.traore@example.com',
        phone: '+225 07 99 88 77 66',
        birthDate: new Date('2006-05-10'),
        nationality: 'Ivoirienne',
        address: 'Yopougon, Abidjan',
        city: 'Abidjan',
        country: 'Côte d\'Ivoire',
        stage: 'test',
        source: 'website',
        program: 'Bachelor Tech',
        year: 2025,
        score: 75,
        priority: 'high',
      },
      {
        firstName: 'Koffi',
        lastName: 'Yao',
        email: 'koffi.yao@example.com',
        phone: '+225 05 44 33 22 11',
        birthDate: new Date('2005-11-28'),
        nationality: 'Ivoirien',
        address: 'Abobo, Abidjan',
        city: 'Abidjan',
        country: 'Côte d\'Ivoire',
        stage: 'applicant',
        source: 'referral',
        program: 'Bachelor Tech',
        year: 2025,
        score: 82,
        priority: 'medium',
      },
    ]);
    console.log(`✅ ${candidates.length} candidates seeded\n`);

    console.log('🎉 Database seeding completed successfully!\n');
    console.log('📊 Summary:');
    console.log(`   - Promotions: ${promotions.length}`);
    console.log(`   - Modules: ${modules.length}`);
    console.log(`   - Students: ${students.length}`);
    console.log(`   - Candidates: ${candidates.length}`);
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedData();
