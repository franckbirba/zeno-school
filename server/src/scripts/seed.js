import dotenv from 'dotenv';
import connectDB from '../config/database.js';
import Student from '../models/Student.js';
import Promotion from '../models/Promotion.js';
import Module from '../models/Module.js';
import Candidate from '../models/Candidate.js';
import Attendance from '../models/Attendance.js';
import Grade from '../models/Grade.js';
import Payment from '../models/Payment.js';
import Event from '../models/Event.js';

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
      Attendance.deleteMany({}),
      Grade.deleteMany({}),
      Payment.deleteMany({}),
      Event.deleteMany({}),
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

    // Seed Attendance
    console.log('📅 Seeding attendance...');
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const lastWeek = new Date(today);
    lastWeek.setDate(lastWeek.getDate() - 7);

    const attendanceRecords = await Attendance.insertMany([
      {
        studentId: students[0]._id.toString(),
        studentName: `${students[0].firstName} ${students[0].lastName}`,
        promotionId: promotions[0]._id.toString(),
        date: today,
        status: 'present',
        checkInTime: '08:05',
        perdiemAmount: 1500,
        perdiemStatus: 'paid',
      },
      {
        studentId: students[0]._id.toString(),
        studentName: `${students[0].firstName} ${students[0].lastName}`,
        promotionId: promotions[0]._id.toString(),
        date: yesterday,
        status: 'late',
        checkInTime: '09:15',
        perdiemAmount: 750,
        perdiemStatus: 'pending',
      },
      {
        studentId: students[1]._id.toString(),
        studentName: `${students[1].firstName} ${students[1].lastName}`,
        promotionId: promotions[0]._id.toString(),
        date: today,
        status: 'present',
        checkInTime: '08:00',
        perdiemAmount: 1500,
        perdiemStatus: 'paid',
      },
      {
        studentId: students[1]._id.toString(),
        studentName: `${students[1].firstName} ${students[1].lastName}`,
        promotionId: promotions[0]._id.toString(),
        date: yesterday,
        status: 'present',
        checkInTime: '08:02',
        perdiemAmount: 1500,
        perdiemStatus: 'paid',
      },
    ]);
    console.log(`✅ ${attendanceRecords.length} attendance records seeded\n`);

    // Seed Grades
    console.log('📝 Seeding grades...');
    const grades = await Grade.insertMany([
      {
        studentId: students[0]._id.toString(),
        studentName: `${students[0].firstName} ${students[0].lastName}`,
        promotionId: promotions[0]._id.toString(),
        moduleId: modules[0]._id.toString(),
        moduleName: modules[0].name,
        moduleCode: modules[0].code,
        evaluationType: 'exam',
        evaluationName: 'Midterm Exam',
        score: 75,
        maxScore: 100,
        percentage: 75,
        credits: 5,
        semester: 1,
        year: 2024,
        isPassed: true,
        evaluatedBy: 'Prof. Martin',
        date: new Date('2024-11-15'),
      },
      {
        studentId: students[1]._id.toString(),
        studentName: `${students[1].firstName} ${students[1].lastName}`,
        promotionId: promotions[0]._id.toString(),
        moduleId: modules[0]._id.toString(),
        moduleName: modules[0].name,
        moduleCode: modules[0].code,
        evaluationType: 'exam',
        evaluationName: 'Midterm Exam',
        score: 88,
        maxScore: 100,
        percentage: 88,
        credits: 5,
        semester: 1,
        year: 2024,
        isPassed: true,
        evaluatedBy: 'Prof. Martin',
        date: new Date('2024-11-15'),
      },
      {
        studentId: students[0]._id.toString(),
        studentName: `${students[0].firstName} ${students[0].lastName}`,
        promotionId: promotions[0]._id.toString(),
        moduleId: modules[1]._id.toString(),
        moduleName: modules[1].name,
        moduleCode: modules[1].code,
        evaluationType: 'project',
        evaluationName: 'Web Portfolio',
        score: 82,
        maxScore: 100,
        percentage: 82,
        credits: 5,
        semester: 2,
        year: 2024,
        isPassed: true,
        evaluatedBy: 'Prof. Dupont',
        date: new Date('2024-12-10'),
      },
    ]);
    console.log(`✅ ${grades.length} grades seeded\n`);

    // Seed Payments
    console.log('💰 Seeding payments...');
    const payments = await Payment.insertMany([
      {
        studentId: students[0]._id.toString(),
        studentName: `${students[0].firstName} ${students[0].lastName}`,
        reference: 'PAY-2024-001',
        amount: 1500000,
        type: 'tuition',
        method: 'bank_transfer',
        status: 'validated',
        date: new Date('2024-09-01'),
        validatedBy: 'Finance Admin',
        validatedAt: new Date('2024-09-02'),
        notes: 'First installment',
      },
      {
        studentId: students[0]._id.toString(),
        studentName: `${students[0].firstName} ${students[0].lastName}`,
        reference: 'PAY-2024-002',
        amount: 500000,
        type: 'tuition',
        method: 'cash',
        status: 'pending',
        date: new Date('2024-12-15'),
        notes: 'Partial payment',
      },
      {
        studentId: students[1]._id.toString(),
        studentName: `${students[1].firstName} ${students[1].lastName}`,
        reference: 'PAY-2024-003',
        amount: 3000000,
        type: 'tuition',
        method: 'bank_transfer',
        status: 'validated',
        date: new Date('2024-08-25'),
        validatedBy: 'Finance Admin',
        validatedAt: new Date('2024-08-26'),
        notes: 'Full payment',
      },
    ]);
    console.log(`✅ ${payments.length} payments seeded\n`);

    // Seed Events
    console.log('🎉 Seeding events...');
    const futureDate = new Date(today);
    futureDate.setDate(futureDate.getDate() + 30);
    const futureEndDate = new Date(futureDate);
    futureEndDate.setHours(futureEndDate.getHours() + 3);

    const events = await Event.insertMany([
      {
        name: 'Hackathon 2025',
        description: 'Annual coding competition with prizes',
        type: 'hackathon',
        startDate: futureDate,
        endDate: futureEndDate,
        location: 'Abidjan',
        venue: 'Campus Principal',
        capacity: 50,
        registered: 2,
        attended: 0,
        status: 'published',
        organizer: 'Student Council',
        speakers: [
          {
            name: 'Dr. Koffi',
            role: 'Tech Lead',
            bio: 'Senior developer with 10 years experience',
          },
        ],
        participants: [
          {
            studentId: students[0]._id.toString(),
            registeredAt: new Date(),
            attended: false,
          },
          {
            studentId: students[1]._id.toString(),
            registeredAt: new Date(),
            attended: false,
          },
        ],
        budget: {
          allocated: 500000,
          spent: 0,
        },
        tags: ['coding', 'competition', 'networking'],
        isPublic: true,
      },
      {
        name: 'Career Fair 2025',
        description: 'Meet with top tech companies',
        type: 'career_fair',
        startDate: new Date(futureDate.getTime() + 14 * 24 * 60 * 60 * 1000),
        endDate: new Date(futureDate.getTime() + 14 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000),
        location: 'Abidjan',
        venue: 'Convention Center',
        capacity: 200,
        registered: 0,
        attended: 0,
        status: 'published',
        organizer: 'Career Services',
        budget: {
          allocated: 1000000,
          spent: 200000,
        },
        tags: ['career', 'networking', 'companies'],
        isPublic: true,
      },
    ]);
    console.log(`✅ ${events.length} events seeded\n`);

    console.log('🎉 Database seeding completed successfully!\n');
    console.log('📊 Summary:');
    console.log(`   - Promotions: ${promotions.length}`);
    console.log(`   - Modules: ${modules.length}`);
    console.log(`   - Students: ${students.length}`);
    console.log(`   - Candidates: ${candidates.length}`);
    console.log(`   - Attendance: ${attendanceRecords.length}`);
    console.log(`   - Grades: ${grades.length}`);
    console.log(`   - Payments: ${payments.length}`);
    console.log(`   - Events: ${events.length}`);
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedData();
