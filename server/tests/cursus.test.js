import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Cursus } from './helpers/seed.js';

const app = createApp();

describe('/api/cursus', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // ---------- Public route ----------

  describe('GET /api/cursus/public', () => {
    it('should return active cursus without auth', async () => {
      await Cursus.create({ name: 'Tek1', durationMonths: 12, level: 'Foundation', status: 'active' });
      await Cursus.create({ name: 'Tek2', durationMonths: 24, level: 'Undergraduate', status: 'inactive' });

      const res = await request(app).get('/api/cursus/public');
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(1);
      expect(res.body[0].name).toBe('Tek1');
    });
  });

  // ---------- Authenticated routes ----------

  describe('GET /api/cursus', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/cursus');
      expect(res.status).toBe(401);
    });

    it('should return all cursus for admin', async () => {
      await Cursus.create({ name: 'Tek1', durationMonths: 12, level: 'Foundation' });
      const res = await request(app)
        .get('/api/cursus')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/cursus/:id', () => {
    it('should return 401 without auth', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app).get(`/api/cursus/${id}`);
      expect(res.status).toBe(401);
    });

    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/cursus/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return cursus by id', async () => {
      const cursus = await Cursus.create({ name: 'Tek3', durationMonths: 36, level: 'Graduate' });
      const res = await request(app)
        .get(`/api/cursus/${cursus._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Tek3');
    });
  });

  describe('POST /api/cursus', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app)
        .post('/api/cursus')
        .send({ name: 'New', durationMonths: 12, level: 'Foundation' });
      expect(res.status).toBe(401);
    });

    it('should create a cursus for admin', async () => {
      const res = await request(app)
        .post('/api/cursus')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'New Cursus', durationMonths: 12, level: 'Foundation' });
      expect(res.status).toBe(201);
      expect(res.body.name).toBe('New Cursus');
    });
  });

  describe('PUT /api/cursus/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/cursus/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'Updated' });
      expect(res.status).toBe(404);
    });

    it('should update a cursus', async () => {
      const cursus = await Cursus.create({ name: 'Old', durationMonths: 12, level: 'Foundation' });
      const res = await request(app)
        .put(`/api/cursus/${cursus._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'Updated' });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated');
    });
  });

  describe('DELETE /api/cursus/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/cursus/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should delete a cursus', async () => {
      const cursus = await Cursus.create({ name: 'ToDelete', durationMonths: 12, level: 'Foundation' });
      const res = await request(app)
        .delete(`/api/cursus/${cursus._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/deleted/i);
    });
  });
});
