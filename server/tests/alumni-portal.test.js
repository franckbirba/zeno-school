import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Alumni, JobOffer } from './helpers/seed.js';

const app = createApp();
let alumniId;

beforeEach(async () => {
  await seedTeams();
  const alumni = await Alumni.create({
    firstName: 'Marie',
    lastName: 'Alumni',
    email: 'alumni@test.com',
    graduationYear: 2024,
    skills: ['React', 'Node.js', 'MongoDB'],
    currentPosition: 'Full-Stack Developer',
    company: 'TechCorp',
    sector: 'Tech / Startups',
    location: 'Abidjan',
    country: 'CI',
    isMentor: false,
    jobSearchStatus: true,
    isActive: true,
  });
  alumniId = alumni._id.toString();
});

// ── Profile ────────────────────────────────────────────────────────────────────

describe('GET /api/alumni-portal/profile', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/alumni-portal/profile');
    expect(res.status).toBe(401);
  });

  it('should return 403 for non-alumni role', async () => {
    const res = await request(app)
      .get('/api/alumni-portal/profile')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(403);
  });

  it('should return own profile', async () => {
    const res = await request(app)
      .get('/api/alumni-portal/profile')
      .set('Authorization', `Bearer ${tokens.alumni(alumniId)}`);
    expect(res.status).toBe(200);
    expect(res.body.firstName).toBe('Marie');
    expect(res.body.skills).toContain('React');
  });
});

describe('PUT /api/alumni-portal/profile', () => {
  it('should update allowed fields', async () => {
    const res = await request(app)
      .put('/api/alumni-portal/profile')
      .set('Authorization', `Bearer ${tokens.alumni(alumniId)}`)
      .send({ currentPosition: 'Senior Dev', bio: 'Hello world', jobSearchStatus: false });

    expect(res.status).toBe(200);
    expect(res.body.currentPosition).toBe('Senior Dev');
    expect(res.body.bio).toBe('Hello world');
    expect(res.body.jobSearchStatus).toBe(false);
  });
});

// ── Matching Offers ────────────────────────────────────────────────────────────

describe('GET /api/alumni-portal/matching-offers', () => {
  it('should return matching published offers', async () => {
    await JobOffer.create([
      { title: 'React Dev', company: 'C1', description: 'd', contact: 'c', status: 'published', isActive: true, requirements: ['React', 'Node.js'] },
      { title: 'No Match', company: 'C2', description: 'd', contact: 'c', status: 'published', isActive: true, requirements: ['Rust', 'Go'] },
    ]);

    const res = await request(app)
      .get('/api/alumni-portal/matching-offers')
      .set('Authorization', `Bearer ${tokens.alumni(alumniId)}`);

    expect(res.status).toBe(200);
    expect(res.body.totalOffers).toBe(1);
    expect(res.body.offers[0].title).toBe('React Dev');
    expect(res.body.offers[0].matchScore).toBe(100);
  });
});

// ── Experiences ────────────────────────────────────────────────────────────────

describe('POST /api/alumni-portal/experiences', () => {
  it('should add an experience', async () => {
    const res = await request(app)
      .post('/api/alumni-portal/experiences')
      .set('Authorization', `Bearer ${tokens.alumni(alumniId)}`)
      .send({ position: 'CTO', company: 'StartupX', contractType: 'CDI', skills: ['Leadership'] });

    expect(res.status).toBe(201);
    expect(res.body.position).toBe('CTO');
  });
});

describe('PUT /api/alumni-portal/experiences/:expId', () => {
  it('should update an experience', async () => {
    const alumni = await Alumni.findById(alumniId);
    alumni.experiences.push({ position: 'Dev', company: 'Old', contractType: 'CDD' });
    await alumni.save();
    const expId = alumni.experiences[0]._id;

    const res = await request(app)
      .put(`/api/alumni-portal/experiences/${expId}`)
      .set('Authorization', `Bearer ${tokens.alumni(alumniId)}`)
      .send({ company: 'New Corp' });

    expect(res.status).toBe(200);
    expect(res.body.company).toBe('New Corp');
  });
});

describe('DELETE /api/alumni-portal/experiences/:expId', () => {
  it('should delete an experience', async () => {
    const alumni = await Alumni.findById(alumniId);
    alumni.experiences.push({ position: 'Temp', company: 'Gone', contractType: 'Stage' });
    await alumni.save();
    const expId = alumni.experiences[0]._id;

    const res = await request(app)
      .delete(`/api/alumni-portal/experiences/${expId}`)
      .set('Authorization', `Bearer ${tokens.alumni(alumniId)}`);

    expect(res.status).toBe(200);

    const updated = await Alumni.findById(alumniId);
    expect(updated.experiences).toHaveLength(0);
  });
});

// ── Network ────────────────────────────────────────────────────────────────────

describe('GET /api/alumni-portal/network', () => {
  it('should return other alumni (not self)', async () => {
    await Alumni.create({
      firstName: 'Jean', lastName: 'Mentor', email: 'jean@test.com',
      graduationYear: 2023, isActive: true, isMentor: true,
    });

    const res = await request(app)
      .get('/api/alumni-portal/network')
      .set('Authorization', `Bearer ${tokens.alumni(alumniId)}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].firstName).toBe('Jean');
  });

  it('should filter mentors only', async () => {
    await Alumni.create([
      { firstName: 'Mentor1', lastName: 'M', email: 'm1@test.com', graduationYear: 2023, isActive: true, isMentor: true },
      { firstName: 'NonMentor', lastName: 'N', email: 'n@test.com', graduationYear: 2023, isActive: true, isMentor: false },
    ]);

    const res = await request(app)
      .get('/api/alumni-portal/network?isMentor=true')
      .set('Authorization', `Bearer ${tokens.alumni(alumniId)}`);

    expect(res.status).toBe(200);
    expect(res.body.every(a => a.isMentor)).toBe(true);
  });
});

// ── Referral Stats ─────────────────────────────────────────────────────────────

describe('GET /api/alumni-portal/referral-stats', () => {
  it('should return referral code and counts', async () => {
    const res = await request(app)
      .get('/api/alumni-portal/referral-stats')
      .set('Authorization', `Bearer ${tokens.alumni(alumniId)}`);

    expect(res.status).toBe(200);
    expect(res.body.referralCode).toBeTruthy();
    expect(typeof res.body.totalReferred).toBe('number');
    expect(typeof res.body.totalEnrolled).toBe('number');
  });
});
