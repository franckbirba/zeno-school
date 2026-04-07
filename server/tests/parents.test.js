import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedStudent, Parent } from './helpers/seed.js';

const app = createApp();

async function seedParent(overrides = {}) {
  const password = await bcrypt.hash('parent123', 4);
  return Parent.create({
    firstName: 'Test',
    lastName: 'Parent',
    email: overrides.email || `parent-${Date.now()}@test.com`,
    phone: '+225 0000000000',
    password,
    status: 'active',
    ...overrides,
  });
}

describe('/api/parents', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET /children ---
  describe('GET /api/parents/children', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/parents/children');
      expect(res.status).toBe(401);
    });

    it('should return children for authenticated parent', async () => {
      const student = await seedStudent({ email: 'child@epitech.africa' });
      const parent = await seedParent({
        email: 'parent@test.com',
        students: [student._id],
      });

      const token = tokens.parent(parent._id.toString());
      const res = await request(app)
        .get('/api/parents/children')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  // --- GET /profile ---
  describe('GET /api/parents/profile', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/parents/profile');
      expect(res.status).toBe(401);
    });

    it('should return parent profile', async () => {
      const parent = await seedParent({ email: 'parent@test.com' });
      const token = tokens.parent(parent._id.toString());
      const res = await request(app)
        .get('/api/parents/profile')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      // Should return parent data or basic auth info
      expect(res.body.email).toBeDefined();
    });
  });

  // --- GET /children/:studentId/enrollment ---
  describe('GET /api/parents/children/:studentId/enrollment', () => {
    it('should return 401 without auth', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app).get(`/api/parents/children/${fakeId}/enrollment`);
      expect(res.status).toBe(401);
    });

    it('should return 404 for non-existent student', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const token = tokens.parent(new mongoose.Types.ObjectId().toString());
      const res = await request(app)
        .get(`/api/parents/children/${fakeId}/enrollment`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(404);
    });
  });
});
