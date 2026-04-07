import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, PedagogicalTeam } from './helpers/seed.js';

const app = createApp();

async function seedMember(overrides = {}) {
  return PedagogicalTeam.create({
    firstName: 'Jane',
    lastName: 'Smith',
    email: overrides.email || `pedago-${Date.now()}@epitech.africa`,
    role: 'teacher',
    status: 'active',
    ...overrides,
  });
}

describe('/api/pedagogical-team', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/pedagogical-team', () => {
    it('should return 200 without auth (no auth middleware on this route)', async () => {
      await seedMember();
      const res = await request(app).get('/api/pedagogical-team');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should return members for admin', async () => {
      await seedMember();
      const res = await request(app)
        .get('/api/pedagogical-team')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(1);
    });
  });

  // --- GET /:id ---
  describe('GET /api/pedagogical-team/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/pedagogical-team/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return member by id', async () => {
      const member = await seedMember();
      const res = await request(app)
        .get(`/api/pedagogical-team/${member._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.firstName).toBe('Jane');
    });
  });

  // --- POST / ---
  describe('POST /api/pedagogical-team', () => {
    it('should return 201 without auth (no auth middleware on this route)', async () => {
      const res = await request(app)
        .post('/api/pedagogical-team')
        .send({
          firstName: 'NoAuth',
          lastName: 'Member',
          email: 'noauth-member@epitech.africa',
          role: 'tutor',
        });
      expect(res.status).toBe(201);
    });

    it('should create member for admin', async () => {
      const res = await request(app)
        .post('/api/pedagogical-team')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          firstName: 'New',
          lastName: 'Member',
          email: 'new-member@epitech.africa',
          role: 'coordinator',
        });
      expect(res.status).toBe(201);
      expect(res.body.email).toBe('new-member@epitech.africa');
    });

    it('should return 400 for duplicate email', async () => {
      await seedMember({ email: 'dup@epitech.africa' });
      const res = await request(app)
        .post('/api/pedagogical-team')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'A', lastName: 'B', email: 'dup@epitech.africa', role: 'teacher' });
      expect(res.status).toBe(400);
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/pedagogical-team/:id', () => {
    it('should update member for admin', async () => {
      const member = await seedMember();
      const res = await request(app)
        .put(`/api/pedagogical-team/${member._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'Updated' });
      expect(res.status).toBe(200);
      expect(res.body.firstName).toBe('Updated');
    });

    it('should return 404 for non-existent member', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/pedagogical-team/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'X' });
      expect(res.status).toBe(404);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/pedagogical-team/:id', () => {
    it('should delete member for admin', async () => {
      const member = await seedMember();
      const res = await request(app)
        .delete(`/api/pedagogical-team/${member._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 404 for non-existent member', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/pedagogical-team/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });
});
