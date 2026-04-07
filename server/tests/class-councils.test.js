import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, ClassCouncil } from './helpers/seed.js';

const app = createApp();

const promoId = () => new mongoose.Types.ObjectId();

async function seedClassCouncil(overrides = {}) {
  return ClassCouncil.create({
    academicYear: '2025-2026',
    semester: 1,
    promotionId: promoId(),
    promotionName: 'Tek1 2025',
    scheduledDate: new Date('2025-06-15'),
    startTime: '14:00',
    endTime: '16:00',
    location: 'Salle A',
    status: 'scheduled',
    attendees: [],
    studentCases: [],
    ...overrides,
  });
}

describe('/api/class-councils', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/class-councils', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/class-councils');
      expect(res.status).toBe(401);
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .get('/api/class-councils')
        .set('Authorization', `Bearer ${tokens.student()}`);
      expect(res.status).toBe(403);
    });

    it('should return councils for admin', async () => {
      await seedClassCouncil();
      const res = await request(app)
        .get('/api/class-councils')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.councils).toBeDefined();
      expect(Array.isArray(res.body.councils)).toBe(true);
    });
  });

  // --- GET /:id ---
  describe('GET /api/class-councils/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/class-councils/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return council by id', async () => {
      const council = await seedClassCouncil();
      const res = await request(app)
        .get(`/api/class-councils/${council._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.council).toBeDefined();
      expect(res.body.council.academicYear).toBe('2025-2026');
    });
  });

  // --- POST / ---
  describe('POST /api/class-councils', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).post('/api/class-councils').send({});
      expect(res.status).toBe(401);
    });

    it('should create council for admin', async () => {
      const res = await request(app)
        .post('/api/class-councils')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          academicYear: '2025-2026',
          semester: 2,
          scheduledDate: new Date('2025-12-01').toISOString(),
          promotionId: promoId().toString(),
          location: 'Salle B',
        });
      expect(res.status).toBe(201);
      expect(res.body.council).toBeDefined();
    });

    it('should return 400 when required fields missing', async () => {
      const res = await request(app)
        .post('/api/class-councils')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ promotionId: promoId().toString() });
      expect(res.status).toBe(400);
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/class-councils/:id', () => {
    it('should update council for admin', async () => {
      const council = await seedClassCouncil();
      const res = await request(app)
        .put(`/api/class-councils/${council._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ location: 'Updated Room' });
      expect(res.status).toBe(200);
      expect(res.body.council.location).toBe('Updated Room');
    });

    it('should return 404 for non-existent council', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/class-councils/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ location: 'X' });
      expect(res.status).toBe(404);
    });

    it('should return 400 when modifying a completed council', async () => {
      const council = await seedClassCouncil({ status: 'completed' });
      const res = await request(app)
        .put(`/api/class-councils/${council._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ location: 'Hack' });
      expect(res.status).toBe(400);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/class-councils/:id', () => {
    it('should cancel council for admin', async () => {
      const council = await seedClassCouncil();
      const res = await request(app)
        .delete(`/api/class-councils/${council._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.council.status).toBe('cancelled');
    });

    it('should return 404 for non-existent council', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/class-councils/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return 400 when cancelling a completed council', async () => {
      const council = await seedClassCouncil({ status: 'completed' });
      const res = await request(app)
        .delete(`/api/class-councils/${council._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
    });
  });
});
