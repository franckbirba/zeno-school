/**
 * Seed helpers — create test data in the in-memory DB.
 */
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Import models
import User from '../../src/models/User.js';
import Student from '../../src/models/Student.js';
import Candidate from '../../src/models/Candidate.js';
import Promotion from '../../src/models/Promotion.js';
import Module from '../../src/models/Module.js';
import Cursus from '../../src/models/Cursus.js';
import Grade from '../../src/models/Grade.js';
import Attendance from '../../src/models/Attendance.js';
import Payment from '../../src/models/Payment.js';
import Installment from '../../src/models/Installment.js';
import Event from '../../src/models/Event.js';
import Contact from '../../src/models/Contact.js';
import Room from '../../src/models/Room.js';
import Building from '../../src/models/Building.js';
import Inventory from '../../src/models/Inventory.js';
import Alumni from '../../src/models/Alumni.js';
import JobOffer from '../../src/models/JobOffer.js';
import Badge from '../../src/models/Badge.js';
import Achievement from '../../src/models/Achievement.js';
import Team from '../../src/models/Team.js';
import Parent from '../../src/models/Parent.js';
import Teacher from '../../src/models/Teacher.js';
import MessageTemplate from '../../src/models/MessageTemplate.js';
import Enrollment from '../../src/models/Enrollment.js';
import Folder from '../../src/models/Folder.js';
import Form from '../../src/models/Form.js';
import FormResponse from '../../src/models/FormResponse.js';
import ClassCouncil from '../../src/models/ClassCouncil.js';
import DisciplinaryCouncil from '../../src/models/DisciplinaryCouncil.js';
import PedagogicalRecord from '../../src/models/PedagogicalRecord.js';
import AcademicRecord from '../../src/models/AcademicRecord.js';
import InterviewSlot from '../../src/models/InterviewSlot.js';
import InterviewSession from '../../src/models/InterviewSession.js';
import PlanningTemplate from '../../src/models/PlanningTemplate.js';
import Planning from '../../src/models/Planning.js';
import Campaign from '../../src/models/Campaign.js';
import SocialContent from '../../src/models/SocialContent.js';
import PedagogicalTeam from '../../src/models/PedagogicalTeam.js';
import ChatThread from '../../src/models/ChatThread.js';
import Internship from '../../src/models/Internship.js';
import Partner from '../../src/models/Partner.js';
import MeetingSlot from '../../src/models/MeetingSlot.js';
import Bareme from '../../src/models/Bareme.js';
import BaremeResult from '../../src/models/BaremeResult.js';
import TesseractModule from '../../src/models/TesseractModule.js';

// Re-export models for convenience
export {
  User, Student, Candidate, Promotion, Module, Cursus, Grade, Attendance,
  Payment, Installment, Event, Contact, Room, Building, Inventory,
  Alumni, JobOffer, Badge, Achievement, Team, Parent, Teacher,
  MessageTemplate, Enrollment, Folder, Form, FormResponse,
  ClassCouncil, DisciplinaryCouncil, PedagogicalRecord, AcademicRecord,
  InterviewSlot, InterviewSession, PlanningTemplate, Planning,
  Campaign, SocialContent, PedagogicalTeam, ChatThread, Partner, MeetingSlot,
  Bareme, BaremeResult, TesseractModule,
};

const oid = () => new mongoose.Types.ObjectId();
let counter = 0;
const uid = () => ++counter;

/** Seed a default admin user with password */
export async function seedAdminUser(overrides = {}) {
  const password = await bcrypt.hash('admin123', 4);
  return User.create({
    email: 'admin@epitech.africa',
    password,
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
    status: 'active',
    authMethod: 'password',
    ...overrides,
  });
}

/** Seed a staff user */
export async function seedStaffUser(overrides = {}) {
  return User.create({
    email: overrides.email || 'staff@epitech.africa',
    firstName: 'Staff',
    lastName: 'User',
    role: overrides.role || 'staff',
    status: 'active',
    authMethod: 'microsoft',
    teams: overrides.teams || ['pedagogy'],
    ...overrides,
  });
}

/** Seed a student */
export async function seedStudent(overrides = {}) {
  const n = uid();
  return Student.create({
    matricule: overrides.matricule || `STU-${n}`,
    firstName: 'Test',
    lastName: 'Student',
    email: overrides.email || `student-${n}@epitech.africa`,
    phone: '+225 0000000000',
    promotionId: overrides.promotionId || 'PROMO-2025',
    status: 'active',
    ...overrides,
  });
}

/** Seed a promotion */
export async function seedPromotion(overrides = {}) {
  return Promotion.create({
    name: overrides.name || 'Tek1 2025',
    year: 2025,
    startDate: new Date('2025-01-01'),
    endDate: new Date('2025-12-31'),
    status: 'active',
    ...overrides,
  });
}

/** Seed a candidate */
export async function seedCandidate(overrides = {}) {
  const n = uid();
  return Candidate.create({
    firstName: 'Test',
    lastName: 'Candidate',
    email: overrides.email || `candidate-${n}@test.com`,
    phone: '+225 0000000000',
    stage: 'lead',
    ...overrides,
  });
}

/** Seed default teams (matches Team.seedDefaults in model, rights enum: crm, projects, import_export, documents, reports) */
export async function seedTeams() {
  return Team.insertMany([
    { slug: 'pedagogy', label: 'Pédagogie', modules: ['pedagogy'], rights: ['documents', 'reports'], isDefault: true, order: 0 },
    { slug: 'career', label: 'Career Center', modules: ['career'], rights: ['crm'], isDefault: true, order: 1 },
    { slug: 'campus', label: 'Vie Campus', modules: ['campus'], rights: [], isDefault: true, order: 2 },
    { slug: 'admission', label: 'Admissions', modules: ['admissions'], rights: ['crm', 'documents'], isDefault: true, order: 3 },
    { slug: 'finance', label: 'Finance', modules: ['finance'], rights: ['import_export', 'reports'], isDefault: true, order: 4 },
  ]);
}

/** Seed a module */
export async function seedModule(overrides = {}) {
  const n = uid();
  return Module.create({
    name: overrides.name || 'Test Module',
    code: overrides.code || `MOD-${n}`,
    ...overrides,
  });
}

/** Seed a grade */
export async function seedGrade(overrides = {}) {
  return Grade.create({
    studentId: overrides.studentId || 'student-1',
    promotionId: overrides.promotionId || 'PROMO-2025',
    moduleId: overrides.moduleId || 'module-1',
    evaluationType: 'exam',
    score: 15,
    maxScore: 20,
    percentage: 75,
    isPassed: true,
    ...overrides,
  });
}

/** Seed an attendance record */
export async function seedAttendance(overrides = {}) {
  return Attendance.create({
    studentId: overrides.studentId || 'student-1',
    promotionId: overrides.promotionId || 'PROMO-2025',
    date: new Date(),
    status: 'present',
    ...overrides,
  });
}

/** Seed a payment */
export async function seedPayment(overrides = {}) {
  return Payment.create({
    studentId: overrides.studentId || 'student-1',
    amount: 500000,
    date: new Date(),
    method: 'bank_transfer',
    status: 'validated',
    ...overrides,
  });
}

/** Seed an installment (studentId is ObjectId) */
export async function seedInstallment(overrides = {}) {
  return Installment.create({
    studentId: overrides.studentId || oid(),
    academicYear: '2024-2025',
    installmentNumber: overrides.installmentNumber || 1,
    amount: 500000,
    dueDate: new Date('2025-03-01'),
    status: 'pending',
    ...overrides,
  });
}

/** Seed an event (required: name, type, startDate, endDate) */
export async function seedEvent(overrides = {}) {
  return Event.create({
    name: overrides.name || 'Test Event',
    type: 'workshop',
    startDate: new Date(),
    endDate: new Date(Date.now() + 3600000),
    status: 'published',
    ...overrides,
  });
}

/** Seed a building (required: name, code) */
export async function seedBuilding(overrides = {}) {
  const n = uid();
  return Building.create({
    name: overrides.name || 'Building A',
    code: overrides.code || `BLD-${n}`,
    address: '123 Test St',
    ...overrides,
  });
}

/** Seed a room (required: code, name, buildingId, capacity) */
export async function seedRoom(overrides = {}) {
  const n = uid();
  // Create a building if buildingId not provided
  let buildingId = overrides.buildingId;
  if (!buildingId) {
    const building = await seedBuilding();
    buildingId = building._id;
  }
  return Room.create({
    name: overrides.name || 'Room A',
    code: overrides.code || `ROOM-${n}`,
    buildingId,
    capacity: 30,
    type: 'classroom',
    ...overrides,
  });
}

/** Seed alumni (required: firstName, lastName, email, graduationYear) */
export async function seedAlumni(overrides = {}) {
  const n = uid();
  return Alumni.create({
    firstName: 'Test',
    lastName: 'Alumni',
    email: overrides.email || `alumni-${n}@epitech.africa`,
    promotion: 'Tek3 2024',
    graduationYear: 2024,
    ...overrides,
  });
}

/** Seed an internship */
export async function seedInternship(overrides = {}) {
  // Need a student and promotion
  const promo = overrides.promotionId ? { _id: overrides.promotionId } : await seedPromotion();
  const student = overrides.studentId ? { _id: overrides.studentId } : await seedStudent({ promotionId: promo._id.toString() });
  return Internship.create({
    studentId: student._id,
    promotionId: promo._id,
    title: 'Stage Dev Full-Stack',
    type: 'observation',
    yearLevel: 1,
    startDate: new Date('2026-06-01'),
    endDate: new Date('2026-07-31'),
    company: {
      name: 'TechCorp CI',
      supervisorName: 'Jean Dupont',
      supervisorEmail: 'jean@techcorp.ci',
    },
    ...overrides,
  });
}

/** Seed a contact (required: firstName, lastName, email, type) */
export async function seedContact(overrides = {}) {
  const n = uid();
  return Contact.create({
    firstName: 'Test',
    lastName: 'Contact',
    email: overrides.email || `contact-${n}@test.com`,
    type: overrides.type || 'lead',
    ...overrides,
  });
}

/** Seed a team (required: slug, label) */
export async function seedTeam(overrides = {}) {
  const n = uid();
  return Team.create({
    slug: overrides.slug || `team-${n}`,
    label: overrides.label || 'Test Team',
    modules: overrides.modules || [],
    ...overrides,
  });
}

/** Seed a badge (required: name unique, category enum: HACKATHON,COMPETITION,CERTIFICATION,CHALLENGE,MILESTONE,ACADEMIC,SOCIAL) */
export async function seedBadge(overrides = {}) {
  const n = uid();
  return Badge.create({
    name: overrides.name || `Test Badge ${n}`,
    description: 'A test badge',
    category: 'ACADEMIC',
    ...overrides,
  });
}

/** Seed an achievement (required: studentId, badgeId, title) */
export async function seedAchievement(overrides = {}) {
  return Achievement.create({
    studentId: overrides.studentId || oid(),
    badgeId: overrides.badgeId || oid(),
    title: overrides.title || 'Test Achievement',
    ...overrides,
  });
}

/** Seed an inventory item (required: code unique, name, category enum) */
export async function seedInventory(overrides = {}) {
  const n = uid();
  return Inventory.create({
    code: overrides.code || `INV-${n}`,
    name: overrides.name || 'Test Item',
    category: overrides.category || 'laptop',
    ...overrides,
  });
}

/** Seed a class council */
export async function seedClassCouncil(overrides = {}) {
  return ClassCouncil.create({
    academicYear: '2024-2025',
    semester: 1,
    scheduledDate: new Date('2025-06-15'),
    status: 'scheduled',
    ...overrides,
  });
}

/** Seed a disciplinary council */
export async function seedDisciplinaryCouncil(overrides = {}) {
  return DisciplinaryCouncil.create({
    incident: {
      date: new Date(),
      description: 'Test incident',
      reportedBy: 'Admin',
      category: 'misconduct',
    },
    student: {
      studentId: overrides.studentId || oid(),
      name: 'Test Student',
    },
    status: 'pending',
    ...overrides,
  });
}

/** Seed an academic record */
export async function seedAcademicRecord(overrides = {}) {
  return AcademicRecord.create({
    studentId: overrides.studentId || oid(),
    matricule: overrides.matricule || `MAT-${uid()}`,
    academicYear: '2024-2025',
    yearLevel: 1,
    promotionId: 'PROMO-2025',
    promotionName: 'Tek1 2025',
    program: 'Epitech',
    city: 'Abidjan',
    ...overrides,
  });
}

/** Seed a pedagogical record */
export async function seedPedagogicalRecord(overrides = {}) {
  return PedagogicalRecord.create({
    studentId: overrides.studentId || oid(),
    type: 'warning',
    ...overrides,
  });
}

/** Seed an enrollment */
export async function seedEnrollment(overrides = {}) {
  return Enrollment.create({
    candidateId: overrides.candidateId || oid(),
    cursusId: overrides.cursusId || oid(),
    status: 'pending',
    ...overrides,
  });
}

/** Seed a teacher (required: firstName, lastName, email) */
export async function seedTeacher(overrides = {}) {
  const n = uid();
  return Teacher.create({
    firstName: overrides.firstName || 'Test',
    lastName: overrides.lastName || 'Teacher',
    email: overrides.email || `teacher-${n}@epitech.africa`,
    ...overrides,
  });
}

/** Seed a pedagogical team member */
export async function seedPedagogicalTeamMember(overrides = {}) {
  const n = uid();
  return PedagogicalTeam.create({
    firstName: 'Test',
    lastName: 'Member',
    email: overrides.email || `pedteam-${n}@epitech.africa`,
    role: 'tutor',
    ...overrides,
  });
}

/** Seed a job offer (required: title, company, description, contact) */
export async function seedJobOffer(overrides = {}) {
  return JobOffer.create({
    title: overrides.title || 'Test Job Offer',
    company: 'Test Corp',
    description: 'A test job offer',
    contact: 'hr@test.com',
    type: 'internship',
    ...overrides,
  });
}

/** Seed a message template (required: name, type, body, subject) */
export async function seedMessageTemplate(overrides = {}) {
  return MessageTemplate.create({
    name: overrides.name || `Template ${uid()}`,
    type: 'email',
    subject: 'Test Subject',
    body: '<p>Test body</p>',
    ...overrides,
  });
}

/** Seed an interview slot */
export async function seedInterviewSlot(overrides = {}) {
  return InterviewSlot.create({
    title: 'Test Interview',
    date: new Date('2025-06-01'),
    startTime: '09:00',
    endTime: '10:00',
    location: 'Room A',
    ...overrides,
  });
}

/** Seed an interview session */
export async function seedInterviewSession(overrides = {}) {
  return InterviewSession.create({
    title: 'Test Session',
    defaultLocation: 'Campus A',
    ...overrides,
  });
}

/** Seed a planning template */
export async function seedPlanningTemplate(overrides = {}) {
  return PlanningTemplate.create({
    name: overrides.name || 'Test Template',
    ...overrides,
  });
}

/** Seed a planning event */
export async function seedPlanning(overrides = {}) {
  return Planning.create({
    title: overrides.title || 'Test Planning',
    date: new Date('2025-06-01'),
    startTime: '09:00',
    endTime: '17:00',
    ...overrides,
  });
}

/** Seed a campaign */
export async function seedCampaign(overrides = {}) {
  const n = uid();
  return Campaign.create({
    name: overrides.name || `Campaign ${n}`,
    slug: overrides.slug || `campaign-${n}`,
    ...overrides,
  });
}

/** Seed social content */
export async function seedSocialContent(overrides = {}) {
  return SocialContent.create({
    platform: overrides.platform || 'instagram',
    date: new Date(),
    ...overrides,
  });
}

/** Seed a folder */
export async function seedFolder(overrides = {}) {
  return Folder.create({
    name: overrides.name || 'Test Folder',
    path: overrides.path || '/test-folder',
    ...overrides,
  });
}

/** Seed a form (context enum: admission,registration,satisfaction,campus_life,internship,alumni,event,other; targetRole enum: candidate,student,alumni,staff,all) */
export async function seedForm(overrides = {}) {
  const n = uid();
  return Form.create({
    surveyId: overrides.surveyId || `survey-${n}`,
    title: 'Test Form',
    context: 'satisfaction',
    targetRole: 'student',
    ...overrides,
  });
}

/** Seed a form response */
export async function seedFormResponse(overrides = {}) {
  return FormResponse.create({
    formId: overrides.formId || oid(),
    surveyId: overrides.surveyId || 'survey-1',
    userId: overrides.userId || 'user-1',
    userType: 'student',
    data: { answer: 'test' },
    ...overrides,
  });
}

/** Seed a parent */
export async function seedParent(overrides = {}) {
  const n = uid();
  const password = await bcrypt.hash('parent123', 4);
  return Parent.create({
    firstName: 'Test',
    lastName: 'Parent',
    email: overrides.email || `parent-${n}@test.com`,
    password,
    status: 'active',
    ...overrides,
  });
}

/** Seed a chat thread */
export async function seedChatThread(overrides = {}) {
  return ChatThread.create({
    title: 'Test Thread',
    ...overrides,
  });
}

/** Seed a bareme (grading scale) */
export async function seedBareme(overrides = {}) {
  return Bareme.create({
    sauronId: `bareme-${uid()}`,
    title: 'Test Bareme',
    modules: ['G-TST-100'],
    activities: [{
      module: 'G-TST-100',
      activity: 'Test Activity',
      type: 'Project',
      codeacti: `acti-${uid()}`,
      isNote: true,
      nbNotes: 0,
    }],
    criteria: [
      { name: 'criterion_a', category: 'basic', requiresValidation: true, requiresValue: true, maxValue: 10, weight: 1, block: 'Block A' },
      { name: 'criterion_b', category: 'intermediate', requiresValidation: true, requiresValue: true, maxValue: 10, weight: 1, block: 'Block A' },
      { name: 'criterion_c', category: 'advanced', requiresValidation: false, requiresValue: true, maxValue: 10, weight: 2, block: 'Block B' },
    ],
    campus: 'ABJ',
    academicYear: 2025,
    ...overrides,
  });
}

/** Seed a tesseract module (skill definitions + gradation rules) */
export async function seedTesseractModule(overrides = {}) {
  return TesseractModule.create({
    moduleCode: overrides.moduleCode || `G-TST-${uid()}`,
    moduleName: 'Test Module',
    status: 'public',
    academicYear: 2025,
    gradation: {
      A: { numberOfSkills: { min: 4 }, numberOfSkillsWithTags: [{ tag: 'core', min: 2 }] },
      B: { numberOfSkills: { min: 3 }, numberOfSkillsWithTags: [{ tag: 'core', min: 1 }] },
      C: { numberOfSkills: { min: 2 }, numberOfSkillsWithTags: [] },
      D: { atLeastOneOf: [{ numberOfSkills: { min: 1 } }], numberOfSkillsWithTags: [] },
    },
    flags: { ghost: { skillsFailed: ['Attendance'] } },
    skills: [
      {
        name: 'Skill Alpha',
        tags: ['core'],
        flagOnly: false,
        sources: [{ type: 'intranet_grading_scale_results', gradingScaleId: 100, output: { type: 'mark_in_range', min: 5 } }],
        output: { binaryValidation: { outputValue: true, min: 1 } },
      },
      {
        name: 'Skill Beta',
        tags: ['core'],
        flagOnly: false,
        sources: [{ type: 'intranet_grading_scale_results', gradingScaleId: 100, output: { type: 'points_for_blocks', blocks: ['Block A/criterion_a', 'Block A/criterion_b'] } }],
        output: { binaryValidation: { outputValue: true, min: 1 } },
      },
      {
        name: 'Skill Gamma',
        tags: ['soft'],
        flagOnly: false,
        sources: [{ type: 'intranet_grading_scale_results', gradingScaleId: 100, output: { type: 'points_for_blocks_in_range', blocks: ['Block B/criterion_c'], min: 6 } }],
        output: { binaryValidation: { outputValue: true, min: 1 } },
      },
      {
        name: 'Skill Delta',
        tags: ['soft'],
        flagOnly: false,
        sources: [{ type: 'intranet_grading_scale_results', gradingScaleId: 100, output: { type: 'mark_in_range', min: 3 } }],
        output: { binaryValidation: { outputValue: true, min: 1 } },
      },
      {
        name: 'Attendance',
        tags: [],
        flagOnly: true,
        sources: [{ type: 'intranet_grading_scale_results', gradingScaleId: 100, output: { type: 'mark_in_range', min: 1 } }],
        output: { binaryValidation: { outputValue: true, min: 1 } },
      },
    ],
    ...overrides,
  });
}

/** Seed a bareme result (per-student scores on a barème) */
export async function seedBaremeResult(overrides = {}) {
  return BaremeResult.create({
    studentId: overrides.studentId || `student-${uid()}`,
    baremeId: overrides.baremeId || `bareme-${uid()}`,
    moduleCode: 'G-TST-100',
    activityCode: 'acti-1',
    campus: 'ABJ',
    academicYear: 2025,
    scores: new Map([
      ['criterion_a', { value: 8, validated: true }],
      ['criterion_b', { value: 6, validated: true }],
      ['criterion_c', { value: 3, validated: false }],
    ]),
    evaluatedBy: 'admin@epitech.africa',
    evaluatedAt: new Date(),
    status: 'pending',
    ...overrides,
  });
}
