import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedInternship, seedStudent, seedPromotion } from './helpers/seed.js';
import Internship from '../src/models/Internship.js';

const app = createApp();

beforeEach(async () => {
  await seedTeams();
});

// ── CRUD ────────────────────────────────────────────────────────

describe('GET /api/internships', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/internships');
    expect(res.status).toBe(401);
  });

  it('should return paginated list for admin', async () => {
    await seedInternship();
    const res = await request(app)
      .get('/api/internships')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.data.length).toBe(1);
  });

  it('should filter by status', async () => {
    await seedInternship({ status: 'draft' });
    await seedInternship({ status: 'approved' });
    const res = await request(app)
      .get('/api/internships?status=approved')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.data.every(i => i.status === 'approved')).toBe(true);
  });

  it('should filter by yearLevel', async () => {
    await seedInternship({ yearLevel: 2, type: 'application' });
    const res = await request(app)
      .get('/api/internships?yearLevel=2')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.data.every(i => i.yearLevel === 2)).toBe(true);
  });
});

describe('GET /api/internships/:id', () => {
  it('should return internship detail', async () => {
    const internship = await seedInternship();
    const res = await request(app)
      .get(`/api/internships/${internship._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Stage Dev Full-Stack');
    expect(res.body.company.name).toBe('TechCorp CI');
  });

  it('should return 404 for non-existent', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .get(`/api/internships/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/internships', () => {
  it('should create an internship', async () => {
    const promo = await seedPromotion();
    const student = await seedStudent({ promotionId: promo._id.toString() });
    const res = await request(app)
      .post('/api/internships')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({
        studentId: student._id,
        promotionId: promo._id,
        title: 'Stage Cybersecurite',
        type: 'end_of_studies',
        yearLevel: 3,
        startDate: '2026-09-01',
        endDate: '2027-02-28',
        company: {
          name: 'SecureTech',
          supervisorName: 'Alice Martin',
          supervisorEmail: 'alice@securetech.ci',
        },
      });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Stage Cybersecurite');
    expect(res.body.status).toBe('draft');
    expect(res.body.yearLevel).toBe(3);
  });

  it('should auto-compute duration', async () => {
    const promo = await seedPromotion();
    const student = await seedStudent({ promotionId: promo._id.toString() });
    const res = await request(app)
      .post('/api/internships')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({
        studentId: student._id,
        promotionId: promo._id,
        title: 'Stage Court',
        type: 'observation',
        yearLevel: 1,
        startDate: '2026-06-01',
        endDate: '2026-07-27',
        company: { name: 'Corp', supervisorName: 'Bob', supervisorEmail: 'bob@corp.ci' },
      });
    expect(res.status).toBe(201);
    expect(res.body.duration).toBe(8); // 8 weeks
  });

  it('should reject without required fields', async () => {
    const res = await request(app)
      .post('/api/internships')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ title: 'Missing fields' });
    expect(res.status).toBe(400);
  });
});

describe('PUT /api/internships/:id', () => {
  it('should update a draft internship', async () => {
    const internship = await seedInternship();
    const res = await request(app)
      .put(`/api/internships/${internship._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ title: 'Updated Title' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated Title');
  });

  it('should reject update on non-draft internship', async () => {
    const internship = await seedInternship({ status: 'approved' });
    const res = await request(app)
      .put(`/api/internships/${internship._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ title: 'Should Fail' });
    expect(res.status).toBe(400);
  });
});

// ── STATE MACHINE ───────────────────────────────────────────────

describe('PATCH /api/internships/:id/status (state machine)', () => {
  it('should transition draft → submitted', async () => {
    const internship = await seedInternship({ status: 'draft' });
    const res = await request(app)
      .patch(`/api/internships/${internship._id}/status`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ status: 'submitted' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('submitted');
    expect(res.body.statusHistory.length).toBeGreaterThanOrEqual(1);
  });

  it('should transition submitted → school_review', async () => {
    const internship = await seedInternship({ status: 'submitted' });
    const res = await request(app)
      .patch(`/api/internships/${internship._id}/status`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ status: 'school_review' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('school_review');
  });

  it('should transition school_review → approved', async () => {
    const internship = await seedInternship({ status: 'school_review' });
    const res = await request(app)
      .patch(`/api/internships/${internship._id}/status`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ status: 'approved', reason: 'Dossier complet' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('approved');
  });

  it('should transition school_review → rejected', async () => {
    const internship = await seedInternship({ status: 'school_review' });
    const res = await request(app)
      .patch(`/api/internships/${internship._id}/status`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ status: 'rejected', reason: 'Entreprise non conforme' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('rejected');
  });

  it('should reject invalid transition draft → active', async () => {
    const internship = await seedInternship({ status: 'draft' });
    const res = await request(app)
      .patch(`/api/internships/${internship._id}/status`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ status: 'active' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Transition invalide/);
  });

  it('should reject invalid transition approved → evaluated', async () => {
    const internship = await seedInternship({ status: 'approved' });
    const res = await request(app)
      .patch(`/api/internships/${internship._id}/status`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ status: 'evaluated' });
    expect(res.status).toBe(400);
  });

  it('should allow cancellation from any non-terminal state', async () => {
    const internship = await seedInternship({ status: 'convention_sent' });
    const res = await request(app)
      .patch(`/api/internships/${internship._id}/status`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ status: 'cancelled', reason: 'Annulation entreprise' });
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
  });
});

// ── STATS & ALERTS ──────────────────────────────────────────────

describe('GET /api/internships/stats', () => {
  it('should return aggregated stats', async () => {
    await seedInternship({ status: 'draft' });
    await seedInternship({ status: 'active' });
    const res = await request(app)
      .get('/api/internships/stats')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.byStatus).toBeDefined();
    expect(Array.isArray(res.body.byStatus)).toBe(true);
  });
});

describe('GET /api/internships/alerts', () => {
  it('should return alerts', async () => {
    await seedInternship({ alertLevel: 'orange' });
    const res = await request(app)
      .get('/api/internships/alerts')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});

// ── DELETE ───────────────────────────────────────────────────────

describe('DELETE /api/internships/:id', () => {
  it('should delete a draft internship', async () => {
    const internship = await seedInternship({ status: 'draft' });
    const res = await request(app)
      .delete(`/api/internships/${internship._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    const found = await Internship.findById(internship._id);
    expect(found).toBeNull();
  });

  it('should reject deleting non-draft internship', async () => {
    const internship = await seedInternship({ status: 'approved' });
    const res = await request(app)
      .delete(`/api/internships/${internship._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(400);
  });
});
