import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Partner, JobOffer, Alumni, Event, Student, Module, Grade, MeetingSlot } from './helpers/seed.js';

const app = createApp();

let partnerId;

beforeEach(async () => {
  await seedTeams();
  // Create a test partner
  const partner = await Partner.create({
    companyName: 'TestCorp',
    contactEmail: 'partner@company.com',
    contactFirstName: 'Jean',
    contactLastName: 'Dupont',
    partnershipType: 'hiring',
    status: 'active',
    password: 'hashed_password',
  });
  partnerId = partner._id.toString();
});

// ── Partner Portal Job Offers ──────────────────────────────────────────────────

describe('GET /api/partner-portal/job-offers', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/partner-portal/job-offers');
    expect(res.status).toBe(401);
  });

  it('should return 403 for non-partner role', async () => {
    const res = await request(app)
      .get('/api/partner-portal/job-offers')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(403);
  });

  it('should return empty array for new partner', async () => {
    const res = await request(app)
      .get('/api/partner-portal/job-offers')
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('should return only own offers', async () => {
    const otherId = new mongoose.Types.ObjectId();
    await JobOffer.create([
      { title: 'My Offer', company: 'TestCorp', description: 'desc', contact: 'c', partnerId },
      { title: 'Other Offer', company: 'Other', description: 'desc', contact: 'c', partnerId: otherId },
    ]);

    const res = await request(app)
      .get('/api/partner-portal/job-offers')
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe('My Offer');
  });
});

describe('POST /api/partner-portal/job-offers', () => {
  it('should create a job offer with status pending_review', async () => {
    const res = await request(app)
      .post('/api/partner-portal/job-offers')
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`)
      .send({ title: 'Dev Junior', description: 'React & Node', type: 'internship' });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Dev Junior');
    expect(res.body.status).toBe('pending_review');
    expect(res.body.partnerId).toBe(partnerId);
    expect(res.body.company).toBe('TestCorp');
    expect(res.body.isActive).toBe(false);
  });

  it('should reject without title', async () => {
    const res = await request(app)
      .post('/api/partner-portal/job-offers')
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`)
      .send({ description: 'missing title' });

    expect(res.status).toBe(400);
  });
});

describe('PUT /api/partner-portal/job-offers/:id', () => {
  it('should update own pending offer', async () => {
    const offer = await JobOffer.create({
      title: 'Original', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, status: 'pending_review',
    });

    const res = await request(app)
      .put(`/api/partner-portal/job-offers/${offer._id}`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`)
      .send({ title: 'Updated Title' });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated Title');
  });

  it('should reject edit on published offer', async () => {
    const offer = await JobOffer.create({
      title: 'Published', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, status: 'published',
    });

    const res = await request(app)
      .put(`/api/partner-portal/job-offers/${offer._id}`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`)
      .send({ title: 'Nope' });

    expect(res.status).toBe(403);
  });

  it('should re-submit rejected offer', async () => {
    const offer = await JobOffer.create({
      title: 'Rejected', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, status: 'rejected', reviewNotes: 'Too vague',
    });

    const res = await request(app)
      .put(`/api/partner-portal/job-offers/${offer._id}`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`)
      .send({ description: 'Much better description' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('pending_review');
    expect(res.body.reviewNotes).toBeNull();
  });

  it('should 404 for other partner offer', async () => {
    const otherId = new mongoose.Types.ObjectId();
    const offer = await JobOffer.create({
      title: 'Other', company: 'Other', description: 'desc', contact: 'c',
      partnerId: otherId, status: 'pending_review',
    });

    const res = await request(app)
      .put(`/api/partner-portal/job-offers/${offer._id}`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`)
      .send({ title: 'Hack' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/partner-portal/job-offers/:id', () => {
  it('should delete own pending offer', async () => {
    const offer = await JobOffer.create({
      title: 'ToDelete', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, status: 'pending_review',
    });

    const res = await request(app)
      .delete(`/api/partner-portal/job-offers/${offer._id}`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(200);
    const found = await JobOffer.findById(offer._id);
    expect(found).toBeNull();
  });

  it('should reject delete on published offer', async () => {
    const offer = await JobOffer.create({
      title: 'Published', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, status: 'published',
    });

    const res = await request(app)
      .delete(`/api/partner-portal/job-offers/${offer._id}`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(403);
  });
});

// ── Staff Review Workflow ──────────────────────────────────────────────────────

describe('POST /api/job-offers/:id/review', () => {
  it('should approve a pending_review offer', async () => {
    const offer = await JobOffer.create({
      title: 'ToApprove', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, status: 'pending_review',
    });

    const res = await request(app)
      .post(`/api/job-offers/${offer._id}/review`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ action: 'approve' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('published');
    expect(res.body.isActive).toBe(true);
    expect(res.body.reviewedBy).toBeTruthy();
    expect(res.body.reviewedAt).toBeTruthy();
  });

  it('should reject a pending_review offer with notes', async () => {
    const offer = await JobOffer.create({
      title: 'ToReject', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, status: 'pending_review',
    });

    const res = await request(app)
      .post(`/api/job-offers/${offer._id}/review`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ action: 'reject', notes: 'Description trop vague' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('rejected');
    expect(res.body.isActive).toBe(false);
    expect(res.body.reviewNotes).toBe('Description trop vague');
  });

  it('should reject review on already published offer', async () => {
    const offer = await JobOffer.create({
      title: 'AlreadyPublished', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, status: 'published', isActive: true,
    });

    const res = await request(app)
      .post(`/api/job-offers/${offer._id}/review`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ action: 'approve' });

    expect(res.status).toBe(400);
  });

  it('should reject invalid action', async () => {
    const offer = await JobOffer.create({
      title: 'Test', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, status: 'pending_review',
    });

    const res = await request(app)
      .post(`/api/job-offers/${offer._id}/review`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ action: 'invalidAction' });

    expect(res.status).toBe(400);
  });
});

// ── Alumni Matching ────────────────────────────────────────────────────────────

describe('GET /api/partner-portal/job-offers/:id/matches', () => {
  it('should return matching alumni based on requirements', async () => {
    const offer = await JobOffer.create({
      title: 'Full-Stack', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, requirements: ['React', 'Node.js', 'MongoDB'],
    });

    await Alumni.create([
      { firstName: 'Alice', lastName: 'Dev', email: 'alice@test.com', graduationYear: 2024, skills: ['React', 'Node.js', 'TypeScript'] },
      { firstName: 'Bob', lastName: 'Data', email: 'bob@test.com', graduationYear: 2023, skills: ['Python', 'SQL'] },
      { firstName: 'Charlie', lastName: 'Full', email: 'charlie@test.com', graduationYear: 2024, skills: ['React', 'Node.js', 'MongoDB'], jobSearchStatus: true },
    ]);

    const res = await request(app)
      .get(`/api/partner-portal/job-offers/${offer._id}/matches`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(200);
    expect(res.body.totalAlumni).toBe(2); // Alice and Charlie match, Bob doesn't
    expect(res.body.matches[0].matchScore).toBeGreaterThanOrEqual(res.body.matches[1].matchScore);
    // Charlie has 100% match (3/3), Alice has ~67% (2/3)
    expect(res.body.matches[0].firstName).toBe('Charlie');
    expect(res.body.matches[0].matchScore).toBe(100);
    expect(res.body.matches[0].matchedSkills).toHaveLength(3);
  });

  it('should return empty when no requirements', async () => {
    const offer = await JobOffer.create({
      title: 'No Reqs', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, requirements: [],
    });

    const res = await request(app)
      .get(`/api/partner-portal/job-offers/${offer._id}/matches`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(200);
    expect(res.body.matches).toEqual([]);
  });

  it('should match on experience skills too', async () => {
    const offer = await JobOffer.create({
      title: 'DevOps', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, requirements: ['Docker'],
    });

    await Alumni.create({
      firstName: 'Dana', lastName: 'Ops', email: 'dana@test.com', graduationYear: 2023,
      skills: ['Linux'],
      experiences: [{ position: 'DevOps', company: 'Corp', skills: ['Docker', 'Kubernetes'] }],
    });

    const res = await request(app)
      .get(`/api/partner-portal/job-offers/${offer._id}/matches`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(200);
    expect(res.body.totalAlumni).toBe(1);
    expect(res.body.matches[0].firstName).toBe('Dana');
    expect(res.body.matches[0].matchScore).toBe(100);
  });
});

// ── Events Registration + Check-in ────────────────────────────────────────────

async function seedEvent(overrides = {}) {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return Event.create({
    name: 'Job Fair 2026',
    type: 'career_fair',
    startDate: tomorrow,
    endDate: tomorrow,
    status: 'published',
    audience: { type: 'specific_types', contactTypes: ['partner'] },
    ...overrides,
  });
}

describe('GET /api/partner-portal/events', () => {
  it('should list events where partner is in audience', async () => {
    await seedEvent();
    await seedEvent({ name: 'Student Only', audience: { type: 'specific_types', contactTypes: ['student'] } });

    const res = await request(app)
      .get('/api/partner-portal/events')
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].name).toBe('Job Fair 2026');
  });
});

describe('POST /api/partner-portal/events/:id/register', () => {
  it('should register and return a QR code', async () => {
    const event = await seedEvent();

    const res = await request(app)
      .post(`/api/partner-portal/events/${event._id}/register`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.qrCode).toMatch(/^ZENO:EVT:.+:QR:.+$/);
    expect(res.body.rsvpStatus).toBe('registered');
  });

  it('should reject double registration', async () => {
    const event = await seedEvent();

    await request(app)
      .post(`/api/partner-portal/events/${event._id}/register`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    const res = await request(app)
      .post(`/api/partner-portal/events/${event._id}/register`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(400);
  });
});

describe('POST /api/partner-portal/events/:id/unregister', () => {
  it('should cancel registration', async () => {
    const event = await seedEvent();

    await request(app)
      .post(`/api/partner-portal/events/${event._id}/register`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    const res = await request(app)
      .post(`/api/partner-portal/events/${event._id}/unregister`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe('POST /api/events/:id/checkin/qr', () => {
  it('should check in via QR code', async () => {
    const event = await seedEvent();

    // Register partner to get QR
    const regRes = await request(app)
      .post(`/api/partner-portal/events/${event._id}/register`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    const { qrCode } = regRes.body;

    // Staff scans QR
    const res = await request(app)
      .post(`/api/events/${event._id}/checkin/qr`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ qrCode });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.alreadyCheckedIn).toBe(false);
    expect(res.body.firstName).toBeTruthy();
  });

  it('should flag already checked in', async () => {
    const event = await seedEvent();

    const regRes = await request(app)
      .post(`/api/partner-portal/events/${event._id}/register`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    const { qrCode } = regRes.body;

    // First scan
    await request(app)
      .post(`/api/events/${event._id}/checkin/qr`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ qrCode });

    // Second scan
    const res = await request(app)
      .post(`/api/events/${event._id}/checkin/qr`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ qrCode });

    expect(res.status).toBe(200);
    expect(res.body.alreadyCheckedIn).toBe(true);
  });

  it('should reject invalid QR', async () => {
    const event = await seedEvent();

    const res = await request(app)
      .post(`/api/events/${event._id}/checkin/qr`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ qrCode: 'ZENO:EVT:fake:QR:invalid' });

    expect(res.status).toBe(404);
  });
});

describe('POST /api/events/:id/checkin/manual', () => {
  it('should toggle attendance manually', async () => {
    const event = await seedEvent();

    // Register partner
    await request(app)
      .post(`/api/partner-portal/events/${event._id}/register`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    // Get check-in status to find registration ID
    const statusRes = await request(app)
      .get(`/api/events/${event._id}/checkin/status`)
      .set('Authorization', `Bearer ${tokens.admin()}`);

    const regId = statusRes.body.registrations[0]._id;

    // Mark as present manually
    const res = await request(app)
      .post(`/api/events/${event._id}/checkin/manual`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ registrationId: regId, attended: true });

    expect(res.status).toBe(200);
    expect(res.body.attended).toBe(true);

    // Toggle back to absent
    const res2 = await request(app)
      .post(`/api/events/${event._id}/checkin/manual`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ registrationId: regId, attended: false });

    expect(res2.status).toBe(200);
    expect(res2.body.attended).toBe(false);
  });
});

// ── Student Matching (computed skills from grades) ─────────────────────────────

describe('GET /api/partner-portal/job-offers/:id/student-matches', () => {
  it('should match students with computed skills', async () => {
    // Create a student open for internship with pre-computed skills
    await Student.create({
      matricule: 'STU001',
      firstName: 'Alice',
      lastName: 'Code',
      email: 'alice@student.test',
      phone: '0000000001',
      promotionId: 'promo1',
      promoName: 'Bachelor 2025',
      status: 'active',
      internshipSearchStatus: true,
      computedSkills: [
        { name: 'Programmation', source: 'module_category', score: 15, validated: true, moduleCount: 3 },
        { name: 'Developpement Web', source: 'module_category', score: 14, validated: true, moduleCount: 2 },
        { name: 'Algorithmique', source: 'competency', score: 16, validated: true, moduleCount: 1 },
      ],
      computedSkillsUpdatedAt: new Date(),
    });

    // Student not searching
    await Student.create({
      matricule: 'STU002',
      firstName: 'Bob',
      lastName: 'NoSearch',
      email: 'bob@student.test',
      phone: '0000000002',
      promotionId: 'promo1',
      status: 'active',
      internshipSearchStatus: false,
      computedSkills: [
        { name: 'Programmation', source: 'module_category', score: 18, validated: true, moduleCount: 5 },
      ],
      computedSkillsUpdatedAt: new Date(),
    });

    const offer = await JobOffer.create({
      title: 'Web Dev', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, requirements: ['Programmation', 'Developpement Web'],
    });

    const res = await request(app)
      .get(`/api/partner-portal/job-offers/${offer._id}/student-matches`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(200);
    expect(res.body.totalStudents).toBe(1); // Only Alice (Bob has internshipSearchStatus: false)
    expect(res.body.matches[0].firstName).toBe('Alice');
    expect(res.body.matches[0].matchScore).toBe(100);
    expect(res.body.matches[0].matchedSkills).toHaveLength(2);
    expect(res.body.matches[0].promoName).toBe('Bachelor 2025');
  });

  it('should return empty when no requirements', async () => {
    const offer = await JobOffer.create({
      title: 'No Reqs', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, requirements: [],
    });

    const res = await request(app)
      .get(`/api/partner-portal/job-offers/${offer._id}/student-matches`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(200);
    expect(res.body.matches).toEqual([]);
  });

  it('should not match students without internshipSearchStatus', async () => {
    await Student.create({
      matricule: 'STU003',
      firstName: 'Charlie',
      lastName: 'Hidden',
      email: 'charlie@student.test',
      phone: '0000000003',
      promotionId: 'promo1',
      status: 'active',
      internshipSearchStatus: false,
      computedSkills: [
        { name: 'Data', source: 'module_category', score: 17, validated: true, moduleCount: 4 },
      ],
      computedSkillsUpdatedAt: new Date(),
    });

    const offer = await JobOffer.create({
      title: 'Data Analyst', company: 'TestCorp', description: 'desc', contact: 'c',
      partnerId, requirements: ['Data'],
    });

    const res = await request(app)
      .get(`/api/partner-portal/job-offers/${offer._id}/student-matches`)
      .set('Authorization', `Bearer ${tokens.partner(partnerId)}`);

    expect(res.status).toBe(200);
    expect(res.body.totalStudents).toBe(0);
  });
});

// ── Partner Engagement Metrics (Marketing Dashboard) ───────────────────────────

describe('GET /api/tracking/partner-engagement', () => {
  it('should return aggregated partner engagement data', async () => {
    // Seed some data
    await JobOffer.create([
      { title: 'Offer1', company: 'TC', description: 'd', contact: 'c', partnerId, status: 'published', isActive: true },
      { title: 'Offer2', company: 'TC', description: 'd', contact: 'c', partnerId, status: 'pending_review' },
    ]);

    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const event = await Event.create({
      name: 'Test Event', type: 'career_fair', startDate: tomorrow, endDate: tomorrow, status: 'published',
      registrations: [{
        contactId: partnerId, contactType: 'partner', email: 'partner@company.com',
        firstName: 'Jean', lastName: 'Dupont', rsvpStatus: 'registered', attended: true,
        checkinMethod: 'qr_scan', checkedInAt: new Date(),
      }],
    });

    const res = await request(app)
      .get('/api/tracking/partner-engagement')
      .set('Authorization', `Bearer ${tokens.admin()}`);

    expect(res.status).toBe(200);
    expect(res.body.partners.total).toBeGreaterThanOrEqual(1);
    expect(res.body.partners.active).toBeGreaterThanOrEqual(1);
    expect(res.body.jobOffers.published).toBe(1);
    expect(res.body.jobOffers.pendingReview).toBe(1);
    expect(res.body.events.totalRegistrations).toBe(1);
    expect(res.body.events.totalAttended).toBe(1);
    expect(res.body.events.attendanceRate).toBe(100);
    expect(res.body.events.checkinMethods.qr_scan).toBe(1);
  });

  it('should return zeros when no partner data', async () => {
    // Clean state — no partner offers/events
    const res = await request(app)
      .get('/api/tracking/partner-engagement')
      .set('Authorization', `Bearer ${tokens.admin()}`);

    expect(res.status).toBe(200);
    expect(res.body.jobOffers.total).toBe(0);
    expect(res.body.events.totalRegistrations).toBe(0);
  });
});
