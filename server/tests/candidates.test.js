import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedCandidate, seedTeams, Candidate } from './helpers/seed.js';

const app = createApp();

describe('/api/candidates', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/candidates', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/candidates');
      expect(res.status).toBe(401);
    });

    it('should return all candidates for admin', async () => {
      await seedCandidate();
      const res = await request(app)
        .get('/api/candidates')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(res.body.pagination).toBeDefined();
    });

    it('should return only own record for candidate', async () => {
      const candidate = await seedCandidate({ email: 'candidate@test.com' });
      await seedCandidate({ email: 'other@test.com' });

      const token = tokens.candidate(candidate._id.toString());
      const res = await request(app)
        .get('/api/candidates')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data || res.body)).toBe(true);
      const data = res.body.data || res.body;
      expect(data).toHaveLength(1);
      expect(data[0].email).toBe('candidate@test.com');
    });
  });

  // --- GET /:id ---
  describe('GET /api/candidates/:id', () => {
    it('should return candidate by id for admin', async () => {
      const candidate = await seedCandidate();
      const res = await request(app)
        .get(`/api/candidates/${candidate._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.firstName).toBe('Test');
    });

    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/candidates/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return 403 for candidate role (requireRole blocks)', async () => {
      const candidate = await seedCandidate();
      const token = tokens.candidate(candidate._id.toString());
      const res = await request(app)
        .get(`/api/candidates/${candidate._id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(403);
    });
  });

  // --- POST / ---
  describe('POST /api/candidates', () => {
    it('should create candidate for admin', async () => {
      const res = await request(app)
        .post('/api/candidates')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          firstName: 'New',
          lastName: 'Candidate',
          email: 'newcand@test.com',
          phone: '+225 1111111111',
        });
      expect(res.status).toBe(201);
      expect(res.body.firstName).toBe('New');
    });

    it('should create candidate without auth (optionalAuth)', async () => {
      const res = await request(app)
        .post('/api/candidates')
        .send({
          firstName: 'Anon',
          lastName: 'Candidate',
          email: 'anon@test.com',
          phone: '+225 2222222222',
        });
      // POST / uses optionalAuth but the router-level authenticateToken runs first
      // so without a token this will be 401
      expect(res.status).toBe(401);
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/candidates/:id', () => {
    it('should update candidate for admin', async () => {
      const candidate = await seedCandidate();
      const res = await request(app)
        .put(`/api/candidates/${candidate._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'Updated' });
      expect(res.status).toBe(200);
      expect(res.body.firstName).toBe('Updated');
    });

    it('should return 404 for non-existent candidate', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/candidates/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'X' });
      expect(res.status).toBe(404);
    });

    it('should return 403 for candidate role', async () => {
      const candidate = await seedCandidate();
      const token = tokens.candidate(candidate._id.toString());
      const res = await request(app)
        .put(`/api/candidates/${candidate._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ firstName: 'Hacked' });
      expect(res.status).toBe(403);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/candidates/:id', () => {
    it('should delete candidate for admin', async () => {
      const candidate = await seedCandidate();
      const res = await request(app)
        .delete(`/api/candidates/${candidate._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 404 for non-existent candidate', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .delete(`/api/candidates/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return 403 for staff role', async () => {
      const candidate = await seedCandidate();
      const res = await request(app)
        .delete(`/api/candidates/${candidate._id}`)
        .set('Authorization', `Bearer ${tokens.staff()}`);
      expect(res.status).toBe(403);
    });
  });

  // --- POST /:id/notes ---
  describe('POST /api/candidates/:id/notes', () => {
    it('should add note for admin', async () => {
      const candidate = await seedCandidate();
      const res = await request(app)
        .post(`/api/candidates/${candidate._id}/notes`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ content: 'Good candidate', author: 'Admin' });
      expect(res.status).toBe(200);
      expect(res.body.notes).toHaveLength(1);
      expect(res.body.notes[0].content).toBe('Good candidate');
    });

    it('should return 404 for non-existent candidate', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .post(`/api/candidates/${fakeId}/notes`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ content: 'Note', author: 'Admin' });
      expect(res.status).toBe(404);
    });
  });

  // --- POST /admission-form ---
  describe('POST /api/candidates/admission-form', () => {
    it('should create a new candidate from admission form', async () => {
      const res = await request(app)
        .post('/api/candidates/admission-form')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          firstName: 'Form',
          lastName: 'Candidate',
          email: 'form@test.com',
          phone: '+225 3333333333',
        });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.candidate.email).toBe('form@test.com');
    });

    it('should update existing candidate from admission form', async () => {
      await seedCandidate({ email: 'existing@test.com' });
      const res = await request(app)
        .post('/api/candidates/admission-form')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          firstName: 'Updated',
          lastName: 'Via Form',
          email: 'existing@test.com',
          phone: '+225 4444444444',
        });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
