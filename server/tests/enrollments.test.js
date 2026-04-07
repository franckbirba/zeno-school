import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedCandidate, Enrollment, Candidate } from './helpers/seed.js';

const app = createApp();

async function seedEnrollment(overrides = {}) {
  const candidate = overrides.candidateId
    ? { _id: overrides.candidateId }
    : await seedCandidate({ stage: 'admitted' });
  return Enrollment.create({
    candidateId: candidate._id,
    cursusId: overrides.cursusId || new mongoose.Types.ObjectId(),
    status: 'in_progress',
    candidateSnapshot: {
      firstName: 'Test',
      lastName: 'Candidate',
      email: 'test@test.com',
    },
    ...overrides,
  });
}

describe('/api/enrollments', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/enrollments', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/enrollments');
      expect(res.status).toBe(401);
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .get('/api/enrollments')
        .set('Authorization', `Bearer ${tokens.student()}`);
      expect(res.status).toBe(403);
    });

    it('should return enrollments for admin', async () => {
      await seedEnrollment();
      const res = await request(app)
        .get('/api/enrollments')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toBeDefined();
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  // --- GET /:id ---
  describe('GET /api/enrollments/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/enrollments/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return enrollment by id for admin', async () => {
      const enrollment = await seedEnrollment();
      const res = await request(app)
        .get(`/api/enrollments/${enrollment._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toBeDefined();
    });
  });

  // --- POST / ---
  describe('POST /api/enrollments', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).post('/api/enrollments').send({});
      expect(res.status).toBe(401);
    });

    it('should return 400 when candidateId is missing', async () => {
      const res = await request(app)
        .post('/api/enrollments')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({});
      expect(res.status).toBe(400);
    });

    it('should return 404 for non-existent candidate', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post('/api/enrollments')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ candidateId: fakeId });
      expect(res.status).toBe(404);
    });
  });
});
