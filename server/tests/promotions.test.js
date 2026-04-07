import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedPromotion, seedStudent, seedTeams } from './helpers/seed.js';

const app = createApp();

describe('/api/promotions', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/promotions', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/promotions');
      expect(res.status).toBe(401);
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .get('/api/promotions')
        .set('Authorization', `Bearer ${tokens.student()}`);
      expect(res.status).toBe(403);
    });

    it('should return promotions for admin', async () => {
      await seedPromotion();
      const res = await request(app)
        .get('/api/promotions')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      const items = res.body.data;
      expect(Array.isArray(items)).toBe(true);
      expect(items).toHaveLength(1);
    });

    it('should return promotions for staff with pedagogy team', async () => {
      await seedPromotion();
      const res = await request(app)
        .get('/api/promotions')
        .set('Authorization', `Bearer ${tokens.staff()}`);
      expect(res.status).toBe(200);
      const staffItems = res.body.data;
      expect(Array.isArray(staffItems)).toBe(true);
    });
  });

  // --- GET /:id ---
  describe('GET /api/promotions/:id', () => {
    it('should return promotion by id with students', async () => {
      const promo = await seedPromotion();
      await seedStudent({ promotionId: promo._id.toString() });

      const res = await request(app)
        .get(`/api/promotions/${promo._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Tek1 2025');
      expect(res.body.students).toBeDefined();
      expect(res.body.enrolled).toBeDefined();
    });

    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/promotions/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });

  // --- GET /:id/students ---
  describe('GET /api/promotions/:id/students', () => {
    it('should return students in promotion', async () => {
      const promo = await seedPromotion();
      await seedStudent({ promotionId: promo._id.toString() });

      const res = await request(app)
        .get(`/api/promotions/${promo._id}/students`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(1);
    });

    it('should return 404 for non-existent promotion', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/promotions/${fakeId}/students`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });

  // --- POST / ---
  describe('POST /api/promotions', () => {
    it('should create promotion for admin', async () => {
      const res = await request(app)
        .post('/api/promotions')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          name: 'Tek2 2025',
          year: 2025,
          startDate: '2025-01-01',
          endDate: '2025-12-31',
        });
      expect(res.status).toBe(201);
      expect(res.body.name).toBe('Tek2 2025');
    });

    it('should return 403 for candidate role', async () => {
      const res = await request(app)
        .post('/api/promotions')
        .set('Authorization', `Bearer ${tokens.candidate()}`)
        .send({ name: 'X', year: 2025, startDate: '2025-01-01', endDate: '2025-12-31' });
      expect(res.status).toBe(403);
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/promotions/:id', () => {
    it('should update promotion for admin', async () => {
      const promo = await seedPromotion();
      const res = await request(app)
        .put(`/api/promotions/${promo._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'Updated Promo' });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated Promo');
    });

    it('should return 404 for non-existent promotion', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/promotions/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'X' });
      expect(res.status).toBe(404);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/promotions/:id', () => {
    it('should delete promotion for admin', async () => {
      const promo = await seedPromotion();
      const res = await request(app)
        .delete(`/api/promotions/${promo._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 404 for non-existent promotion', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .delete(`/api/promotions/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });
});
