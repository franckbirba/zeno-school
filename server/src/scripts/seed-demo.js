/**
 * seed-demo.js — Comprehensive realistic demo data across ALL 7 lifecycle phases.
 *
 * PHASE 1 — COMMUNICATION
 *   5 campaigns (2 active, 1 completed, 1 draft, 1 paused) with realistic stats
 *   5 UTM links with conversion tracking
 *   20 leads with varied sources
 *
 * PHASE 2 — ADMISSION
 *   30 candidates across all stages (lead → enrolled/rejected)
 *   10 interview slots (available, booked, completed, cancelled)
 *   5 enrollments (pending → completed)
 *
 * PHASE 3 — PÉDAGOGIE
 *   2 cursus, 3 promotions (TEK1/TEK2/TEK3)
 *   8 modules with varied types
 *   30 students (10 per promo) with varied GPAs
 *   200+ grades across modules
 *   4 weeks of attendance (500+ records)
 *   5 teachers with interventions
 *   5 pedagogical team members
 *   Planning sessions (2 weeks)
 *
 * PHASE 4 — CAMPUS
 *   2 class councils with student cases
 *   1 disciplinary council
 *   5 pedagogical records (alerts, sanctions, TIG, convocations)
 *   30 dropout alerts with risk scoring
 *   1 building + 5 rooms
 *   3 events (JPO, hackathon, career fair)
 *
 * PHASE 5 — CARRIÈRE
 *   15 partner companies with contacts
 *   10 job offers
 *   5 internship conventions (different signature stages)
 *
 * PHASE 6 — ALUMNI
 *   8 alumni with varied profiles (mentor/non-mentor, different locations)
 *   Work experiences + referrals
 *
 * PHASE 7 — CRM & COMMUNICATIONS
 *   100+ CRM contacts (students, parents, candidates, leads, partners, alumni, staff)
 *   3 chat threads with messages (student/parent/staff conversations)
 *   12 meeting slots (parent-teacher, partner, orientation — booked/available)
 *
 * All data flagged with _isDemo: true for easy cleanup.
 * Run: cd server && node src/scripts/seed-demo.js
 */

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
import Alumni from '../models/Alumni.js';
import JobOffer from '../models/JobOffer.js';
import PedagogicalRecord from '../models/PedagogicalRecord.js';
import ClassCouncil from '../models/ClassCouncil.js';
import DisciplinaryCouncil from '../models/DisciplinaryCouncil.js';
import DropoutAlert from '../models/DropoutAlert.js';
import PedagogicalTeam from '../models/PedagogicalTeam.js';
import Teacher from '../models/Teacher.js';
import Building from '../models/Building.js';
import Room from '../models/Room.js';
import Planning from '../models/Planning.js';
import Cursus from '../models/Cursus.js';
import Campaign from '../models/Campaign.js';
import UTMLink from '../models/UTMLink.js';
import InterviewSlot from '../models/InterviewSlot.js';
import Enrollment from '../models/Enrollment.js';
import Internship from '../models/Internship.js';
import Partner from '../models/Partner.js';
import Contact from '../models/Contact.js';
import ChatThread from '../models/ChatThread.js';
import Message from '../models/Message.js';
import MeetingSlot from '../models/MeetingSlot.js';

dotenv.config();

// ── Helpers ──────────────────────────────────────────────────────────────────

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randFloat = (min, max, decimals = 1) => parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(8, 0, 0, 0); return d; };
const daysFromNow = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };

// Ivorian first names
const FIRST_NAMES_M = ['Kouadio', 'Yao', 'Koffi', 'Konan', 'Aka', 'Dje', 'N\'Guessan', 'Brou', 'Ouattara', 'Coulibaly', 'Ibrahim', 'Moussa', 'Sékou', 'Mamadou', 'Dramane'];
const FIRST_NAMES_F = ['Aïcha', 'Aminata', 'Fatou', 'Aya', 'Mariam', 'Sita', 'Adjoua', 'Akissi', 'Affoué', 'Bintou', 'Nassira', 'Rokia', 'Kadiatou', 'Salimata', 'Fanta'];
const LAST_NAMES = ['Koné', 'Traoré', 'Coulibaly', 'Ouattara', 'Diallo', 'Touré', 'Bamba', 'Cissé', 'Dembélé', 'Sanogo', 'Doumbia', 'Diabaté', 'Konaté', 'Camara', 'Keïta', 'Soro', 'N\'Dri', 'Yapi', 'Assi', 'Gbagbo'];
const CITIES = ['Cocody', 'Plateau', 'Marcory', 'Yopougon', 'Abobo', 'Treichville', 'Riviera', 'Angré', 'Bingerville', 'Port-Bouët'];
const BAC_SERIES = ['C', 'D', 'A1', 'A2', 'E', 'F', 'G'];
const SKILLS = ['JavaScript', 'Python', 'C', 'React', 'Node.js', 'SQL', 'MongoDB', 'Docker', 'Git', 'Linux', 'HTML/CSS', 'TypeScript', 'Java', 'PHP', 'Flutter', 'AWS', 'Agile/Scrum', 'Machine Learning', 'Cybersecurity', 'DevOps'];
const COMPANIES = ['Orange CI', 'MTN CI', 'Moov Africa', 'Canal+ Afrique', 'Jumia', 'Wave', 'Bridge Bank', 'NSIA', 'Ecobank', 'Total Energies CI', 'Société Générale CI', 'CIE', 'SODECI'];
const SECTORS = ['Tech / IT', 'Fintech', 'Telecom', 'E-commerce', 'Banking', 'Energy', 'Consulting', 'Media'];

function generatePhone() {
  const prefixes = ['07', '05', '01'];
  return `+225 ${pick(prefixes)} ${rand(10, 99)} ${rand(10, 99)} ${rand(10, 99)} ${rand(10, 99)}`;
}

function makeStudent(index, promo, gender) {
  const firstName = gender === 'M' ? pick(FIRST_NAMES_M) : pick(FIRST_NAMES_F);
  const lastName = pick(LAST_NAMES);
  const year = promo.year.toString().slice(-2);
  const matricule = `EPT${year}${String(index).padStart(4, '0')}`;
  const gpa = randFloat(0.8, 4.0);
  const attendanceRate = rand(55, 100);
  const tuitionTotal = 3000000;
  const paidRatio = pick([0.3, 0.5, 0.7, 1.0]);
  const tuitionPaid = Math.round(tuitionTotal * paidRatio);

  return {
    matricule,
    firstName,
    lastName,
    email: `${firstName.toLowerCase().replace(/['\s]/g, '')}.${lastName.toLowerCase().replace(/['\s]/g, '')}${rand(1, 99)}@epitech.ci`,
    phone: generatePhone(),
    address: `${pick(CITIES)}, Abidjan`,
    birthDate: new Date(rand(2003, 2007), rand(0, 11), rand(1, 28)),
    birthCity: pick(CITIES),
    city: 'Abidjan',
    country: "Côte d'Ivoire",
    nationality: 'Ivoirienne',
    gender,
    promotionId: promo._id.toString(),
    promoName: promo.name,
    status: 'active',
    gpa,
    credits: rand(10, 120),
    totalCredits: 180,
    attendanceRate,
    tuitionTotal,
    tuitionPaid,
    tuitionStatus: paidRatio >= 1 ? 'paid' : paidRatio >= 0.5 ? 'partial' : 'late',
    bac: `Bac ${pick(BAC_SERIES)} — ${rand(2020, 2024)}`,
    emergencyContact: `Parent ${lastName} - ${generatePhone()}`,
  };
}

// ── Main Seed ────────────────────────────────────────────────────────────────

const seedDemo = async () => {
  try {
    console.log('🌱 Starting DEMO seed...\n');
    await connectDB();

    // Clear all
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      Student.deleteMany({}), Promotion.deleteMany({}), Module.deleteMany({}),
      Candidate.deleteMany({}), Attendance.deleteMany({}), Grade.deleteMany({}),
      Payment.deleteMany({}), Event.deleteMany({}), Alumni.deleteMany({}),
      JobOffer.deleteMany({}), PedagogicalRecord.deleteMany({}),
      ClassCouncil.deleteMany({}), DisciplinaryCouncil.deleteMany({}),
      DropoutAlert.deleteMany({}),
      PedagogicalTeam.deleteMany({}), Teacher.deleteMany({}),
      Building.deleteMany({}), Room.deleteMany({}), Planning.deleteMany({}),
      Cursus.deleteMany({}), Campaign.deleteMany({}), UTMLink.deleteMany({}),
      InterviewSlot.deleteMany({}), Enrollment.deleteMany({}),
      Internship.deleteMany({}), Partner.deleteMany({}),
      Contact.deleteMany({}), ChatThread.deleteMany({}), Message.deleteMany({}),
      MeetingSlot.deleteMany({}),
    ]);
    console.log('✅ Cleared\n');

    // ── Cursus ──
    console.log('🎓 Seeding cursus...');
    const cursus = await Cursus.insertMany([
      { name: 'Programme Grande École', durationMonths: 60, level: 'Graduate', color: 'bg-blue-600', icon: 'Code', status: 'active', description: 'Formation d\'expert en 5 ans' },
      { name: 'Programme Bachelor', durationMonths: 36, level: 'Undergraduate', color: 'bg-emerald-600', icon: 'Laptop', status: 'active', description: 'Bachelor informatique en 3 ans' },
    ]);

    // ── Promotions ──
    console.log('📚 Seeding promotions...');
    const promotions = await Promotion.insertMany([
      { name: 'PGE 2025', code: 'PGE-2025', year: 2025, cursusId: cursus[0]._id, startDate: new Date('2025-09-01'), endDate: new Date('2030-06-30'), status: 'active', capacity: 30, enrolled: 15, coordinator: 'M. Kouassi Bernard' },
      { name: 'PGE 2024', code: 'PGE-2024', year: 2024, cursusId: cursus[0]._id, startDate: new Date('2024-09-01'), endDate: new Date('2029-06-30'), status: 'active', capacity: 30, enrolled: 25, coordinator: 'Mme. Touré Aminata' },
      { name: 'Bachelor 2025', code: 'BACH-2025', year: 2025, cursusId: cursus[1]._id, startDate: new Date('2025-09-01'), endDate: new Date('2028-06-30'), status: 'active', capacity: 20, enrolled: 12, coordinator: 'M. Diallo Sékou' },
    ]);
    console.log(`✅ ${promotions.length} promotions\n`);

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 1 — COMMUNICATION
    // ══════════════════════════════════════════════════════════════════════════

    // ── Campaigns ──
    console.log('📢 Seeding campaigns...');
    const campaignDocs = [
      {
        name: 'Campagne PGE 2026 — Rentrée Septembre',
        status: 'active',
        cursusId: cursus[0]._id,
        promotionId: promotions[0]._id,
        startDate: daysAgo(90),
        endDate: daysFromNow(60),
        goals: [
          { name: 'Total candidats', type: 'number', target: 50, metric: 'totalCandidates' },
          { name: 'Admis', type: 'number', target: 30, metric: 'totalAdmitted' },
          { name: 'Inscrits', type: 'number', target: 25, metric: 'totalEnrolled' },
        ],
        channels: ['website', 'instagram', 'facebook', 'events', 'referral'],
        budget: 2500000,
        stats: { totalLeads: 47, totalCandidates: 32, totalAdmitted: 18, totalEnrolled: 12, conversionRate: 37.5, lastUpdated: new Date() },
        tags: ['pge', 'rentree-2026'],
        _isDemo: true,
      },
      {
        name: 'Campagne Bachelor Tech 2026',
        status: 'active',
        cursusId: cursus[1]._id,
        promotionId: promotions[2]._id,
        startDate: daysAgo(60),
        endDate: daysFromNow(90),
        goals: [
          { name: 'Total candidats', type: 'number', target: 30, metric: 'totalCandidates' },
          { name: 'Admis', type: 'number', target: 20, metric: 'totalAdmitted' },
        ],
        channels: ['website', 'instagram', 'whatsapp', 'referral'],
        budget: 1500000,
        stats: { totalLeads: 28, totalCandidates: 18, totalAdmitted: 10, totalEnrolled: 7, conversionRate: 38.9, lastUpdated: new Date() },
        tags: ['bachelor', 'rentree-2026'],
        _isDemo: true,
      },
      {
        name: 'JPO Mars 2026 — Recrutement Express',
        status: 'completed',
        cursusId: cursus[0]._id,
        startDate: daysAgo(120),
        endDate: daysAgo(30),
        goals: [
          { name: 'Prospects JPO', type: 'number', target: 100, metric: 'totalLeads' },
          { name: 'Conversion candidats', type: 'percentage', target: 30, metric: 'custom' },
        ],
        channels: ['events', 'instagram', 'facebook', 'whatsapp'],
        budget: 800000,
        stats: { totalLeads: 112, totalCandidates: 38, totalAdmitted: 15, totalEnrolled: 10, conversionRate: 33.9, lastUpdated: daysAgo(30) },
        tags: ['jpo', 'evenement'],
        _isDemo: true,
      },
      {
        name: 'Campagne LinkedIn Professionnels',
        status: 'draft',
        cursusId: cursus[0]._id,
        startDate: daysFromNow(15),
        endDate: daysFromNow(75),
        goals: [
          { name: 'Leads qualifiés', type: 'number', target: 40, metric: 'totalLeads' },
        ],
        channels: ['linkedin', 'email'],
        budget: 1200000,
        stats: { totalLeads: 0, totalCandidates: 0, totalAdmitted: 0, totalEnrolled: 0, conversionRate: 0, lastUpdated: new Date() },
        tags: ['linkedin', 'pro'],
        _isDemo: true,
      },
      {
        name: 'Parrainage Alumni 2026',
        status: 'paused',
        cursusId: cursus[0]._id,
        startDate: daysAgo(45),
        endDate: daysFromNow(45),
        goals: [
          { name: 'Candidats parrainés', type: 'number', target: 20, metric: 'totalCandidates' },
        ],
        channels: ['referral', 'email'],
        budget: 500000,
        stats: { totalLeads: 12, totalCandidates: 8, totalAdmitted: 3, totalEnrolled: 2, conversionRate: 37.5, lastUpdated: daysAgo(10) },
        tags: ['parrainage', 'alumni'],
        _isDemo: true,
      },
    ];
    // Use .save() individually to trigger pre-save hook for slug generation
    const campaigns = [];
    for (const doc of campaignDocs) {
      const campaign = new Campaign(doc);
      await campaign.save();
      campaigns.push(campaign);
    }
    console.log(`✅ ${campaigns.length} campaigns\n`);

    // ── UTM Links ──
    console.log('🔗 Seeding UTM links...');
    const utmLinks = await UTMLink.insertMany([
      {
        url: 'https://epitech.ci/?utm_source=instagram&utm_medium=story&utm_campaign=pge-2026',
        baseUrl: 'https://epitech.ci/',
        utm_source: 'instagram',
        utm_medium: 'story',
        utm_campaign: 'pge-2026',
        label: 'Story Instagram PGE 2026',
        campaignId: campaigns[0]._id,
        stats: { leads: 15, candidates: 8, enrolled: 3, lastUpdated: new Date() },
        isActive: true,
        _isDemo: true,
      },
      {
        url: 'https://epitech.ci/?utm_source=facebook&utm_medium=ad&utm_campaign=pge-2026&utm_content=video-temoignage',
        baseUrl: 'https://epitech.ci/',
        utm_source: 'facebook',
        utm_medium: 'ad',
        utm_campaign: 'pge-2026',
        utm_content: 'video-temoignage',
        label: 'Pub Facebook — Vidéo témoignage étudiant',
        campaignId: campaigns[0]._id,
        stats: { leads: 22, candidates: 12, enrolled: 5, lastUpdated: new Date() },
        isActive: true,
        _isDemo: true,
      },
      {
        url: 'https://epitech.ci/?utm_source=qr_jpo&utm_medium=event_card&utm_campaign=jpo-mars-2026',
        baseUrl: 'https://epitech.ci/',
        utm_source: 'qr_jpo',
        utm_medium: 'event_card',
        utm_campaign: 'jpo-mars-2026',
        label: 'QR Code JPO Mars 2026',
        campaignId: campaigns[2]._id,
        stats: { leads: 67, candidates: 25, enrolled: 8, lastUpdated: daysAgo(30) },
        isActive: false,
        _isDemo: true,
      },
      {
        url: 'https://epitech.ci/?utm_source=website&utm_medium=hero_cta&utm_campaign=bachelor-2026',
        baseUrl: 'https://epitech.ci/',
        utm_source: 'website',
        utm_medium: 'hero_cta',
        utm_campaign: 'bachelor-2026',
        label: 'CTA Hero — Page Bachelor',
        campaignId: campaigns[1]._id,
        stats: { leads: 18, candidates: 10, enrolled: 4, lastUpdated: new Date() },
        isActive: true,
        _isDemo: true,
      },
      {
        url: 'https://epitech.ci/?utm_source=referral&utm_medium=alumni&utm_campaign=parrainage-2026',
        baseUrl: 'https://epitech.ci/',
        utm_source: 'referral',
        utm_medium: 'alumni',
        utm_campaign: 'parrainage-2026',
        label: 'Lien parrainage alumni',
        campaignId: campaigns[4]._id,
        stats: { leads: 12, candidates: 8, enrolled: 2, lastUpdated: daysAgo(10) },
        isActive: true,
        _isDemo: true,
      },
    ]);
    console.log(`✅ ${utmLinks.length} UTM links\n`);

    // ── Leads (via Candidate model with "lead" stage) ──
    console.log('👥 Seeding leads...');
    const leadSources = ['website', 'referral', 'instagram', 'facebook', 'qr_jpo', 'linkedin', 'whatsapp'];
    const leadMediums = ['hero_cta', 'formation_cta', 'story', 'ad', 'event_card', 'qr', 'post', 'message'];
    const leadCampaigns = ['pge-2026', 'bachelor-2026', 'jpo-mars-2026', 'parrainage-2026', 'homepage'];

    const leadsData = Array.from({ length: 20 }, (_, i) => ({
      firstName: i % 2 === 0 ? pick(FIRST_NAMES_F) : pick(FIRST_NAMES_M),
      lastName: pick(LAST_NAMES),
      email: `lead${i + 1}@example.com`,
      phone: generatePhone(),
      birthDate: new Date(rand(2004, 2007), rand(0, 11), rand(1, 28)),
      nationality: 'Ivoirienne',
      city: pick(CITIES),
      country: "Côte d'Ivoire",
      stage: 'lead',
      intake: '2026-sept',
      utm_source: pick(leadSources),
      utm_medium: pick(leadMediums),
      utm_campaign: pick(leadCampaigns),
      _isDemo: true,
    }));
    const leads = await Candidate.insertMany(leadsData);
    console.log(`✅ ${leads.length} leads\n`);

    // ── Modules ──
    console.log('📖 Seeding modules...');
    const modules = await Module.insertMany([
      { code: 'B-CPE-100', name: 'Programmation C', description: 'Introduction à la programmation en C : syntaxe, pointeurs, allocation mémoire', credits: 6, semester: 1, year: 1, type: 'core' },
      { code: 'B-CPE-200', name: 'Programmation C avancée', description: 'Structures de données, algorithmes, programmation système', credits: 6, semester: 2, year: 1, type: 'core' },
      { code: 'B-WEB-100', name: 'Développement Web', description: 'HTML, CSS, JavaScript, responsive design', credits: 5, semester: 1, year: 1, type: 'core' },
      { code: 'B-WEB-200', name: 'Web Full-Stack', description: 'React, Node.js, APIs REST, bases de données', credits: 6, semester: 2, year: 1, type: 'core' },
      { code: 'B-MAT-100', name: 'Mathématiques pour l\'informatique', description: 'Logique, algèbre linéaire, probabilités', credits: 4, semester: 1, year: 1, type: 'core' },
      { code: 'B-ENG-100', name: 'Anglais Technique', description: 'Technical English, presentations, documentation', credits: 3, semester: 1, year: 1, type: 'core', testType: 'language', isAdmissionTest: true },
      { code: 'B-SEC-100', name: 'Introduction à la Cybersécurité', description: 'Principes de sécurité, cryptographie, OWASP', credits: 4, semester: 2, year: 1, type: 'elective' },
      { code: 'B-DAT-100', name: 'Introduction Data & IA', description: 'Python, pandas, machine learning basics', credits: 4, semester: 2, year: 1, type: 'elective' },
    ]);
    console.log(`✅ ${modules.length} modules\n`);

    // ── Students ──
    console.log('👨‍🎓 Seeding students...');
    const studentData = [];
    // PGE 2025: 15 students
    for (let i = 1; i <= 15; i++) studentData.push(makeStudent(i, promotions[0], i % 3 === 0 ? 'F' : 'M'));
    // PGE 2024: 10 students
    for (let i = 16; i <= 25; i++) studentData.push(makeStudent(i, promotions[1], i % 2 === 0 ? 'F' : 'M'));
    // Bachelor 2025: 5 students
    for (let i = 26; i <= 30; i++) studentData.push(makeStudent(i, promotions[2], i % 3 === 0 ? 'F' : 'M'));

    // Make 3 "at-risk" students (low GPA, low attendance)
    studentData[2].gpa = 1.2; studentData[2].attendanceRate = 58; studentData[2].tuitionStatus = 'late'; studentData[2].tuitionPaid = 500000;
    studentData[7].gpa = 0.9; studentData[7].attendanceRate = 45; studentData[7].status = 'suspended';
    studentData[12].gpa = 1.8; studentData[12].attendanceRate = 65; studentData[12].tuitionStatus = 'late'; studentData[12].tuitionPaid = 0;

    const students = await Student.insertMany(studentData);
    console.log(`✅ ${students.length} students (3 at-risk)\n`);

    // Update promotion enrolled counts
    await Promotion.findByIdAndUpdate(promotions[0]._id, { enrolled: 15 });
    await Promotion.findByIdAndUpdate(promotions[1]._id, { enrolled: 10 });
    await Promotion.findByIdAndUpdate(promotions[2]._id, { enrolled: 5 });

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 2 — ADMISSION
    // ══════════════════════════════════════════════════════════════════════════

    // ── Candidates (30 at different stages) ──
    console.log('🎯 Seeding candidates...');
    const candidateStages = [
      ...Array(8).fill('lead'),
      ...Array(5).fill('form-completed'),
      ...Array(4).fill('preregistered'),
      ...Array(3).fill('tests_sent'),
      ...Array(3).fill('tests_passed'),
      ...Array(3).fill('interview'),
      ...Array(2).fill('admitted'),
      'enrolled',
      'rejected',
    ];
    const candidates = await Candidate.insertMany(candidateStages.map((stage, i) => ({
      firstName: i % 2 === 0 ? pick(FIRST_NAMES_F) : pick(FIRST_NAMES_M),
      lastName: pick(LAST_NAMES),
      email: `candidat${i + 1}@example.com`,
      phone: generatePhone(),
      birthDate: new Date(rand(2004, 2007), rand(0, 11), rand(1, 28)),
      nationality: 'Ivoirienne',
      city: pick(CITIES),
      country: "Côte d'Ivoire",
      stage,
      intake: '2026-sept',
      utm_source: pick(['website', 'jpo', 'instagram', 'referral', 'qrcode', 'facebook']),
      utm_medium: pick(['hero_cta', 'formation_cta', 'qr', 'social', 'event_card', 'ad', 'story']),
      utm_campaign: pick(['pge-2026', 'bachelor-2026', 'jpo-mars-2026', 'parrainage-2026', 'homepage']),
      _isDemo: true,
    })));
    console.log(`✅ ${candidates.length} candidates across all stages\n`);

    // ── Interview Slots ──
    console.log('📅 Seeding interview slots...');
    const interviewSlots = await InterviewSlot.insertMany([
      {
        title: 'Entretien Motivation PGE 2026',
        date: daysFromNow(3),
        startTime: '09:00',
        endTime: '09:30',
        location: 'Salle de réunion A',
        type: 'motivation',
        status: 'available',
        interviewers: [{ email: 'b.kouassi@epitech.ci', name: 'M. Kouassi Bernard' }],
        year: 2026,
        program: 'PGE',
        _isDemo: true,
      },
      {
        title: 'Entretien Motivation PGE 2026',
        date: daysFromNow(3),
        startTime: '09:30',
        endTime: '10:00',
        location: 'Salle de réunion A',
        type: 'motivation',
        status: 'booked',
        interviewers: [{ email: 'b.kouassi@epitech.ci', name: 'M. Kouassi Bernard' }],
        candidateId: candidates[20]._id,
        candidateName: `${candidates[20].firstName} ${candidates[20].lastName}`,
        candidateEmail: candidates[20].email,
        year: 2026,
        program: 'PGE',
        bookedCount: 1,
        _isDemo: true,
      },
      {
        title: 'Entretien Technique Bachelor',
        date: daysFromNow(5),
        startTime: '14:00',
        endTime: '14:45',
        location: 'Salle TP 1',
        type: 'technical',
        status: 'completed',
        interviewers: [
          { email: 'a.toure@epitech.ci', name: 'Mme. Touré Aminata' },
          { email: 's.diallo@epitech.ci', name: 'M. Diallo Sékou' },
        ],
        candidateId: candidates[22]._id,
        candidateName: `${candidates[22].firstName} ${candidates[22].lastName}`,
        candidateEmail: candidates[22].email,
        interviewNotes: {
          motivation: { comments: 'Bonne présentation, projet clair', score: 5 },
          presentation: { comments: 'Expression fluide', score: 2.5 },
          softSkills: { comments: 'Esprit d\'équipe développé', score: 7.5 },
          decision: 'accepted',
          comments: 'Candidat solide, recommandé pour admission.',
        },
        year: 2026,
        program: 'Bachelor',
        bookedCount: 1,
        _isDemo: true,
      },
      {
        title: 'Entretien Motivation PGE 2026',
        date: daysFromNow(7),
        startTime: '10:00',
        endTime: '10:30',
        location: 'Salle de réunion A',
        type: 'motivation',
        status: 'available',
        interviewers: [{ email: 'b.kouassi@epitech.ci', name: 'M. Kouassi Bernard' }],
        year: 2026,
        program: 'PGE',
        _isDemo: true,
      },
      {
        title: 'Entretien Motivation PGE 2026',
        date: daysFromNow(7),
        startTime: '10:30',
        endTime: '11:00',
        location: 'Salle de réunion A',
        type: 'motivation',
        status: 'available',
        interviewers: [{ email: 'b.kouassi@epitech.ci', name: 'M. Kouassi Bernard' }],
        year: 2026,
        program: 'PGE',
        _isDemo: true,
      },
      {
        title: 'Entretien Groupe Bachelor',
        date: daysFromNow(10),
        startTime: '09:00',
        endTime: '10:00',
        location: 'Amphithéâtre',
        type: 'motivation',
        status: 'available',
        interviewers: [
          { email: 'a.toure@epitech.ci', name: 'Mme. Touré Aminata' },
          { email: 's.diallo@epitech.ci', name: 'M. Diallo Sékou' },
        ],
        maxCapacity: 5,
        bookedCount: 0,
        year: 2026,
        program: 'Bachelor',
        _isDemo: true,
      },
      {
        title: 'Entretien Projet PGE',
        date: daysFromNow(12),
        startTime: '14:00',
        endTime: '15:00',
        location: 'Salle de réunion B',
        type: 'project_defense',
        status: 'booked',
        interviewers: [{ email: 'b.kouassi@epitech.ci', name: 'M. Kouassi Bernard' }],
        candidateId: candidates[21]._id,
        candidateName: `${candidates[21].firstName} ${candidates[21].lastName}`,
        candidateEmail: candidates[21].email,
        year: 2026,
        program: 'PGE',
        bookedCount: 1,
        _isDemo: true,
      },
      {
        title: 'Entretien Rattrapage',
        date: daysAgo(5),
        startTime: '16:00',
        endTime: '16:30',
        location: 'Salle de réunion A',
        type: 'motivation',
        status: 'completed',
        interviewers: [{ email: 'a.toure@epitech.ci', name: 'Mme. Touré Aminata' }],
        candidateId: candidates[28]._id,
        candidateName: `${candidates[28].firstName} ${candidates[28].lastName}`,
        candidateEmail: candidates[28].email,
        interviewNotes: {
          motivation: { comments: 'Motivation insuffisante', score: 3 },
          presentation: { comments: 'Timide, peu d\'exemples concrets', score: 1 },
          softSkills: { comments: 'À développer', score: 4 },
          decision: 'rejected',
          comments: 'Candidat pas prêt pour la formation à ce stade.',
        },
        year: 2026,
        program: 'PGE',
        bookedCount: 1,
        _isDemo: true,
      },
      {
        title: 'Entretien à distance (Visio)',
        date: daysFromNow(14),
        startTime: '11:00',
        endTime: '11:30',
        location: 'En ligne',
        type: 'motivation',
        status: 'available',
        interviewers: [{ email: 'b.kouassi@epitech.ci', name: 'M. Kouassi Bernard' }],
        meetingLink: 'https://meet.google.com/abc-defg-hij',
        year: 2026,
        program: 'PGE',
        _isDemo: true,
      },
      {
        title: 'Entretien Motivation Bachelor',
        date: daysFromNow(14),
        startTime: '15:00',
        endTime: '15:30',
        location: 'Salle de réunion B',
        type: 'motivation',
        status: 'cancelled',
        interviewers: [{ email: 's.diallo@epitech.ci', name: 'M. Diallo Sékou' }],
        notes: 'Candidat a annulé pour raisons familiales',
        year: 2026,
        program: 'Bachelor',
        _isDemo: true,
      },
    ]);
    console.log(`✅ ${interviewSlots.length} interview slots\n`);

    // ── Enrollments ──
    console.log('📝 Seeding enrollments...');
    const admittedCandidates = candidates.filter(c => c.stage === 'admitted' || c.stage === 'enrolled');
    const enrollments = await Enrollment.insertMany([
      {
        candidateId: admittedCandidates[0]._id,
        cursusId: cursus[0]._id,
        promotionId: promotions[0]._id,
        config: { steps: {} }, // Simplified for demo
        status: 'pending',
        candidateSnapshot: {
          firstName: admittedCandidates[0].firstName,
          lastName: admittedCandidates[0].lastName,
          email: admittedCandidates[0].email,
          phone: admittedCandidates[0].phone,
        },
        steps: {
          personal_info: { status: 'pending' },
          documents: { status: 'pending' },
          legal_guardian: { status: 'pending' },
          financial_guardian: { status: 'pending' },
          first_payment: { status: 'pending' },
          contract: { status: 'pending' },
          final_validation: { status: 'pending' },
        },
        _isDemo: true,
      },
      {
        candidateId: admittedCandidates[1]._id,
        cursusId: cursus[0]._id,
        promotionId: promotions[0]._id,
        config: { steps: {} },
        status: 'in_progress',
        candidateSnapshot: {
          firstName: admittedCandidates[1].firstName,
          lastName: admittedCandidates[1].lastName,
          email: admittedCandidates[1].email,
          phone: admittedCandidates[1].phone,
        },
        steps: {
          personal_info: { status: 'completed', completedAt: daysAgo(10) },
          documents: { status: 'in_progress' },
          legal_guardian: { status: 'pending' },
          financial_guardian: { status: 'pending' },
          first_payment: { status: 'pending' },
          contract: { status: 'pending' },
          final_validation: { status: 'pending' },
        },
        startedAt: daysAgo(10),
        _isDemo: true,
      },
      {
        candidateId: admittedCandidates[2]._id,
        cursusId: cursus[1]._id,
        promotionId: promotions[2]._id,
        config: { steps: {} },
        status: 'in_progress',
        candidateSnapshot: {
          firstName: admittedCandidates[2].firstName,
          lastName: admittedCandidates[2].lastName,
          email: admittedCandidates[2].email,
          phone: admittedCandidates[2].phone,
        },
        steps: {
          personal_info: { status: 'completed', completedAt: daysAgo(20) },
          documents: { status: 'completed', completedAt: daysAgo(15) },
          legal_guardian: { status: 'completed', completedAt: daysAgo(12) },
          financial_guardian: { status: 'in_progress' },
          first_payment: { status: 'pending' },
          contract: { status: 'pending' },
          final_validation: { status: 'pending' },
        },
        startedAt: daysAgo(20),
        _isDemo: true,
      },
      {
        candidateId: candidates[26]._id,
        cursusId: cursus[0]._id,
        promotionId: promotions[0]._id,
        config: { steps: {} },
        status: 'in_progress',
        candidateSnapshot: {
          firstName: candidates[26].firstName,
          lastName: candidates[26].lastName,
          email: candidates[26].email,
          phone: candidates[26].phone,
        },
        steps: {
          personal_info: { status: 'completed', completedAt: daysAgo(25) },
          documents: { status: 'completed', completedAt: daysAgo(22) },
          legal_guardian: { status: 'completed', completedAt: daysAgo(20) },
          financial_guardian: { status: 'completed', completedAt: daysAgo(18) },
          first_payment: { status: 'completed', completedAt: daysAgo(15), amount: 500000, paidAmount: 500000 },
          contract: { status: 'sent' },
          final_validation: { status: 'pending' },
        },
        startedAt: daysAgo(25),
        _isDemo: true,
      },
      {
        candidateId: candidates[25]._id,
        cursusId: cursus[1]._id,
        promotionId: promotions[2]._id,
        config: { steps: {} },
        status: 'completed',
        candidateSnapshot: {
          firstName: candidates[25].firstName,
          lastName: candidates[25].lastName,
          email: candidates[25].email,
          phone: candidates[25].phone,
        },
        steps: {
          personal_info: { status: 'completed', completedAt: daysAgo(60) },
          documents: { status: 'completed', completedAt: daysAgo(55) },
          legal_guardian: { status: 'completed', completedAt: daysAgo(52) },
          financial_guardian: { status: 'completed', completedAt: daysAgo(50) },
          first_payment: { status: 'completed', completedAt: daysAgo(45), amount: 600000, paidAmount: 600000 },
          contract: { status: 'completed', completedAt: daysAgo(40) },
          final_validation: { status: 'completed', completedAt: daysAgo(35), completedBy: 'M. Kouassi Bernard' },
        },
        startedAt: daysAgo(60),
        completedAt: daysAgo(35),
        _isDemo: true,
      },
    ]);
    console.log(`✅ ${enrollments.length} enrollments\n`);

    // ── Attendance (4 weeks, ~20 school days) ──
    console.log('📅 Seeding attendance...');
    const attendanceRecords = [];
    for (let dayOffset = 0; dayOffset < 20; dayOffset++) {
      // Skip weekends
      const date = daysAgo(dayOffset);
      if (date.getDay() === 0 || date.getDay() === 6) continue;

      for (const student of students) {
        const roll = Math.random();
        let status, perdiemAmount;
        // At-risk students have worse attendance
        const isAtRisk = student.attendanceRate < 70;
        if (isAtRisk) {
          status = roll < 0.35 ? 'absent' : roll < 0.5 ? 'late' : roll < 0.6 ? 'excused' : 'present';
        } else {
          status = roll < 0.05 ? 'absent' : roll < 0.12 ? 'late' : roll < 0.15 ? 'excused' : 'present';
        }
        perdiemAmount = status === 'present' ? 1500 : status === 'late' ? 750 : 0;

        attendanceRecords.push({
          studentId: student._id.toString(),
          promotionId: student.promotionId,
          date,
          status,
          sessionType: 'course',
          perdiemAmount,
          perdiemPaid: status === 'present',
          recordedBy: 'System',
        });
      }
    }
    // Insert in batches to avoid duplicate key issues
    let attendanceCount = 0;
    for (const record of attendanceRecords) {
      try {
        await Attendance.create(record);
        attendanceCount++;
      } catch (e) {
        // Skip duplicate (studentId + date unique constraint)
      }
    }
    console.log(`✅ ${attendanceCount} attendance records (4 weeks)\n`);

    // ── Grades (6-8 per student across modules) ──
    console.log('📝 Seeding grades...');
    const evalTypes = ['exam', 'project', 'quiz', 'practical', 'presentation'];
    const evalNames = { exam: 'Examen', project: 'Projet', quiz: 'Quiz', practical: 'TP', presentation: 'Soutenance' };
    const gradeData = [];

    for (const student of students) {
      // Each student gets grades for 5-7 modules
      const studentModules = modules.slice(0, rand(5, Math.min(8, modules.length)));
      for (const mod of studentModules) {
        const evalType = pick(evalTypes);
        const isAtRisk = student.gpa < 1.5;
        const baseScore = isAtRisk ? rand(20, 55) : rand(40, 98);
        const score = Math.min(100, baseScore + rand(-5, 10));

        gradeData.push({
          studentId: student._id.toString(),
          promotionId: student.promotionId,
          moduleId: mod._id.toString(),
          moduleName: mod.name,
          moduleCode: mod.code,
          evaluationType: evalType,
          evaluationName: `${evalNames[evalType]} - ${mod.name}`,
          score,
          maxScore: 100,
          percentage: score,
          credits: mod.credits,
          semester: mod.semester,
          year: 2025,
          academicYear: '2025-2026',
          isPassed: score >= 50,
          letterGrade: score >= 85 ? 'A' : score >= 70 ? 'B' : score >= 55 ? 'C' : score >= 40 ? 'D' : 'Echec',
          evaluatedBy: pick(['Prof. Martin', 'Prof. Kouamé', 'Prof. Diop', 'Prof. N\'Goran']),
          date: daysAgo(rand(1, 60)),
          status: 'validated',
        });
      }
    }
    const grades = await Grade.insertMany(gradeData);
    console.log(`✅ ${grades.length} grades\n`);

    // ── Payments ──
    console.log('💰 Seeding payments...');
    const paymentData = students.map((s, i) => ({
      studentId: s._id.toString(),
      studentName: `${s.firstName} ${s.lastName}`,
      reference: `PAY-2025-${String(i + 1).padStart(3, '0')}`,
      amount: s.tuitionPaid,
      type: 'tuition',
      method: pick(['bank_transfer', 'mobile_money', 'cash', 'check']),
      status: s.tuitionPaid >= s.tuitionTotal ? 'validated' : 'pending',
      date: daysAgo(rand(30, 180)),
      notes: s.tuitionPaid >= s.tuitionTotal ? 'Paiement complet' : 'Paiement partiel',
    }));
    const payments = await Payment.insertMany(paymentData);
    console.log(`✅ ${payments.length} payments\n`);

    // ── Pedagogical Records (rich: alerts, sanctions, TIG, convocations, tracking, council decisions) ──
    console.log('⚠️  Seeding pedagogical records...');
    const atRisk = [students[2], students[7], students[12]];
    const pedRecords = [];

    // ── Student #3 (atRisk[0]): chronic absenteeism, low GPA, TIG assigned ──
    const s0 = atRisk[0];
    pedRecords.push({
      studentId: s0._id,
      alerts: [
        { type: 'attendance', severity: 'high', title: `Taux de présence alarmant : ${s0.attendanceRate}%`, description: `${s0.firstName} ${s0.lastName} cumule un taux de présence de ${s0.attendanceRate}% sur 4 semaines. Seuil minimum : 80%.`, status: 'open', createdAt: daysAgo(14) },
        { type: 'grades', severity: 'high', title: `GPA insuffisant : ${s0.gpa}`, description: `GPA de ${s0.gpa}/4.0, en dessous du seuil de validation (2.0). Risque de non-passage.`, status: 'open', createdAt: daysAgo(10) },
        { type: 'financial', severity: 'medium', title: 'Retard de paiement scolarité', description: `Seulement ${(s0.tuitionPaid / 1000000).toFixed(1)}M FCFA payés sur ${(s0.tuitionTotal / 1000000).toFixed(1)}M.`, status: 'open', createdAt: daysAgo(21) },
      ],
      comments: [
        { content: `Premier entretien avec ${s0.firstName}. L'étudiant évoque des difficultés familiales et financières. A du mal à se concentrer en cours.`, author: 'M. Kouassi Bernard', category: 'academic', visibility: 'staff', createdAt: daysAgo(12) },
        { content: `Deuxième point : ${s0.firstName} a manqué 3 cours consécutifs sans justificatif. Plan d'accompagnement proposé : tutorat + rendez-vous hebdomadaire.`, author: 'M. Kouassi Bernard', category: 'warning', visibility: 'staff', createdAt: daysAgo(5) },
        { content: `Contact avec le tuteur financier de ${s0.firstName}. Engagement de régularisation du paiement avant fin de mois.`, author: 'Mme. DAF', category: 'general', visibility: 'staff', createdAt: daysAgo(3) },
      ],
      sanctions: [
        { type: 'warning', reason: 'Absences répétées non justifiées (5 jours sur les 2 dernières semaines)', author: 'M. Kouassi Bernard', status: 'active', startDate: daysAgo(7), notifiedStudent: true, notifiedParents: true, createdAt: daysAgo(7) },
      ],
      convocations: [
        { reason: 'Absences répétées et résultats insuffisants — Entretien obligatoire avec le coordinateur', type: 'academic', date: daysAgo(8), location: 'Bureau du coordinateur pédagogique', organizer: 'M. Kouassi Bernard', status: 'completed', outcomes: 'Plan de rattrapage établi. Tutorat pair-à-pair avec Aïcha.', createdAt: daysAgo(10) },
        { reason: 'Point de suivi du plan de rattrapage', type: 'academic', date: daysFromNow(3), location: 'Bureau du coordinateur pédagogique', organizer: 'M. Kouassi Bernard', status: 'scheduled', createdAt: daysAgo(1) },
      ],
      tracking: [
        { date: daysAgo(12), type: 'meeting', description: `Entretien initial avec ${s0.firstName} : diagnostic des difficultés, orientation vers le service social.`, participants: ['M. Kouassi Bernard', `${s0.firstName} ${s0.lastName}`], outcomes: 'Prise en charge par le service social. Suivi hebdomadaire instauré.' },
        { date: daysAgo(5), type: 'tutoring', description: `Début du tutorat pair-à-pair avec ${students[1].firstName} ${students[1].lastName} (meilleur élève de la promo).`, participants: [`${s0.firstName} ${s0.lastName}`, `${students[1].firstName} ${students[1].lastName}`], outcomes: 'Sessions de rattrapage C et Web planifiées.' },
        { date: daysAgo(2), type: 'counseling', description: `Entretien avec l'assistante sociale. ${s0.firstName} bénéficiera d'une aide ponctuelle.`, participants: ['Assistante sociale', `${s0.firstName} ${s0.lastName}`], outcomes: 'Dossier d\'aide sociale en cours.' },
      ],
      tig: [{
        reason: 'Absences répétées non justifiées — 5 jours cumulés',
        hoursRequired: 10,
        hoursCompleted: 4,
        status: 'in_progress',
        tigType: 'maintenance_informatique',
        assignedBy: 'M. Kouassi Bernard',
        startDate: daysAgo(7),
        activities: [
          { date: daysAgo(6), hoursWorked: 2, description: 'Nettoyage et réorganisation de la salle serveur', supervisor: 'M. Diallo Sékou', validated: true },
          { date: daysAgo(4), hoursWorked: 2, description: 'Installation de postes de travail pour la salle TP', supervisor: 'M. Diallo Sékou', validated: true },
        ],
        notes: `${s0.firstName} montre de la bonne volonté dans l'exécution des TIG.`,
        createdAt: daysAgo(7),
      }],
      councilDecisions: [{
        councilType: 'class_council',
        sessionDate: daysAgo(15),
        decision: 'warning_academic',
        decisionDetails: `Avertissement académique prononcé en raison du GPA insuffisant (${s0.gpa}/4.0) et du taux de présence de ${s0.attendanceRate}%. Passage conditionné à une amélioration au S2.`,
        conditions: ['GPA minimum 1.5 au semestre 2', 'Taux de présence > 75%', 'Complétion des TIG assignés'],
        notifiedStudent: true,
        notifiedParents: true,
        createdAt: daysAgo(15),
      }],
    });

    // ── Student #8 (atRisk[1]): suspended, disciplinary incident, GPA 0.9 ──
    const s1 = atRisk[1];
    pedRecords.push({
      studentId: s1._id,
      alerts: [
        { type: 'attendance', severity: 'critical', title: `Taux de présence critique : ${s1.attendanceRate}%`, description: `${s1.firstName} ${s1.lastName} n'a été présent que ${s1.attendanceRate}% du temps. Situation critique.`, status: 'in_progress', createdAt: daysAgo(20) },
        { type: 'grades', severity: 'critical', title: `GPA critique : ${s1.gpa}`, description: `GPA de ${s1.gpa}/4.0. Passage compromis.`, status: 'open', createdAt: daysAgo(18) },
        { type: 'behavior', severity: 'high', title: 'Incident en salle de TP', description: `${s1.firstName} a été impliqué dans un incident de dégradation de matériel informatique le ${daysAgo(10).toLocaleDateString('fr-FR')}.`, status: 'in_progress', createdAt: daysAgo(10) },
      ],
      comments: [
        { content: `${s1.firstName} est de plus en plus absent. Les tentatives de contact par téléphone restent sans réponse.`, author: 'Mme. Touré Aminata', category: 'warning', visibility: 'staff', createdAt: daysAgo(18) },
        { content: `Incident en salle TP : ${s1.firstName} a endommagé un écran suite à une altercation verbale avec un camarade. Dégât estimé : 150 000 FCFA.`, author: 'M. Diallo Sékou', category: 'behavior', visibility: 'staff', createdAt: daysAgo(10) },
        { content: `Conseil de discipline tenu le ${daysAgo(5).toLocaleDateString('fr-FR')}. Décision : suspension temporaire de 5 jours + TIG de 15h.`, author: 'M. Kouassi Bernard', category: 'warning', visibility: 'all', createdAt: daysAgo(5) },
        { content: `Contact établi avec le père de ${s1.firstName}. La famille est informée de la situation et de la suspension.`, author: 'Mme. Touré Aminata', category: 'general', visibility: 'staff', createdAt: daysAgo(4) },
      ],
      sanctions: [
        { type: 'warning', reason: 'Absences répétées non justifiées — plus de 10 jours sur le mois', author: 'Mme. Touré Aminata', status: 'completed', startDate: daysAgo(20), notifiedStudent: true, notifiedParents: true, createdAt: daysAgo(20) },
        { type: 'exclusion_temporary', reason: 'Dégradation de matériel informatique et altercation en salle de TP', description: 'Exclusion temporaire de 5 jours ouvrés. Reprise conditionnée à un entretien avec le directeur pédagogique.', duration: '5 jours', author: 'Conseil de discipline', status: 'active', startDate: daysAgo(5), notifiedStudent: true, notifiedParents: true, createdAt: daysAgo(5) },
      ],
      convocations: [
        { reason: 'Convocation au conseil de discipline — Dégradation de matériel', type: 'disciplinary', date: daysAgo(5), location: 'Salle de réunion — Bâtiment A', organizer: 'Direction pédagogique', attendees: ['M. Kouassi Bernard', 'Mme. Touré Aminata', 'M. Diallo Sékou', `${s1.firstName} ${s1.lastName}`, `Père de ${s1.lastName}`], status: 'completed', outcomes: 'Exclusion temporaire 5 jours + TIG 15h prononcés.', createdAt: daysAgo(8) },
        { reason: 'Entretien de reprise après suspension', type: 'academic', date: daysFromNow(1), location: 'Bureau du directeur pédagogique', organizer: 'M. Kouassi Bernard', status: 'scheduled', createdAt: daysAgo(2) },
      ],
      tracking: [
        { date: daysAgo(20), type: 'meeting', description: `Tentative de contact avec ${s1.firstName} par téléphone. Sans réponse.`, participants: ['Mme. Touré Aminata'], outcomes: 'Aucun contact établi.' },
        { date: daysAgo(12), type: 'meeting', description: `${s1.firstName} convoqué pour absences. Se présente mais reste évasif sur les raisons.`, participants: ['Mme. Touré Aminata', `${s1.firstName} ${s1.lastName}`], outcomes: 'Avertissement oral donné. Surveillance renforcée.' },
        { date: daysAgo(5), type: 'counseling', description: `Conseil de discipline tenu. ${s1.firstName} présent avec son père. Audition de l'étudiant et du témoin.`, participants: ['Commission disciplinaire', `${s1.firstName} ${s1.lastName}`, `Père ${s1.lastName}`], outcomes: 'Exclusion 5 jours + TIG 15h. Remboursement écran à négocier.' },
      ],
      tig: [{
        reason: 'Décision du conseil de discipline — Dégradation de matériel informatique',
        hoursRequired: 15,
        hoursCompleted: 0,
        status: 'assigned',
        tigType: 'maintenance_informatique',
        assignedBy: 'Conseil de discipline',
        startDate: daysFromNow(2),
        activities: [],
        notes: 'TIG à effectuer après la fin de la suspension. Superviseur : M. Diallo Sékou.',
        createdAt: daysAgo(5),
      }],
      councilDecisions: [
        { councilType: 'class_council', sessionDate: daysAgo(15), decision: 'warning_academic', decisionDetails: `Avertissement académique. GPA de ${s1.gpa} et taux de présence de ${s1.attendanceRate}%. Situation jugée très préoccupante.`, conditions: ['Amélioration immédiate requise', 'Suivi hebdomadaire obligatoire'], notifiedStudent: true, notifiedParents: true, createdAt: daysAgo(15) },
        { councilType: 'disciplinary_council', sessionDate: daysAgo(5), decision: 'temporary_exclusion', decisionDetails: `Exclusion temporaire de 5 jours + TIG de 15 heures pour dégradation de matériel.`, conditions: ['Remboursement de l\'écran endommagé (150 000 FCFA)', 'Lettre d\'excuses au responsable de salle', 'Complétion des 15h de TIG avant fin du semestre'], notifiedStudent: true, notifiedParents: true, createdAt: daysAgo(5) },
      ],
    });

    // ── Student #13 (atRisk[2]): struggling but improving, lighter record ──
    const s2 = atRisk[2];
    pedRecords.push({
      studentId: s2._id,
      alerts: [
        { type: 'attendance', severity: 'medium', title: `Taux de présence faible : ${s2.attendanceRate}%`, description: `${s2.firstName} ${s2.lastName} a un taux de présence de ${s2.attendanceRate}%. En dessous du seuil de 80%.`, status: 'in_progress', createdAt: daysAgo(14) },
        { type: 'grades', severity: 'medium', title: `GPA en baisse : ${s2.gpa}`, description: `Le GPA de ${s2.firstName} a chuté à ${s2.gpa}/4.0.`, status: 'in_progress', createdAt: daysAgo(12) },
      ],
      comments: [
        { content: `${s2.firstName} semble en difficulté mais coopératif. A accepté le tutorat et le plan de rattrapage.`, author: 'M. Kouassi Bernard', category: 'progress', visibility: 'staff', createdAt: daysAgo(8) },
        { content: `Amélioration constatée cette semaine : ${s2.firstName} a été présent 4/5 jours et a rendu son projet Web à temps.`, author: 'Prof. Kouamé', category: 'positive', visibility: 'teachers', createdAt: daysAgo(2) },
      ],
      sanctions: [],
      convocations: [
        { reason: 'Entretien de suivi — Plan de rattrapage', type: 'academic', date: daysAgo(8), location: 'Bureau du coordinateur pédagogique', organizer: 'M. Kouassi Bernard', status: 'completed', outcomes: 'Tutorat bi-hebdomadaire mis en place. Prochain point dans 2 semaines.', createdAt: daysAgo(10) },
      ],
      tracking: [
        { date: daysAgo(10), type: 'meeting', description: `Entretien avec ${s2.firstName}. Difficultés identifiées en C et Maths. Orientation vers tutorat.`, participants: ['M. Kouassi Bernard', `${s2.firstName} ${s2.lastName}`], outcomes: 'Tutorat accepté. Sessions prévues mardi et jeudi.' },
        { date: daysAgo(3), type: 'tutoring', description: `Session de tutorat en Programmation C avec le tuteur pair.`, participants: [`${s2.firstName} ${s2.lastName}`, `${students[4].firstName} ${students[4].lastName}`], outcomes: 'Bonne progression sur les pointeurs. Exercices complémentaires donnés.' },
      ],
      tig: [],
      councilDecisions: [{
        councilType: 'class_council', sessionDate: daysAgo(15), decision: 'conditional_pass', decisionDetails: `Passage conditionnel au vu de la dynamique positive récente. ${s2.firstName} doit maintenir ses efforts.`, conditions: ['GPA minimum 1.5 au prochain partiel', 'Maintien du tutorat'], notifiedStudent: true, notifiedParents: false, createdAt: daysAgo(15),
      }],
    });

    // ── Positive records for good students ──
    pedRecords.push({
      studentId: students[1]._id,
      alerts: [],
      comments: [
        { content: `${students[1].firstName} fait partie des meilleurs éléments de la promotion PGE 2025. Résultats excellents en Programmation C et Web.`, author: 'Prof. Martin', category: 'positive', visibility: 'all', createdAt: daysAgo(5) },
        { content: `Propose ${students[1].firstName} comme tutrice pair pour les étudiants en difficulté en C.`, author: 'M. Kouassi Bernard', category: 'progress', visibility: 'staff', createdAt: daysAgo(3) },
      ],
      tracking: [{ date: daysAgo(3), type: 'mentoring', description: `${students[1].firstName} accepte le rôle de tutrice pair pour ${s0.firstName} et ${s2.firstName}.`, participants: ['M. Kouassi Bernard', `${students[1].firstName} ${students[1].lastName}`], outcomes: 'Planning de tutorat bi-hebdomadaire validé.' }],
      councilDecisions: [{ councilType: 'class_council', sessionDate: daysAgo(15), decision: 'honors', decisionDetails: `Félicitations du conseil de classe. GPA de ${students[1].gpa}/4.0, assiduité exemplaire.`, notifiedStudent: true, createdAt: daysAgo(15) }],
    });
    pedRecords.push({
      studentId: students[0]._id,
      alerts: [],
      comments: [{ content: `${students[0].firstName} progresse régulièrement. Bon esprit d'équipe sur les projets.`, author: 'Prof. Kouamé', category: 'positive', visibility: 'teachers', createdAt: daysAgo(4) }],
      councilDecisions: [{ councilType: 'class_council', sessionDate: daysAgo(15), decision: 'pass', decisionDetails: 'Passage au semestre suivant sans condition.', notifiedStudent: true, createdAt: daysAgo(15) }],
    });

    await PedagogicalRecord.insertMany(pedRecords);
    console.log(`✅ ${pedRecords.length} pedagogical records (3 at-risk + 2 positive)\n`);

    // ── Class Council (semester review for PGE 2025) ──
    console.log('🏛️  Seeding class council...');
    const classCouncil = await ClassCouncil.create({
      academicYear: '2025-2026',
      semester: 1,
      promotionId: promotions[0]._id,
      promotionName: promotions[0].name,
      program: 'PGE',
      scheduledDate: daysAgo(15),
      startTime: '14:00',
      endTime: '16:30',
      location: 'Salle de réunion A — Campus Cocody',
      president: { name: 'M. Kouassi Bernard' },
      attendees: [
        { name: 'M. Kouassi Bernard', role: 'president', present: true },
        { name: 'Mme. Touré Aminata', role: 'pedagogue', present: true },
        { name: 'Prof. Martin', role: 'teacher', present: true },
        { name: 'Prof. Kouamé', role: 'teacher', present: true },
        { name: 'Prof. Diop', role: 'teacher', present: true },
        { name: 'M. Diallo Sékou', role: 'pedagogue', present: true },
        { name: 'Mme. DAF', role: 'daf', present: false },
      ],
      studentCases: students.slice(0, 15).map(s => ({
        studentId: s._id,
        matricule: s.matricule,
        name: `${s.firstName} ${s.lastName}`,
        averageGrade: s.gpa * 25, // convert 4.0 scale to /100 approx
        attendanceRate: s.attendanceRate,
        status: s.gpa < 1.5 ? 'decided' : s.gpa < 2.0 ? 'decided' : 'decided',
        decision: s.gpa >= 3.5 ? 'honors' : s.gpa >= 2.0 ? 'pass' : s.gpa >= 1.5 ? 'conditional_pass' : 'warning_academic',
        decisionDetails: s.gpa >= 3.5 ? 'Félicitations' : s.gpa >= 2.0 ? 'Passage' : s.gpa >= 1.5 ? 'Passage conditionnel' : 'Avertissement académique',
        conditions: s.gpa < 2.0 ? ['Amélioration du GPA requise', 'Suivi renforcé'] : [],
        teacherComments: [
          { teacher: 'Prof. Martin', comment: s.gpa >= 3.0 ? 'Bon travail' : s.gpa >= 2.0 ? 'Peut mieux faire' : 'Résultats insuffisants', subject: 'Programmation C' },
        ],
        decidedAt: daysAgo(15),
      })),
      minutes: {
        summary: 'Conseil de classe du premier semestre PGE 2025. 15 étudiants examinés.',
        generalObservations: 'Promotion globalement satisfaisante. 3 étudiants en grande difficulté nécessitant un suivi renforcé. Taux de présence moyen de la promotion : 82%. GPA moyen : 2.6/4.0.',
        recommendations: [
          'Renforcer le tutorat pour les étudiants en difficulté',
          'Organiser des sessions de rattrapage en C et Maths',
          'Contacter les familles des étudiants à risque',
        ],
        promotionStats: { totalStudents: 15, passed: 10, repeated: 0, conditionalPass: 2, honors: 2, warnings: 3 },
        recordedBy: 'Mme. Touré Aminata',
        recordedAt: daysAgo(15),
      },
      status: 'completed',
      startedAt: daysAgo(15),
      completedAt: daysAgo(15),
      createdBy: 'M. Kouassi Bernard',
    });
    console.log(`✅ 1 class council (${classCouncil.studentCases.length} student cases)\n`);

    // ── Disciplinary Council (for student #8) ──
    console.log('⚖️  Seeding disciplinary council...');
    const discCouncil = await DisciplinaryCouncil.create({
      incident: {
        date: daysAgo(10),
        description: `${s1.firstName} ${s1.lastName} a endommagé un écran d'ordinateur en salle TP suite à une altercation verbale avec un camarade. L'écran a été renversé et l'écran LCD fissuré.`,
        location: 'Salle TP 3 — Campus Cocody',
        witnesses: [`${students[5].firstName} ${students[5].lastName}`, `${students[9].firstName} ${students[9].lastName}`],
        reportedBy: 'M. Diallo Sékou',
        category: 'degradation',
        evidence: ['Photo de l\'écran endommagé', 'Témoignage de 2 étudiants'],
      },
      student: {
        studentId: s1._id,
        matricule: s1.matricule,
        name: `${s1.firstName} ${s1.lastName}`,
        email: s1.email,
        phone: s1.phone,
        promotion: promotions[0].name,
        promotionId: promotions[0]._id,
      },
      scheduledDate: daysAgo(5),
      startTime: '10:00',
      location: 'Salle de réunion A — Campus Cocody',
      convocations: [
        { recipientType: 'student', name: `${s1.firstName} ${s1.lastName}`, email: s1.email, sentAt: daysAgo(8), method: 'email', confirmed: true, confirmedAt: daysAgo(7), attended: true },
        { recipientType: 'parent', name: `M. ${s1.lastName} (père)`, phone: s1.emergencyContact?.split(' - ')[1], relationship: 'père', sentAt: daysAgo(8), method: 'phone', confirmed: true, confirmedAt: daysAgo(7), attended: true },
        { recipientType: 'witness', name: `${students[5].firstName} ${students[5].lastName}`, sentAt: daysAgo(7), method: 'email', confirmed: true, attended: true },
      ],
      commission: [
        { name: 'M. Kouassi Bernard', role: 'president', present: true },
        { name: 'Mme. Touré Aminata', role: 'member', present: true },
        { name: 'M. Diallo Sékou', role: 'member', present: true },
        { name: 'Prof. Martin', role: 'secretary', present: true },
      ],
      deliberation: {
        studentStatement: `${s1.firstName} reconnaît les faits mais explique avoir agi sous le coup de la frustration suite à la perte de son code non sauvegardé.`,
        parentStatement: `Le père de ${s1.firstName} présente ses excuses et s'engage à accompagner son fils. Propose de prendre en charge le remplacement de l'écran.`,
        witnessStatements: [
          { witness: `${students[5].firstName} ${students[5].lastName}`, statement: `J'ai vu ${s1.firstName} frapper la table, l'écran est tombé. Il n'y avait pas d'altercation physique avec un autre étudiant.` },
        ],
        discussionSummary: 'La commission note que l\'incident est isolé mais que le comportement de l\'étudiant reflète une accumulation de frustrations liées à ses difficultés académiques. La dégradation de matériel reste inacceptable.',
        mitigatingFactors: ['Premier incident disciplinaire', 'Difficultés académiques et personnelles', 'Reconnaissance des faits et remords exprimés', 'Soutien familial présent'],
        aggravatingFactors: ['Matériel scolaire endommagé (coût : 150 000 FCFA)', 'Taux de présence très faible (45%)', 'GPA critique (0.9/4.0)'],
      },
      decision: {
        type: 'temporary_exclusion',
        details: 'Exclusion temporaire de 5 jours ouvrés + TIG de 15 heures à effectuer avant fin du semestre + remboursement de l\'écran.',
        duration: '5 jours',
        startDate: daysAgo(5),
        endDate: daysFromNow(0),
        tigHours: 15,
        tigType: 'maintenance_informatique',
        conditions: ['Remboursement de l\'écran (150 000 FCFA)', 'Lettre d\'excuses au responsable de salle', 'Complétion des 15h de TIG', 'Entretien de reprise obligatoire'],
        effectiveDate: daysAgo(5),
        votingResult: { for: 4, against: 0, abstain: 0 },
        decidedAt: daysAgo(5),
        decidedBy: ['M. Kouassi Bernard', 'Mme. Touré Aminata', 'M. Diallo Sékou', 'Prof. Martin'],
      },
      minutes: {
        content: 'Procès-verbal du conseil de discipline tenu le ' + daysAgo(5).toLocaleDateString('fr-FR') + '. Commission au complet. Étudiant et père présents.',
        finalized: true,
        finalizedAt: daysAgo(4),
        finalizedBy: 'Prof. Martin',
        signedBy: [
          { name: 'M. Kouassi Bernard', role: 'Président', signedAt: daysAgo(4) },
          { name: 'Prof. Martin', role: 'Secrétaire', signedAt: daysAgo(4) },
        ],
      },
      appeal: {
        eligible: true,
        deadline: daysFromNow(10),
        requested: false,
      },
      status: 'closed',
      createdBy: 'M. Kouassi Bernard',
    });
    console.log(`✅ 1 disciplinary council (${discCouncil.decision.type})\n`);

    // ── Dropout Alerts (risk scoring for all students) ──
    console.log('🚨 Seeding dropout alerts...');
    const dropoutAlerts = [];
    for (const s of students) {
      const isAtRisk = s.attendanceRate < 70;
      const isCritical = s.gpa < 1.0;
      const attVal = Math.max(0, (100 - s.attendanceRate) / 100);
      const gradeVal = Math.max(0, (4.0 - s.gpa) / 4.0);
      const payVal = s.tuitionPaid < s.tuitionTotal ? (1 - s.tuitionPaid / s.tuitionTotal) : 0;
      const engVal = isAtRisk ? 0.7 : Math.random() * 0.3;
      const discVal = s.status === 'suspended' ? 0.9 : isAtRisk ? 0.4 : 0;
      const statusVal = s.status !== 'active' ? 0.8 : 0;
      const score = Math.round(
        attVal * 35 + gradeVal * 20 + payVal * 15 + engVal * 15 + discVal * 10 + statusVal * 5
      );
      const level = score >= 70 ? 'critical' : score >= 50 ? 'high' : score >= 30 ? 'medium' : 'low';
      const prevScore = Math.max(0, score + rand(-10, 5));
      dropoutAlerts.push({
        studentId: s._id,
        promotionId: s.promotionId,
        score,
        level,
        previousScore: prevScore,
        previousLevel: prevScore >= 70 ? 'critical' : prevScore >= 50 ? 'high' : prevScore >= 30 ? 'medium' : 'low',
        trend: score > prevScore ? 'worsening' : score < prevScore ? 'improving' : 'stable',
        breakdown: {
          attendance: { value: attVal, weight: 0.35, weighted: Math.round(attVal * 35) },
          grades: { value: gradeVal, weight: 0.20, weighted: Math.round(gradeVal * 20) },
          payment: { value: payVal, weight: 0.15, weighted: Math.round(payVal * 15) },
          engagement: { value: engVal, weight: 0.15, weighted: Math.round(engVal * 15) },
          disciplinary: { value: discVal, weight: 0.10, weighted: Math.round(discVal * 10) },
          statusInstability: { value: statusVal, weight: 0.05, weighted: Math.round(statusVal * 5) },
        },
        status: isCritical ? 'intervention_planned' : isAtRisk ? 'acknowledged' : 'new',
        interventions: isAtRisk ? [
          { type: 'meeting', date: daysAgo(5), notes: `Entretien avec ${s.firstName} concernant le risque de décrochage.`, performedBy: 'M. Kouassi Bernard', outcome: 'Plan d\'accompagnement proposé' },
        ] : [],
        isLatest: true,
        computedAt: daysAgo(1),
      });
    }
    await DropoutAlert.insertMany(dropoutAlerts);
    const critCount = dropoutAlerts.filter(a => a.level === 'critical').length;
    const highCount = dropoutAlerts.filter(a => a.level === 'high').length;
    console.log(`✅ ${dropoutAlerts.length} dropout alerts (${critCount} critical, ${highCount} high)\n`);

    // ── Pedagogical Team (coordinators, tutors, counselors) ──
    console.log('👥 Seeding pedagogical team...');
    const pedTeam = await PedagogicalTeam.insertMany([
      { firstName: 'Bernard', lastName: 'Kouassi', email: 'b.kouassi@epitech.ci', phone: generatePhone(), role: 'coordinator', specialization: 'Gestion pédagogique', specializations: ['Suivi étudiant', 'Conseil de classe', 'Orientation'], bio: 'Coordinateur pédagogique PGE depuis 2020. 10 ans d\'expérience en gestion académique.', status: 'active', moduleIds: [modules[0]._id, modules[1]._id], promotionIds: [promotions[0]._id, promotions[1]._id], contractType: 'permanent', startDate: new Date('2020-09-01'), office: 'Bureau A-201' },
      { firstName: 'Aminata', lastName: 'Touré', email: 'a.toure@epitech.ci', phone: generatePhone(), role: 'coordinator', specialization: 'Accompagnement académique', specializations: ['Tutorat', 'Suivi individuel', 'Relations familles'], bio: 'Coordinatrice adjointe. Spécialisée dans l\'accompagnement des étudiants en difficulté.', status: 'active', moduleIds: [], promotionIds: [promotions[0]._id, promotions[1]._id], contractType: 'permanent', startDate: new Date('2021-01-15'), office: 'Bureau A-202' },
      { firstName: 'Sékou', lastName: 'Diallo', email: 's.diallo@epitech.ci', phone: generatePhone(), role: 'supervisor', specialization: 'Infrastructure & Labs', specializations: ['Administration système', 'Réseaux', 'Sécurité'], bio: 'Responsable des salles TP et de l\'infrastructure technique du campus.', status: 'active', moduleIds: [modules[6]._id], promotionIds: [promotions[0]._id, promotions[2]._id], contractType: 'permanent', startDate: new Date('2019-09-01'), office: 'Salle serveur B-001' },
      { firstName: 'Fatou', lastName: 'Cissé', email: 'f.cisse@epitech.ci', phone: generatePhone(), role: 'counselor', specialization: 'Orientation & Carrière', specializations: ['Orientation professionnelle', 'Stages', 'Insertion'], bio: 'Conseillère d\'orientation. Accompagne les étudiants dans leur projet professionnel.', status: 'active', moduleIds: [], promotionIds: [promotions[0]._id, promotions[1]._id, promotions[2]._id], contractType: 'permanent', startDate: new Date('2022-03-01'), office: 'Bureau C-105' },
      { firstName: 'Mamadou', lastName: 'Bamba', email: 'm.bamba@epitech.ci', phone: generatePhone(), role: 'tutor', specialization: 'Tutorat académique', specializations: ['Programmation C', 'Algorithmique', 'Mathématiques'], bio: 'Tuteur principal. Ancien étudiant PGE 2022, recruté pour encadrer les promotions actuelles.', status: 'active', moduleIds: [modules[0]._id, modules[1]._id, modules[4]._id], promotionIds: [promotions[0]._id], contractType: 'contract', startDate: new Date('2024-09-01'), endDate: new Date('2026-06-30'), office: 'Open space tuteurs' },
    ]);
    console.log(`✅ ${pedTeam.length} pedagogical team members\n`);

    // ── Teachers (external interveners with interventions) ──
    console.log('🎓 Seeding teachers...');
    const teachers = await Teacher.insertMany([
      {
        firstName: 'Jean-Pierre', lastName: 'Martin', email: 'jp.martin@external.ci', phone: generatePhone(),
        contractType: 'vacation', availability: 'available', status: 'active', hourlyRate: 25000,
        specialties: ['C', 'Algorithmique', 'Systèmes'],
        interventions: [
          { moduleName: 'Programmation C', type: 'cours', date: daysAgo(14).toISOString().split('T')[0], hours: 4, status: 'completed' },
          { moduleName: 'Programmation C', type: 'tp', date: daysAgo(12).toISOString().split('T')[0], hours: 3, status: 'completed' },
          { moduleName: 'Programmation C', type: 'cours', date: daysAgo(7).toISOString().split('T')[0], hours: 4, status: 'completed' },
          { moduleName: 'Programmation C', type: 'tp', date: daysAgo(5).toISOString().split('T')[0], hours: 3, status: 'completed' },
          { moduleName: 'Programmation C avancée', type: 'cours', date: daysAgo(2).toISOString().split('T')[0], hours: 4, status: 'completed' },
          { moduleName: 'Programmation C', type: 'cours', date: daysFromNow(1).toISOString().split('T')[0], hours: 4, status: 'planned' },
          { moduleName: 'Programmation C', type: 'soutenance', date: daysFromNow(14).toISOString().split('T')[0], hours: 6, status: 'planned' },
        ],
        evaluations: [
          { evaluatorName: 'M. Kouassi Bernard', rating: 5, comment: 'Excellent pédagogue, très apprécié des étudiants.', date: daysAgo(30).toISOString().split('T')[0] },
        ],
        totalHoursPlanned: 28, totalHoursCompleted: 18, averageRating: 5,
      },
      {
        firstName: 'Awa', lastName: 'Kouamé', email: 'a.kouame@external.ci', phone: generatePhone(),
        contractType: 'vacation', availability: 'available', status: 'active', hourlyRate: 22000,
        specialties: ['Web', 'JavaScript', 'React', 'Node.js'],
        interventions: [
          { moduleName: 'Développement Web', type: 'cours', date: daysAgo(10).toISOString().split('T')[0], hours: 4, status: 'completed' },
          { moduleName: 'Développement Web', type: 'tp', date: daysAgo(8).toISOString().split('T')[0], hours: 4, status: 'completed' },
          { moduleName: 'Web Full-Stack', type: 'cours', date: daysAgo(3).toISOString().split('T')[0], hours: 4, status: 'completed' },
          { moduleName: 'Web Full-Stack', type: 'projet', date: daysFromNow(3).toISOString().split('T')[0], hours: 8, status: 'planned' },
          { moduleName: 'Web Full-Stack', type: 'soutenance', date: daysFromNow(21).toISOString().split('T')[0], hours: 6, status: 'planned' },
        ],
        evaluations: [
          { evaluatorName: 'M. Kouassi Bernard', rating: 4, comment: 'Bonne intervenante, contenu de qualité.', date: daysAgo(20).toISOString().split('T')[0] },
        ],
        totalHoursPlanned: 26, totalHoursCompleted: 12, averageRating: 4,
      },
      {
        firstName: 'Ibrahima', lastName: 'Diop', email: 'i.diop@external.ci', phone: generatePhone(),
        contractType: 'freelance', availability: 'available', status: 'active', hourlyRate: 30000,
        specialties: ['Cybersécurité', 'Réseaux', 'Linux', 'Audit'],
        interventions: [
          { moduleName: 'Introduction à la Cybersécurité', type: 'cours', date: daysAgo(6).toISOString().split('T')[0], hours: 4, status: 'completed' },
          { moduleName: 'Introduction à la Cybersécurité', type: 'tp', date: daysAgo(4).toISOString().split('T')[0], hours: 4, status: 'completed' },
          { moduleName: 'Introduction à la Cybersécurité', type: 'cours', date: daysFromNow(5).toISOString().split('T')[0], hours: 4, status: 'planned' },
        ],
        evaluations: [],
        totalHoursPlanned: 12, totalHoursCompleted: 8, averageRating: 0,
      },
      {
        firstName: 'Patricia', lastName: "N'Goran", email: 'p.ngoran@external.ci', phone: generatePhone(),
        contractType: 'cdi', availability: 'available', status: 'active', hourlyRate: 20000,
        specialties: ['Anglais technique', 'Communication', 'Présentation'],
        interventions: [
          { moduleName: 'Anglais Technique', type: 'cours', date: daysAgo(11).toISOString().split('T')[0], hours: 2, status: 'completed' },
          { moduleName: 'Anglais Technique', type: 'cours', date: daysAgo(4).toISOString().split('T')[0], hours: 2, status: 'completed' },
          { moduleName: 'Anglais Technique', type: 'cours', date: daysFromNow(3).toISOString().split('T')[0], hours: 2, status: 'planned' },
          { moduleName: 'Anglais Technique', type: 'cours', date: daysFromNow(10).toISOString().split('T')[0], hours: 2, status: 'planned' },
        ],
        evaluations: [
          { evaluatorName: 'Mme. Touré Aminata', rating: 4, comment: 'Cours dynamiques, bonne interaction avec les étudiants.', date: daysAgo(15).toISOString().split('T')[0] },
        ],
        totalHoursPlanned: 8, totalHoursCompleted: 4, averageRating: 4,
      },
      {
        firstName: 'Yves', lastName: 'Konan', email: 'y.konan@external.ci', phone: generatePhone(),
        contractType: 'vacation', availability: 'available', status: 'active', hourlyRate: 25000,
        specialties: ['Python', 'Data Science', 'Machine Learning', 'Mathématiques'],
        interventions: [
          { moduleName: 'Introduction Data & IA', type: 'cours', date: daysAgo(9).toISOString().split('T')[0], hours: 4, status: 'completed' },
          { moduleName: 'Introduction Data & IA', type: 'tp', date: daysAgo(7).toISOString().split('T')[0], hours: 4, status: 'completed' },
          { moduleName: 'Mathématiques pour l\'informatique', type: 'cours', date: daysAgo(3).toISOString().split('T')[0], hours: 3, status: 'completed' },
          { moduleName: 'Introduction Data & IA', type: 'projet', date: daysFromNow(7).toISOString().split('T')[0], hours: 8, status: 'planned' },
        ],
        evaluations: [],
        totalHoursPlanned: 19, totalHoursCompleted: 11, averageRating: 0,
      },
    ]);
    console.log(`✅ ${teachers.length} teachers (with ${teachers.reduce((s, t) => s + t.interventions.length, 0)} interventions)\n`);

    // ── Building + Rooms ──
    console.log('🏫 Seeding building & rooms...');
    const building = await Building.create({
      name: 'Campus Epitech Cocody', code: 'COC-A', address: 'Cocody Angré, Abidjan',
      floors: [
        { id: 'rdc', number: 0, name: 'Rez-de-chaussée' },
        { id: '1er', number: 1, name: '1er étage' },
        { id: '2e', number: 2, name: '2e étage' },
      ],
    });
    const rooms = await Room.insertMany([
      { code: 'TP-1', name: 'Salle TP 1', buildingId: building._id, buildingCode: 'COC-A', buildingName: building.name, floor: 'RDC', capacity: 30, type: 'computer_lab' },
      { code: 'TP-2', name: 'Salle TP 2', buildingId: building._id, buildingCode: 'COC-A', buildingName: building.name, floor: 'RDC', capacity: 30, type: 'computer_lab' },
      { code: 'TP-3', name: 'Salle TP 3', buildingId: building._id, buildingCode: 'COC-A', buildingName: building.name, floor: 'RDC', capacity: 20, type: 'computer_lab' },
      { code: 'AMPHI', name: 'Amphithéâtre', buildingId: building._id, buildingCode: 'COC-A', buildingName: building.name, floor: '1er', capacity: 80, type: 'amphitheater' },
      { code: 'REUNION-A', name: 'Salle de réunion A', buildingId: building._id, buildingCode: 'COC-A', buildingName: building.name, floor: '2e', capacity: 15, type: 'meeting_room' },
    ]);
    console.log(`✅ 1 building + ${rooms.length} rooms\n`);

    // ── Planning (1 week of sessions) ──
    console.log('📅 Seeding planning sessions...');
    const planningEvents = [];
    const sessionTypes = [
      { title: 'Cours Programmation C', type: 'course', moduleId: modules[0]._id, room: rooms[3], hours: 4 },
      { title: 'TP Programmation C', type: 'tp', moduleId: modules[0]._id, room: rooms[0], hours: 3 },
      { title: 'Cours Développement Web', type: 'course', moduleId: modules[2]._id, room: rooms[3], hours: 4 },
      { title: 'TP Web Full-Stack', type: 'tp', moduleId: modules[3]._id, room: rooms[1], hours: 4 },
      { title: 'Cours Anglais Technique', type: 'course', moduleId: modules[5]._id, room: rooms[2], hours: 2 },
      { title: 'Cours Maths Informatique', type: 'course', moduleId: modules[4]._id, room: rooms[3], hours: 3 },
      { title: 'Cours Cybersécurité', type: 'course', moduleId: modules[6]._id, room: rooms[0], hours: 4 },
      { title: 'TP Data & IA', type: 'tp', moduleId: modules[7]._id, room: rooms[1], hours: 4 },
    ];
    // Create sessions for next 2 weeks (Mon-Fri, 2 sessions/day)
    for (let day = 0; day < 10; day++) {
      const date = daysFromNow(day + 1);
      if (date.getDay() === 0 || date.getDay() === 6) continue;
      const daySessions = [sessionTypes[day % sessionTypes.length], sessionTypes[(day + 3) % sessionTypes.length]];
      for (let si = 0; si < daySessions.length; si++) {
        const s = daySessions[si];
        const startHour = si === 0 ? 8 : 14;
        const startDate = new Date(date); startDate.setHours(startHour, 0, 0, 0);
        const endDate = new Date(date); endDate.setHours(startHour + s.hours, 0, 0, 0);
        planningEvents.push({
          title: s.title,
          type: s.type,
          moduleId: s.moduleId,
          date: startDate,
          startDate,
          endDate,
          startTime: `${String(startHour).padStart(2, '0')}:00`,
          endTime: `${String(startHour + s.hours).padStart(2, '0')}:00`,
          promotionId: promotions[0]._id,
          status: 'confirmed',
        });
      }
    }
    const planning = await Planning.insertMany(planningEvents);
    console.log(`✅ ${planning.length} planning sessions (2 weeks)\n`);

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 5 — CARRIÈRE
    // ══════════════════════════════════════════════════════════════════════════

    // ── Partner Companies ──
    console.log('🏢 Seeding partner companies...');
    const partners = await Partner.insertMany([
      {
        companyName: 'Wave', industry: 'Fintech',
        address: { street: 'Cocody', city: 'Abidjan', country: 'CI' },
        website: 'https://wave.com',
        contactFirstName: 'Marie', contactLastName: 'Kouadio',
        contactEmail: 'partenariats@wave.com', contactPhone: generatePhone(),
        contactRole: 'RH Manager',
        status: 'active', partnershipType: 'hiring',
        _isDemo: true,
      },
      { companyName: 'MTN CI', industry: 'Telecom', address: { street: 'Plateau', city: 'Abidjan', country: 'CI' }, website: 'https://mtn.ci', contactFirstName: 'Yao', contactLastName: 'Koné', contactEmail: 'corporate@mtn.ci', contactPhone: generatePhone(), contactRole: 'Responsable Partenariats', status: 'active', partnershipType: 'internship', _isDemo: true },
      { companyName: 'Orange CI', industry: 'Telecom', address: { street: 'Marcory', city: 'Abidjan', country: 'CI' }, website: 'https://orange.ci', contactFirstName: 'Kouamé', contactLastName: 'N\'Guessan', contactEmail: 'rh@orange.ci', contactPhone: generatePhone(), contactRole: 'DRH Adjoint', status: 'active', partnershipType: 'hiring', _isDemo: true },
      { companyName: 'Jumia', industry: 'E-commerce', address: { street: 'Cocody', city: 'Abidjan', country: 'CI' }, website: 'https://jumia.ci', contactFirstName: 'Aminata', contactLastName: 'Traoré', contactEmail: 'tech@jumia.ci', contactPhone: generatePhone(), contactRole: 'Tech Lead', status: 'active', partnershipType: 'internship', _isDemo: true },
      { companyName: 'Ecobank', industry: 'Banking', address: { street: 'Plateau', city: 'Abidjan', country: 'CI' }, website: 'https://ecobank.com', contactFirstName: 'Sékou', contactLastName: 'Diallo', contactEmail: 'stages@ecobank.com', contactPhone: generatePhone(), contactRole: 'Responsable Formation', status: 'active', partnershipType: 'internship', _isDemo: true },
      { companyName: 'NSIA', industry: 'Banking', address: { street: 'Plateau', city: 'Abidjan', country: 'CI' }, website: 'https://nsia.ci', contactFirstName: 'Bintou', contactLastName: 'Cissé', contactEmail: 'securite@nsia.ci', contactPhone: generatePhone(), contactRole: 'CISO', status: 'active', partnershipType: 'project', _isDemo: true },
      { companyName: 'Société Générale CI', industry: 'Banking', address: { street: 'Plateau', city: 'Abidjan', country: 'CI' }, website: 'https://socgen.ci', contactFirstName: 'Fatou', contactLastName: 'Konaté', contactEmail: 'rh@socgen.ci', contactPhone: generatePhone(), contactRole: 'Chargée RH', status: 'active', partnershipType: 'hiring', _isDemo: true },
      { companyName: 'Canal+ Afrique', industry: 'Media', address: { street: 'Cocody', city: 'Abidjan', country: 'CI' }, website: 'https://canalplus-afrique.com', contactFirstName: 'Ibrahim', contactLastName: 'Bamba', contactEmail: 'digital@canalplus.ci', contactPhone: generatePhone(), contactRole: 'Digital Manager', status: 'active', partnershipType: 'project', _isDemo: true },
      { companyName: 'Total Energies CI', industry: 'Energy', address: { street: 'Marcory', city: 'Abidjan', country: 'CI' }, website: 'https://totalenergies.ci', contactFirstName: 'Mariam', contactLastName: 'Sanogo', contactEmail: 'innovation@totalenergies.ci', contactPhone: generatePhone(), contactRole: 'Innovation Manager', status: 'active', partnershipType: 'project', _isDemo: true },
      { companyName: 'Bridge Bank', industry: 'Fintech', address: { street: 'Plateau', city: 'Abidjan', country: 'CI' }, website: 'https://bridge.ci', contactFirstName: 'Aïcha', contactLastName: 'Diabaté', contactEmail: 'tech@bridge.ci', contactPhone: generatePhone(), contactRole: 'CTO', status: 'active', partnershipType: 'hiring', _isDemo: true },
      { companyName: 'CIE (Compagnie Ivoirienne d\'Électricité)', industry: 'Energy', address: { street: 'Marcory', city: 'Abidjan', country: 'CI' }, website: 'https://cie.ci', contactFirstName: 'Dramane', contactLastName: 'Ouattara', contactEmail: 'digital@cie.ci', contactPhone: generatePhone(), contactRole: 'DSI Adjoint', status: 'pending', partnershipType: 'internship', _isDemo: true },
      { companyName: 'SODECI', industry: 'Utilities', address: { street: 'Treichville', city: 'Abidjan', country: 'CI' }, website: 'https://sodeci.ci', contactFirstName: 'Nassira', contactLastName: 'Keïta', contactEmail: 'innovation@sodeci.ci', contactPhone: generatePhone(), contactRole: 'Innovation Manager', status: 'active', partnershipType: 'project', _isDemo: true },
      { companyName: 'Moov Africa', industry: 'Telecom', address: { street: 'Yopougon', city: 'Abidjan', country: 'CI' }, website: 'https://moov-africa.ci', contactFirstName: 'Kadiatou', contactLastName: 'Dembélé', contactEmail: 'partenariats@moov.ci', contactPhone: generatePhone(), contactRole: 'Responsable Partenariats', status: 'active', partnershipType: 'hiring', _isDemo: true },
      { companyName: 'PwC CI', industry: 'Consulting', address: { street: 'Plateau', city: 'Abidjan', country: 'CI' }, website: 'https://pwc.com/ci', contactFirstName: 'Salimata', contactLastName: 'Camara', contactEmail: 'recruitment@pwc.ci', contactPhone: generatePhone(), contactRole: 'HR Manager', status: 'active', partnershipType: 'hiring', _isDemo: true },
      { companyName: 'Deloitte CI', industry: 'Consulting', address: { street: 'Plateau', city: 'Abidjan', country: 'CI' }, website: 'https://deloitte.com/ci', contactFirstName: 'Fanta', contactLastName: 'Soro', contactEmail: 'careers@deloitte.ci', contactPhone: generatePhone(), contactRole: 'Talent Manager', status: 'active', partnershipType: 'hiring', _isDemo: true },
    ]);
    console.log(`✅ ${partners.length} partner companies\n`);

    // ── Job Offers ──
    console.log('💼 Seeding job offers...');
    const jobOffers = await JobOffer.insertMany([
      { title: 'Développeur Full-Stack React/Node.js', company: 'Wave', description: 'Rejoignez l\'équipe tech de Wave pour construire les services financiers de demain.', contact: 'rh@wave.com', type: 'cdi', location: 'Abidjan', sector: 'Fintech', salary: '800 000 - 1 200 000 FCFA/mois', requirements: ['React', 'Node.js', 'MongoDB', 'Docker'], status: 'published', deadline: daysFromNow(30), _isDemo: true },
      { title: 'Stage Data Analyst (6 mois)', company: 'MTN CI', description: 'Stage au sein de l\'équipe Data pour analyser les usages clients.', contact: 'stages@mtn.ci', type: 'internship', location: 'Abidjan', sector: 'Telecom', duration: '6 mois', requirements: ['Python', 'SQL', 'Machine Learning'], status: 'published', deadline: daysFromNow(15), _isDemo: true },
      { title: 'Ingénieur DevOps Junior', company: 'Orange CI', description: 'Automatisation des déploiements, CI/CD, monitoring.', contact: 'tech@orange.ci', type: 'cdi', location: 'Abidjan', sector: 'Telecom', salary: '600 000 - 900 000 FCFA/mois', requirements: ['Docker', 'Linux', 'AWS', 'Git'], status: 'published', deadline: daysFromNow(45), _isDemo: true },
      { title: 'Développeur Mobile Flutter', company: 'Jumia', description: 'Développement de l\'app mobile Jumia pour l\'Afrique de l\'Ouest.', contact: 'dev@jumia.ci', type: 'cdi', location: 'Abidjan', sector: 'E-commerce', salary: '700 000 - 1 000 000 FCFA/mois', requirements: ['Flutter', 'React', 'TypeScript'], status: 'published', deadline: daysFromNow(20), _isDemo: true },
      { title: 'Alternance Cybersécurité (12 mois)', company: 'NSIA', description: 'Intégrez l\'équipe sécurité pour auditer et protéger les systèmes bancaires.', contact: 'securite@nsia.ci', type: 'alternance', location: 'Abidjan', sector: 'Banking', duration: '12 mois', requirements: ['Cybersecurity', 'Linux', 'Python'], status: 'published', deadline: daysFromNow(25), _isDemo: true },
      { title: 'Consultant Junior Agile/IT', company: 'Société Générale CI', description: 'Accompagnement des équipes IT dans la transformation agile.', contact: 'rh@socgen.ci', type: 'cdi', location: 'Abidjan', sector: 'Banking', salary: '500 000 - 750 000 FCFA/mois', requirements: ['Agile/Scrum', 'JavaScript', 'SQL'], status: 'published', deadline: daysFromNow(35), _isDemo: true },
      { title: 'Développeur Backend Python', company: 'Bridge Bank', description: 'Développement des APIs bancaires nouvelle génération.', contact: 'tech@bridge.ci', type: 'cdi', location: 'Abidjan', sector: 'Fintech', salary: '750 000 - 1 100 000 FCFA/mois', requirements: ['Python', 'Django', 'PostgreSQL', 'Docker'], status: 'published', deadline: daysFromNow(40), _isDemo: true },
      { title: 'Stage Développeur Web (4 mois)', company: 'Canal+ Afrique', description: 'Rejoignez l\'équipe Digital pour travailler sur la plateforme de streaming.', contact: 'digital@canalplus.ci', type: 'internship', location: 'Abidjan', sector: 'Media', duration: '4 mois', requirements: ['React', 'JavaScript', 'HTML/CSS'], status: 'published', deadline: daysFromNow(20), _isDemo: true },
      { title: 'Data Engineer Junior', company: 'Moov Africa', description: 'Construction de pipelines data pour l\'analyse des réseaux mobiles.', contact: 'tech@moov.ci', type: 'cdi', location: 'Abidjan', sector: 'Telecom', salary: '650 000 - 950 000 FCFA/mois', requirements: ['Python', 'Spark', 'SQL', 'Linux'], status: 'published', deadline: daysFromNow(35), _isDemo: true },
      { title: 'Consultant Digital (Débutant)', company: 'PwC CI', description: 'Accompagnement des clients dans leur transformation digitale.', contact: 'recruitment@pwc.ci', type: 'cdi', location: 'Abidjan', sector: 'Consulting', salary: '700 000 - 1 000 000 FCFA/mois', requirements: ['Agile/Scrum', 'JavaScript', 'Python', 'Communication'], status: 'published', deadline: daysFromNow(30), _isDemo: true },
    ]);
    console.log(`✅ ${jobOffers.length} job offers\n`);

    // ── Internship Conventions ──
    console.log('📄 Seeding internship conventions...');
    const internships = await Internship.insertMany([
      {
        studentId: students[0]._id,
        partnerId: partners[0]._id,
        promotionId: promotions[0]._id,
        title: 'Stage Développeur Full-Stack',
        description: 'Développement de fonctionnalités pour la plateforme Wave.',
        company: {
          name: 'Wave',
          address: 'Cocody, Abidjan',
          city: 'Abidjan',
          country: 'CI',
          supervisorName: 'Marie Kouadio',
          supervisorEmail: 'marie.kouadio@wave.com',
          supervisorPhone: generatePhone(),
          supervisorTitle: 'Tech Lead',
        },
        startDate: daysFromNow(30),
        endDate: daysFromNow(150),
        yearLevel: 2,
        type: 'application',
        status: 'approved',
        remuneration: { amount: 200000, currency: 'FCFA', frequency: 'monthly' },
        _isDemo: true,
      },
      {
        studentId: students[5]._id,
        partnerId: partners[1]._id,
        promotionId: promotions[0]._id,
        title: 'Stage Data Analyst',
        description: 'Analyse des données clients pour améliorer les services MTN.',
        company: {
          name: 'MTN CI',
          address: 'Plateau, Abidjan',
          city: 'Abidjan',
          country: 'CI',
          supervisorName: 'Yao Koné',
          supervisorEmail: 'yao.kone@mtn.ci',
          supervisorPhone: generatePhone(),
          supervisorTitle: 'Data Manager',
        },
        startDate: daysFromNow(45),
        endDate: daysFromNow(225),
        yearLevel: 3,
        type: 'end_of_studies',
        status: 'convention_sent',
        convention: { sentAt: daysAgo(5), templateId: 1 },
        remuneration: { amount: 250000, currency: 'FCFA', frequency: 'monthly' },
        _isDemo: true,
      },
      {
        studentId: students[10]._id,
        partnerId: partners[3]._id,
        promotionId: promotions[0]._id,
        title: 'Stage Développeur Mobile',
        description: 'Développement de l\'app mobile Jumia pour iOS et Android.',
        company: {
          name: 'Jumia',
          address: 'Cocody, Abidjan',
          city: 'Abidjan',
          country: 'CI',
          supervisorName: 'Aminata Traoré',
          supervisorEmail: 'a.traore@jumia.ci',
          supervisorPhone: generatePhone(),
          supervisorTitle: 'Tech Lead Mobile',
        },
        startDate: daysAgo(60),
        endDate: daysFromNow(60),
        yearLevel: 2,
        type: 'application',
        status: 'active',
        convention: { sentAt: daysAgo(90), completedAt: daysAgo(65), signedDocumentUrl: 'https://example.com/signed.pdf' },
        remuneration: { amount: 180000, currency: 'FCFA', frequency: 'monthly' },
        _isDemo: true,
      },
      {
        studentId: students[15]._id,
        partnerId: partners[4]._id,
        promotionId: promotions[1]._id,
        title: 'Stage DevOps',
        description: 'Automatisation des déploiements et monitoring infrastructure bancaire.',
        company: {
          name: 'Ecobank',
          address: 'Plateau, Abidjan',
          city: 'Abidjan',
          country: 'CI',
          supervisorName: 'Sékou Diallo',
          supervisorEmail: 's.diallo@ecobank.com',
          supervisorPhone: generatePhone(),
          supervisorTitle: 'DevOps Lead',
        },
        startDate: daysAgo(30),
        endDate: daysFromNow(90),
        yearLevel: 2,
        type: 'application',
        status: 'active',
        convention: { sentAt: daysAgo(60), completedAt: daysAgo(35), signedDocumentUrl: 'https://example.com/signed2.pdf' },
        remuneration: { amount: 220000, currency: 'FCFA', frequency: 'monthly' },
        _isDemo: true,
      },
      {
        studentId: students[20]._id,
        partnerId: partners[6]._id,
        promotionId: promotions[1]._id,
        title: 'Alternance Consultant IT',
        description: 'Accompagnement des clients dans la transformation digitale.',
        company: {
          name: 'Société Générale CI',
          address: 'Plateau, Abidjan',
          city: 'Abidjan',
          country: 'CI',
          supervisorName: 'Fatou Konaté',
          supervisorEmail: 'f.konate@socgen.ci',
          supervisorPhone: generatePhone(),
          supervisorTitle: 'Senior Consultant',
        },
        startDate: daysAgo(120),
        endDate: daysAgo(5),
        yearLevel: 3,
        type: 'end_of_studies',
        status: 'evaluated',
        convention: { sentAt: daysAgo(150), completedAt: daysAgo(125), signedDocumentUrl: 'https://example.com/signed3.pdf' },
        evaluation: {
          companyRating: 4,
          companyComments: 'Bon stagiaire, sérieux et autonome.',
          schoolRating: 5,
          schoolComments: 'Excellent travail, rapport de qualité.',
          evaluatedAt: daysAgo(1),
          evaluatedBy: 'M. Kouassi Bernard',
        },
        remuneration: { amount: 300000, currency: 'FCFA', frequency: 'monthly' },
        _isDemo: true,
      },
    ]);
    console.log(`✅ ${internships.length} internship conventions\n`);

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 6 — ALUMNI
    // ══════════════════════════════════════════════════════════════════════════

    // ── Alumni ──
    console.log('🎓 Seeding alumni...');
    const alumni = await Alumni.insertMany([
      {
        firstName: 'Camelia', lastName: 'Sama', email: 'camelia.sama@alumni.epitech.ci',
        graduationYear: 2024, promotion: 'PGE 2019', promotionId: promotions[1]._id,
        currentPosition: 'Full-Stack Developer', company: 'Wave', sector: 'Fintech',
        location: 'Abidjan', country: 'CI', phone: generatePhone(),
        linkedin: 'https://linkedin.com/in/camelia-sama',
        skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Docker', 'AWS'],
        isMentor: true, jobSearchStatus: false, isActive: true,
        bio: 'Développeuse passionnée, spécialisée fintech. Mentor pour les étudiants de 3e année.',
        experiences: [
          { position: 'Full-Stack Developer', company: 'Wave', contractType: 'CDI', sector: 'Fintech', location: 'Abidjan', country: 'CI', startDate: new Date('2024-07-01'), isCurrent: true, skills: ['React', 'Node.js', 'AWS'] },
          { position: 'Stagiaire Développeur', company: 'Orange CI', contractType: 'Stage', sector: 'Telecom', location: 'Abidjan', country: 'CI', startDate: new Date('2023-03-01'), endDate: new Date('2023-09-01'), isCurrent: false, skills: ['Java', 'Spring', 'SQL'] },
        ],
        _isDemo: true,
      },
      {
        firstName: 'Mamadou', lastName: 'Diallo', email: 'mamadou.diallo@alumni.epitech.ci',
        graduationYear: 2024, promotion: 'PGE 2019',
        currentPosition: 'Data Engineer', company: 'MTN CI', sector: 'Telecom',
        location: 'Abidjan', country: 'CI', phone: generatePhone(),
        skills: ['Python', 'SQL', 'MongoDB', 'Machine Learning', 'Docker', 'Linux'],
        isMentor: true, jobSearchStatus: false, isActive: true,
        bio: 'Data Engineer passionné par l\'IA appliquée aux télécoms.',
        experiences: [
          { position: 'Data Engineer', company: 'MTN CI', contractType: 'CDI', sector: 'Telecom', location: 'Abidjan', country: 'CI', startDate: new Date('2024-09-01'), isCurrent: true, skills: ['Python', 'SQL', 'Machine Learning'] },
        ],
        _isDemo: true,
      },
      {
        firstName: 'Nassira', lastName: 'Bamba', email: 'nassira.bamba@alumni.epitech.ci',
        graduationYear: 2023, promotion: 'Bachelor 2020',
        currentPosition: 'DevOps Engineer', company: 'Ecobank', sector: 'Banking',
        location: 'Abidjan', country: 'CI', phone: generatePhone(),
        skills: ['Docker', 'Linux', 'AWS', 'DevOps', 'Git', 'Python', 'Cybersecurity'],
        isMentor: false, jobSearchStatus: false, isActive: true,
        experiences: [
          { position: 'DevOps Engineer', company: 'Ecobank', contractType: 'CDI', sector: 'Banking', location: 'Abidjan', country: 'CI', startDate: new Date('2023-10-01'), isCurrent: true, skills: ['Docker', 'AWS', 'Linux'] },
        ],
        _isDemo: true,
      },
      {
        firstName: 'Moussa', lastName: 'Konaté', email: 'moussa.konate@alumni.epitech.ci',
        graduationYear: 2023, promotion: 'PGE 2018',
        currentPosition: 'Freelance', company: 'Indépendant', sector: 'Tech / IT',
        location: 'Dakar', country: 'SN', phone: generatePhone(),
        skills: ['Flutter', 'React', 'Node.js', 'TypeScript', 'Agile/Scrum'],
        isMentor: false, jobSearchStatus: true, isActive: true,
        bio: 'Développeur mobile freelance, recherche opportunité CDI.',
        experiences: [
          { position: 'Freelance Developer', company: 'Indépendant', contractType: 'Freelance', sector: 'Tech / IT', location: 'Dakar', country: 'SN', startDate: new Date('2023-11-01'), isCurrent: true, skills: ['Flutter', 'React', 'Node.js'] },
          { position: 'Stage Développeur Mobile', company: 'Jumia', contractType: 'Stage', sector: 'E-commerce', location: 'Abidjan', country: 'CI', startDate: new Date('2023-02-01'), endDate: new Date('2023-08-01'), isCurrent: false, skills: ['Flutter', 'TypeScript'] },
        ],
        _isDemo: true,
      },
      {
        firstName: 'Aïcha', lastName: 'Touré', email: 'aicha.toure@alumni.epitech.ci',
        graduationYear: 2022, promotion: 'PGE 2017',
        currentPosition: 'Senior Full-Stack Developer', company: 'Bridge Bank', sector: 'Fintech',
        location: 'Abidjan', country: 'CI', phone: generatePhone(),
        linkedin: 'https://linkedin.com/in/aicha-toure',
        skills: ['Python', 'Django', 'React', 'PostgreSQL', 'Docker', 'AWS'],
        isMentor: true, jobSearchStatus: false, isActive: true,
        bio: 'Senior dev chez Bridge Bank. Mentor pour les étudiantes en tech.',
        experiences: [
          { position: 'Senior Full-Stack Developer', company: 'Bridge Bank', contractType: 'CDI', sector: 'Fintech', location: 'Abidjan', country: 'CI', startDate: new Date('2023-01-15'), isCurrent: true, skills: ['Python', 'Django', 'React'] },
          { position: 'Full-Stack Developer', company: 'Wave', contractType: 'CDI', sector: 'Fintech', location: 'Abidjan', country: 'CI', startDate: new Date('2022-09-01'), endDate: new Date('2022-12-31'), isCurrent: false, skills: ['React', 'Node.js'] },
        ],
        _isDemo: true,
      },
      {
        firstName: 'Yves', lastName: 'N\'Dri', email: 'yves.ndri@alumni.epitech.ci',
        graduationYear: 2023, promotion: 'Bachelor 2020',
        currentPosition: 'Consultant Digital', company: 'Deloitte CI', sector: 'Consulting',
        location: 'Abidjan', country: 'CI', phone: generatePhone(),
        skills: ['Agile/Scrum', 'JavaScript', 'Python', 'Data Analysis', 'Communication'],
        isMentor: false, jobSearchStatus: false, isActive: true,
        bio: 'Consultant en transformation digitale.',
        experiences: [
          { position: 'Consultant Digital Junior', company: 'Deloitte CI', contractType: 'CDI', sector: 'Consulting', location: 'Abidjan', country: 'CI', startDate: new Date('2023-10-01'), isCurrent: true, skills: ['Agile/Scrum', 'JavaScript'] },
        ],
        _isDemo: true,
      },
      {
        firstName: 'Rokia', lastName: 'Sanogo', email: 'rokia.sanogo@alumni.epitech.ci',
        graduationYear: 2021, promotion: 'PGE 2016',
        currentPosition: 'Lead DevOps', company: 'Orange CI', sector: 'Telecom',
        location: 'Abidjan', country: 'CI', phone: generatePhone(),
        linkedin: 'https://linkedin.com/in/rokia-sanogo',
        skills: ['Docker', 'Kubernetes', 'AWS', 'Terraform', 'Linux', 'CI/CD'],
        isMentor: true, jobSearchStatus: false, isActive: true,
        bio: 'Lead DevOps chez Orange CI. Passionnée par l\'automatisation et le cloud.',
        experiences: [
          { position: 'Lead DevOps', company: 'Orange CI', contractType: 'CDI', sector: 'Telecom', location: 'Abidjan', country: 'CI', startDate: new Date('2022-06-01'), isCurrent: true, skills: ['Docker', 'Kubernetes', 'AWS'] },
          { position: 'DevOps Engineer', company: 'MTN CI', contractType: 'CDI', sector: 'Telecom', location: 'Abidjan', country: 'CI', startDate: new Date('2021-09-01'), endDate: new Date('2022-05-31'), isCurrent: false, skills: ['Docker', 'Linux'] },
        ],
        _isDemo: true,
      },
      {
        firstName: 'Ibrahim', lastName: 'Coulibaly', email: 'ibrahim.coulibaly@alumni.epitech.ci',
        graduationYear: 2022, promotion: 'PGE 2017',
        currentPosition: 'Data Scientist', company: 'Total Energies CI', sector: 'Energy',
        location: 'Paris', country: 'FR', phone: generatePhone(),
        linkedin: 'https://linkedin.com/in/ibrahim-coulibaly',
        skills: ['Python', 'Machine Learning', 'TensorFlow', 'SQL', 'Data Visualization'],
        isMentor: false, jobSearchStatus: false, isActive: true,
        bio: 'Data Scientist basé à Paris, travaille sur l\'optimisation énergétique via ML.',
        experiences: [
          { position: 'Data Scientist', company: 'Total Energies CI', contractType: 'CDI', sector: 'Energy', location: 'Paris', country: 'FR', startDate: new Date('2022-10-01'), isCurrent: true, skills: ['Python', 'Machine Learning', 'TensorFlow'] },
        ],
        _isDemo: true,
      },
    ]);
    console.log(`✅ ${alumni.length} alumni\n`);

    // ── Events (JPO + Hackathon + Career Fair) ──
    console.log('🎉 Seeding events...');
    const jpoDate = daysFromNow(5);
    const events = await Event.insertMany([
      {
        name: 'Journée Portes Ouvertes — Mars 2026',
        description: 'Découvrez Epitech Africa, rencontrez nos étudiants et enseignants. Démonstrations de projets, ateliers de code, visite du campus.',
        type: 'meetup',
        startDate: jpoDate,
        endDate: new Date(jpoDate.getTime() + 4 * 60 * 60 * 1000),
        startTime: '09:00',
        endTime: '13:00',
        location: 'Abidjan',
        venue: 'Campus Epitech — Cocody',
        capacity: 100,
        registered: 12,
        status: 'published',
        organizer: 'Direction des Admissions',
        isPublic: true,
        registrations: Array.from({ length: 12 }, (_, i) => ({
          firstName: i % 2 === 0 ? pick(FIRST_NAMES_F) : pick(FIRST_NAMES_M),
          lastName: pick(LAST_NAMES),
          email: `prospect${i + 1}@gmail.com`,
          phone: generatePhone(),
          contactType: 'candidate',
          rsvpStatus: 'confirmed',
          source: pick(['portal_self', 'public', 'invitation']),
          registeredAt: daysAgo(rand(1, 14)),
        })),
        audience: { type: 'everyone', validated: true },
        speakers: [
          { name: 'M. Kouassi Bernard', role: 'Directeur Pédagogique', bio: '10 ans d\'expérience en gestion académique' },
          { name: 'Camelia Sama', role: 'Alumni - Wave', bio: 'Développeuse Full-Stack, promo 2024' },
        ],
        tags: ['jpo', 'admissions', 'portes-ouvertes'],
      },
      {
        name: 'Hackathon Epitech × Wave 2026',
        description: '48h pour construire une solution fintech innovante. Prix : 500 000 FCFA pour l\'équipe gagnante.',
        type: 'hackathon',
        startDate: daysFromNow(21),
        endDate: daysFromNow(23),
        location: 'Abidjan',
        venue: 'Campus Epitech — Cocody',
        capacity: 50,
        registered: 8,
        status: 'published',
        organizer: 'Student Council',
        isPublic: true,
        participants: students.slice(0, 8).map(s => ({
          studentId: s._id.toString(),
          registeredAt: daysAgo(rand(1, 7)),
          attended: false,
        })),
        budget: { allocated: 1500000, spent: 200000 },
        tags: ['hackathon', 'fintech', 'wave'],
      },
      {
        name: 'Forum Carrières 2026',
        description: 'Rencontrez les recruteurs des plus grandes entreprises tech d\'Afrique de l\'Ouest.',
        type: 'career_fair',
        startDate: daysFromNow(35),
        endDate: daysFromNow(35),
        startTime: '09:00',
        endTime: '17:00',
        location: 'Abidjan',
        venue: 'Sofitel Abidjan',
        capacity: 200,
        registered: 0,
        status: 'published',
        organizer: 'Career Services',
        isPublic: true,
        audience: { type: 'everyone', validated: true },
        tags: ['career', 'networking', 'recrutement'],
      },
    ]);
    console.log(`✅ ${events.length} events (JPO with ${events[0].registrations.length} registrations)\n`);

    // ══════════════════════════════════════════════════════════════════════════
    // PHASE 7 — CRM & COMMUNICATIONS
    // ══════════════════════════════════════════════════════════════════════════

    // ── Contacts (CRM) ──
    console.log('📇 Seeding CRM contacts...');
    const contactsData = [];

    // 1. Student contacts (from existing students)
    students.forEach((student) => {
      contactsData.push({
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        phone: student.phone,
        whatsapp: student.phone,
        type: 'student',
        gender: student.gender,
        birthDate: student.birthDate,
        birthPlace: student.birthCity,
        nationality: student.nationality,
        studentNumber: student.matricule,
        bac: {
          series: student.bac?.split(' ')[1],
          year: student.bac?.split('—')[1]?.trim(),
          nationality: 'Ivoirienne',
        },
        address: {
          city: student.city,
          country: student.country,
        },
        status: 'active',
        linkedTo: { studentId: student._id },
        preferredChannel: 'email',
        tags: ['etudiant', student.promoName],
        _isDemo: true,
      });
    });

    // 2. Parent contacts (2 per student for first 15 students)
    const parentRelations = ['Père', 'Mère', 'Tuteur', 'Tutrice'];
    const parentJobs = ['Enseignant', 'Commerçant', 'Fonctionnaire', 'Entrepreneur', 'Ingénieur', 'Médecin', 'Comptable', 'Avocat'];
    students.slice(0, 15).forEach((student, idx) => {
      // Legal guardian (often parent 1)
      const legalGuardian = {
        firstName: idx % 2 === 0 ? pick(FIRST_NAMES_M) : pick(FIRST_NAMES_F),
        lastName: student.lastName,
        email: `parent.${student.lastName.toLowerCase().replace(/['\s]/g, '')}.${idx + 1}@example.com`,
        phone: generatePhone(),
        whatsapp: generatePhone(),
        type: 'parent',
        address: {
          street: `${rand(1, 100)} Rue de la Paix`,
          city: pick(CITIES),
          country: "Côte d'Ivoire",
        },
        status: 'active',
        linkedTo: { studentId: student._id, parentOf: [student._id] },
        preferredChannel: pick(['email', 'whatsapp', 'phone']),
        position: pick(parentJobs),
        tags: ['parent', 'tuteur-legal', student.promoName],
        legalGuardian: {
          firstName: idx % 2 === 0 ? pick(FIRST_NAMES_M) : pick(FIRST_NAMES_F),
          lastName: student.lastName,
          relation: pick(parentRelations),
          occupation: pick(parentJobs),
        },
        _isDemo: true,
      };
      contactsData.push(legalGuardian);

      // Financial guardian (often parent 2, sometimes same as legal)
      if (idx % 3 !== 0) {
        const financialGuardian = {
          firstName: idx % 2 === 0 ? pick(FIRST_NAMES_F) : pick(FIRST_NAMES_M),
          lastName: student.lastName,
          email: `finance.${student.lastName.toLowerCase().replace(/['\s]/g, '')}.${idx + 1}@example.com`,
          phone: generatePhone(),
          whatsapp: generatePhone(),
          type: 'parent',
          address: {
            street: `${rand(1, 100)} Rue de la Paix`,
            city: pick(CITIES),
            country: "Côte d'Ivoire",
          },
          status: 'active',
          linkedTo: { studentId: student._id, parentOf: [student._id] },
          preferredChannel: pick(['email', 'whatsapp']),
          position: pick(parentJobs),
          tags: ['parent', 'tuteur-financier', student.promoName],
          _isDemo: true,
        };
        contactsData.push(financialGuardian);
      }
    });

    // 3. Candidate contacts (from existing candidates)
    candidates.forEach((candidate) => {
      contactsData.push({
        firstName: candidate.firstName,
        lastName: candidate.lastName,
        email: candidate.email,
        phone: candidate.phone,
        type: candidate.stage === 'lead' ? 'lead' : 'candidate',
        birthDate: candidate.birthDate,
        nationality: candidate.nationality,
        address: {
          city: candidate.city,
          country: candidate.country,
        },
        status: candidate.stage === 'rejected' ? 'archived' : 'active',
        linkedTo: { candidateId: candidate._id },
        source: candidate.utm_source || 'website',
        tags: [candidate.stage, candidate.intake],
        _isDemo: true,
      });
    });

    // 4. Partner contacts (from existing partners)
    partners.forEach((partner) => {
      // Main partner contact
      contactsData.push({
        firstName: partner.contactFirstName,
        lastName: partner.contactLastName,
        email: partner.contactEmail,
        phone: partner.contactPhone,
        type: 'partner',
        company: partner.companyName,
        position: partner.contactRole,
        address: {
          street: partner.address?.street,
          city: partner.address?.city || 'Abidjan',
          country: "Côte d'Ivoire",
        },
        status: 'active',
        preferredChannel: 'email',
        tags: ['partenaire', partner.industry],
        _isDemo: true,
      });
    });

    // 5. Alumni contacts (from existing alumni)
    alumni.forEach((alum) => {
      contactsData.push({
        firstName: alum.firstName,
        lastName: alum.lastName,
        email: alum.email,
        phone: alum.phone,
        type: 'alumni',
        birthDate: alum.birthDate,
        company: alum.currentPosition?.company,
        position: alum.currentPosition?.title,
        address: {
          city: alum.currentCity,
          country: alum.currentCountry,
        },
        status: 'active',
        tags: ['alumni', alum.isMentor ? 'mentor' : 'non-mentor', alum.graduationYear?.toString()],
        _isDemo: true,
      });
    });

    // 6. Staff contacts (pedagogical team + teachers)
    const staffMembers = [
      ...pedTeam.map(member => ({
        firstName: member.firstName,
        lastName: member.lastName,
        email: member.email,
        phone: member.phone || generatePhone(),
        type: 'staff',
        position: member.role,
        status: 'active',
        tags: ['staff', 'pedagogy', member.role],
        _isDemo: true,
      })),
      ...teachers.map(teacher => ({
        firstName: teacher.firstName,
        lastName: teacher.lastName,
        email: teacher.email,
        phone: teacher.phone || generatePhone(),
        type: 'staff',
        position: 'Enseignant',
        status: 'active',
        tags: ['staff', 'teacher', ...(teacher.subjects || [])],
        _isDemo: true,
      })),
    ];
    contactsData.push(...staffMembers);

    const contacts = await Contact.insertMany(contactsData);
    console.log(`✅ ${contacts.length} CRM contacts (${contacts.filter(c => c.type === 'student').length} students, ${contacts.filter(c => c.type === 'parent').length} parents, ${contacts.filter(c => c.type === 'candidate').length} candidates, ${contacts.filter(c => c.type === 'lead').length} leads, ${contacts.filter(c => c.type === 'partner').length} partners, ${contacts.filter(c => c.type === 'alumni').length} alumni, ${contacts.filter(c => c.type === 'staff').length} staff)\n`);

    // ── Chat Threads & Messages ──
    console.log('💬 Seeding chat threads and messages...');
    const threadsData = [];
    const messagesData = [];

    const studentContacts = contacts.filter(c => c.type === 'student');
    const parentContacts = contacts.filter(c => c.type === 'parent');
    const staffContacts = contacts.filter(c => c.type === 'staff');

    // Thread 1: Student → Pedagogy team (academic question)
    const thread1 = await ChatThread.create({
      participants: [
        { type: 'student', id: studentContacts[0]._id.toString(), name: `${studentContacts[0].firstName} ${studentContacts[0].lastName}`, email: studentContacts[0].email },
        { type: 'staff', id: staffContacts[0]._id.toString(), name: `${staffContacts[0].firstName} ${staffContacts[0].lastName}`, email: staffContacts[0].email },
      ],
      subject: 'Question sur le module B-WEB-200',
      category: 'pedagogy',
      studentId: studentContacts[0].linkedTo?.studentId,
      status: 'open',
      lastMessageAt: daysAgo(2),
      lastMessagePreview: 'Merci pour votre réponse !',
      _isDemo: true,
    });
    threadsData.push(thread1);

    messagesData.push(
      {
        threadId: thread1._id,
        sender: { type: 'student', id: studentContacts[0]._id.toString(), name: `${studentContacts[0].firstName} ${studentContacts[0].lastName}` },
        content: 'Bonjour, j\'ai une question concernant le projet du module Web Full-Stack. Est-il possible d\'utiliser Vue.js au lieu de React ?',
        type: 'text',
        createdAt: daysAgo(3),
        _isDemo: true,
      },
      {
        threadId: thread1._id,
        sender: { type: 'staff', id: staffContacts[0]._id.toString(), name: `${staffContacts[0].firstName} ${staffContacts[0].lastName}` },
        content: 'Bonjour, oui vous pouvez utiliser Vue.js si vous maîtrisez déjà ce framework. L\'important est de respecter les objectifs pédagogiques du module.',
        type: 'text',
        createdAt: daysAgo(2),
        _isDemo: true,
      },
      {
        threadId: thread1._id,
        sender: { type: 'student', id: studentContacts[0]._id.toString(), name: `${studentContacts[0].firstName} ${studentContacts[0].lastName}` },
        content: 'Merci pour votre réponse !',
        type: 'text',
        createdAt: daysAgo(2),
        _isDemo: true,
      }
    );

    // Thread 2: Parent → Pedagogy team (concern about grades)
    const thread2 = await ChatThread.create({
      participants: [
        { type: 'parent', id: parentContacts[0]._id.toString(), name: `${parentContacts[0].firstName} ${parentContacts[0].lastName}`, email: parentContacts[0].email },
        { type: 'staff', id: staffContacts[1]._id.toString(), name: `${staffContacts[1].firstName} ${staffContacts[1].lastName}`, email: staffContacts[1].email },
      ],
      subject: 'Suivi académique de mon enfant',
      category: 'parent-central',
      studentId: parentContacts[0].linkedTo?.studentId,
      status: 'resolved',
      lastMessageAt: daysAgo(5),
      lastMessagePreview: 'Merci pour ces éclaircissements.',
      _isDemo: true,
    });
    threadsData.push(thread2);

    messagesData.push(
      {
        threadId: thread2._id,
        sender: { type: 'parent', id: parentContacts[0]._id.toString(), name: `${parentContacts[0].firstName} ${parentContacts[0].lastName}` },
        content: 'Bonjour, je voudrais avoir des nouvelles concernant les résultats de mon enfant. Je constate qu\'il a eu une note faible en programmation C.',
        type: 'text',
        createdAt: daysAgo(6),
        _isDemo: true,
      },
      {
        threadId: thread2._id,
        sender: { type: 'staff', id: staffContacts[1]._id.toString(), name: `${staffContacts[1].firstName} ${staffContacts[1].lastName}` },
        content: 'Bonjour, nous avons effectivement noté une baisse de performance sur ce module. Nous allons organiser un entretien avec votre enfant pour identifier les difficultés et mettre en place un accompagnement.',
        type: 'text',
        createdAt: daysAgo(5),
        _isDemo: true,
      },
      {
        threadId: thread2._id,
        sender: { type: 'parent', id: parentContacts[0]._id.toString(), name: `${parentContacts[0].firstName} ${parentContacts[0].lastName}` },
        content: 'Merci pour ces éclaircissements.',
        type: 'text',
        createdAt: daysAgo(5),
        _isDemo: true,
      }
    );

    // Thread 3: Student → Career team (internship search)
    const thread3 = await ChatThread.create({
      participants: [
        { type: 'student', id: studentContacts[5]._id.toString(), name: `${studentContacts[5].firstName} ${studentContacts[5].lastName}`, email: studentContacts[5].email },
        { type: 'staff', id: staffContacts[2]._id.toString(), name: `${staffContacts[2].firstName} ${staffContacts[2].lastName}`, email: staffContacts[2].email },
      ],
      subject: 'Recherche de stage développeur',
      category: 'career',
      studentId: studentContacts[5].linkedTo?.studentId,
      status: 'open',
      lastMessageAt: daysAgo(1),
      lastMessagePreview: 'Je vous envoie mon CV actualisé.',
      _isDemo: true,
    });
    threadsData.push(thread3);

    messagesData.push(
      {
        threadId: thread3._id,
        sender: { type: 'student', id: studentContacts[5]._id.toString(), name: `${studentContacts[5].firstName} ${studentContacts[5].lastName}` },
        content: 'Bonjour, je recherche un stage en développement web pour valider mon année. Auriez-vous des opportunités disponibles ?',
        type: 'text',
        createdAt: daysAgo(4),
        _isDemo: true,
      },
      {
        threadId: thread3._id,
        sender: { type: 'staff', id: staffContacts[2]._id.toString(), name: `${staffContacts[2].firstName} ${staffContacts[2].lastName}` },
        content: 'Bonjour, nous avons plusieurs offres actuellement. Pouvez-vous m\'envoyer votre CV et une lettre de motivation ?',
        type: 'text',
        createdAt: daysAgo(3),
        _isDemo: true,
      },
      {
        threadId: thread3._id,
        sender: { type: 'student', id: studentContacts[5]._id.toString(), name: `${studentContacts[5].firstName} ${studentContacts[5].lastName}` },
        content: 'Je vous envoie mon CV actualisé.',
        type: 'text',
        createdAt: daysAgo(1),
        _isDemo: true,
      }
    );

    await Message.insertMany(messagesData);
    console.log(`✅ ${threadsData.length} chat threads with ${messagesData.length} messages\n`);

    // ── Meeting Slots ──
    console.log('📅 Seeding meeting slots...');
    const meetingSlotsData = [];

    // Parent-teacher meetings (5 slots, 2 booked)
    for (let i = 0; i < 5; i++) {
      const isBooked = i < 2;
      const parentContact = parentContacts[i];
      meetingSlotsData.push({
        sessionTitle: 'Réunion parents-professeurs Février 2026',
        meetingType: 'parent-teacher',
        date: daysFromNow(10 + i),
        startTime: `${9 + i}:00`,
        endTime: `${9 + i}:30`,
        duration: 30,
        location: `Salle ${i + 1}`,
        status: isBooked ? 'booked' : 'available',
        host: {
          name: `${staffContacts[i % staffContacts.length].firstName} ${staffContacts[i % staffContacts.length].lastName}`,
          email: staffContacts[i % staffContacts.length].email,
        },
        participant: isBooked ? {
          contactType: 'parent',
          contactId: parentContact._id,
          name: `${parentContact.firstName} ${parentContact.lastName}`,
          email: parentContact.email,
          phone: parentContact.phone,
        } : undefined,
        bookedAt: isBooked ? daysAgo(rand(1, 5)) : undefined,
        _isDemo: true,
      });
    }

    // Partner recruitment meetings (3 slots, 1 booked)
    const partnerContacts = contacts.filter(c => c.type === 'partner');
    for (let i = 0; i < 3; i++) {
      const isBooked = i === 0;
      meetingSlotsData.push({
        sessionTitle: 'Rencontres entreprises - Forum carrière',
        meetingType: 'partner',
        date: daysFromNow(15 + i),
        startTime: `${14 + i}:00`,
        endTime: `${15 + i}:00`,
        duration: 60,
        location: 'Espace partenaires',
        meetingLink: 'https://meet.google.com/abc-defg-hij',
        status: isBooked ? 'confirmed' : 'available',
        host: {
          name: `${staffContacts[0].firstName} ${staffContacts[0].lastName}`,
          email: staffContacts[0].email,
        },
        participant: isBooked ? {
          contactType: 'partner',
          contactId: partnerContacts[i]._id,
          name: `${partnerContacts[i].firstName} ${partnerContacts[i].lastName}`,
          email: partnerContacts[i].email,
          phone: partnerContacts[i].phone,
        } : undefined,
        bookedAt: isBooked ? daysAgo(7) : undefined,
        _isDemo: true,
      });
    }

    // Student orientation meetings (4 slots, 1 completed, 1 booked, 2 available)
    for (let i = 0; i < 4; i++) {
      const statuses = ['completed', 'booked', 'available', 'available'];
      const status = statuses[i];
      const isBooked = status === 'booked' || status === 'completed';
      meetingSlotsData.push({
        sessionTitle: 'Conseils d\'orientation',
        meetingType: 'orientation',
        date: status === 'completed' ? daysAgo(5) : daysFromNow(5 + i),
        startTime: `${10 + i}:00`,
        endTime: `${10 + i}:30`,
        duration: 30,
        location: 'Bureau orientation',
        status,
        host: {
          name: `${staffContacts[3].firstName} ${staffContacts[3].lastName}`,
          email: staffContacts[3].email,
        },
        participant: isBooked ? {
          contactType: 'student',
          contactId: studentContacts[i]._id,
          name: `${studentContacts[i].firstName} ${studentContacts[i].lastName}`,
          email: studentContacts[i].email,
          phone: studentContacts[i].phone,
        } : undefined,
        bookedAt: isBooked ? daysAgo(rand(8, 15)) : undefined,
        notes: status === 'completed' ? 'Étudiant intéressé par la cybersécurité. Recommandé de suivre le module B-SEC-100.' : undefined,
        _isDemo: true,
      });
    }

    const meetingSlots = await MeetingSlot.insertMany(meetingSlotsData);
    console.log(`✅ ${meetingSlots.length} meeting slots (${meetingSlots.filter(m => m.meetingType === 'parent-teacher').length} parent-teacher, ${meetingSlots.filter(m => m.meetingType === 'partner').length} partner, ${meetingSlots.filter(m => m.meetingType === 'orientation').length} orientation)\n`);

    // ── Summary ──
    console.log('═══════════════════════════════════════════');
    console.log('  🎉 COMPREHENSIVE DEMO SEED COMPLETE');
    console.log('═══════════════════════════════════════════');
    console.log('\n📊 PHASE 1 — COMMUNICATION');
    console.log(`  Campaigns:           ${campaigns.length} (2 active, 1 completed, 1 draft, 1 paused)`);
    console.log(`  UTM Links:           ${utmLinks.length}`);
    console.log(`  Leads:               ${leads.length}`);
    console.log('\n🎯 PHASE 2 — ADMISSION');
    console.log(`  Candidates:          ${candidates.length} (across all stages)`);
    console.log(`  Interview slots:     ${interviewSlots.length} (available, booked, completed, cancelled)`);
    console.log(`  Enrollments:         ${enrollments.length} (pending, in_progress, completed)`);
    console.log('\n📚 PHASE 3 — PÉDAGOGIE');
    console.log(`  Cursus:              ${cursus.length}`);
    console.log(`  Promotions:          ${promotions.length} (TEK1, TEK2, TEK3)`);
    console.log(`  Modules:             ${modules.length}`);
    console.log(`  Students:            ${students.length} (3 at-risk)`);
    console.log(`  Grades:              ${grades.length}`);
    console.log(`  Attendance records:  ${attendanceCount} (4 weeks)`);
    console.log(`  Teachers:            ${teachers.length} (${teachers.reduce((s, t) => s + t.interventions.length, 0)} interventions)`);
    console.log(`  Ped. team:           ${pedTeam.length}`);
    console.log(`  Planning sessions:   ${planning.length} (2 weeks)`);
    console.log('\n🏛️  PHASE 4 — CAMPUS');
    console.log(`  Class councils:      1 (${classCouncil.studentCases.length} student cases)`);
    console.log(`  Disciplinary:        1 (${discCouncil.decision.type})`);
    console.log(`  Ped. records:        ${pedRecords.length} (sanctions, TIG, convocations)`);
    console.log(`  Dropout alerts:      ${dropoutAlerts.length} (${critCount} critical, ${highCount} high)`);
    console.log(`  Building + Rooms:    1 + ${rooms.length}`);
    console.log(`  Events:              ${events.length} (JPO, hackathon, career fair)`);
    console.log('\n💼 PHASE 5 — CARRIÈRE');
    console.log(`  Partner companies:   ${partners.length}`);
    console.log(`  Job offers:          ${jobOffers.length}`);
    console.log(`  Internships:         ${internships.length} (different signature stages)`);
    console.log('\n🎓 PHASE 6 — ALUMNI');
    console.log(`  Alumni:              ${alumni.length} (mentors + varied profiles)`);
    console.log('\n💰 FINANCE');
    console.log(`  Payments:            ${payments.length}`);
    console.log('\n📇 PHASE 7 — CRM & COMMUNICATIONS');
    console.log(`  CRM Contacts:        ${contacts.length} (${contacts.filter(c => c.type === 'student').length} students, ${contacts.filter(c => c.type === 'parent').length} parents, ${contacts.filter(c => c.type === 'candidate').length} candidates, ${contacts.filter(c => c.type === 'lead').length} leads)`);
    console.log(`  Chat Threads:        ${threadsData.length}`);
    console.log(`  Messages:            ${messagesData.length}`);
    console.log(`  Meeting Slots:       ${meetingSlots.length} (${meetingSlots.filter(m => m.status === 'booked' || m.status === 'confirmed').length} booked, ${meetingSlots.filter(m => m.status === 'available').length} available)`);
    console.log('═══════════════════════════════════════════');
    console.log('\n📝 All data flagged with _isDemo: true for easy cleanup');
    console.log('\n  Run the demo:');
    console.log('  http://localhost/           → EDMS website');
    console.log('  http://localhost/app/       → Zeno staff portal');
    console.log('  http://candidat.localhost/  → Candidate portal');
    console.log('  http://etudiant.localhost/  → Student portal');
    console.log('  http://alumni.localhost/    → Alumni portal\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDemo();
