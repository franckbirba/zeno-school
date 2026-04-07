import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams } from './helpers/seed.js';
import CareerData from '../src/models/CareerData.js';

const app = createApp();

describe('/api/reference-data', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  describe('GET /api/reference-data/search', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/reference-data/search?type=company');
      expect(res.status).toBe(401);
    });

    it('should return 400 without type param', async () => {
      const res = await request(app)
        .get('/api/reference-data/search')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
    });

    it('should return results for admin', async () => {
      await CareerData.create({
        type: 'company',
        value: 'Acme Corp',
        normalizedValue: 'acme corp',
      });

      const res = await request(app)
        .get('/api/reference-data/search?type=company&q=acme')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe('GET /api/reference-data/type/:type', () => {
    it('should return entries by type', async () => {
      await CareerData.create({
        type: 'sector',
        value: 'Technology',
        normalizedValue: 'technology',
      });

      const res = await request(app)
        .get('/api/reference-data/type/sector')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('POST /api/reference-data', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app)
        .post('/api/reference-data')
        .send({ type: 'company', value: 'Test' });
      expect(res.status).toBe(401);
    });

    it('should return 400 if type or value missing', async () => {
      const res = await request(app)
        .post('/api/reference-data')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ type: 'company' });
      expect(res.status).toBe(400);
    });

    it('should create an entry for admin', async () => {
      const res = await request(app)
        .post('/api/reference-data')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ type: 'company', value: 'New Corp' });
      expect(res.status).toBe(201);
      expect(res.body.value).toBe('New Corp');
    });
  });

  describe('PUT /api/reference-data/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/reference-data/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ value: 'Updated' });
      expect(res.status).toBe(404);
    });

    it('should update an entry', async () => {
      const entry = await CareerData.create({
        type: 'company',
        value: 'Old Name',
        normalizedValue: 'old name',
      });

      const res = await request(app)
        .put(`/api/reference-data/${entry._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ value: 'New Name' });
      expect(res.status).toBe(200);
      expect(res.body.value).toBe('New Name');
    });
  });

  describe('DELETE /api/reference-data/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/reference-data/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should soft-delete an entry', async () => {
      const entry = await CareerData.create({
        type: 'company',
        value: 'Delete Me',
        normalizedValue: 'delete me',
      });

      const res = await request(app)
        .delete(`/api/reference-data/${entry._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/deactivated/i);

      const updated = await CareerData.findById(entry._id);
      expect(updated.isActive).toBe(false);
    });
  });
});
