import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Campaign } from './helpers/seed.js';

const app = createApp();

describe('/api/campaigns', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  describe('GET /api/campaigns', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/campaigns');
      expect(res.status).toBe(401);
    });

    it('should return campaigns for admin', async () => {
      await Campaign.create({ name: 'Campaign 2025', slug: 'camp-2025' });

      const res = await request(app)
        .get('/api/campaigns')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/campaigns/:id', () => {
    it('should return 401 without auth', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app).get(`/api/campaigns/${id}`);
      expect(res.status).toBe(401);
    });

    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/campaigns/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return campaign by id', async () => {
      const campaign = await Campaign.create({ name: 'C1', slug: 'c1' });
      const res = await request(app)
        .get(`/api/campaigns/${campaign._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('C1');
    });
  });

  describe('POST /api/campaigns', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app)
        .post('/api/campaigns')
        .send({ name: 'New' });
      expect(res.status).toBe(401);
    });

    it('should create a campaign for admin', async () => {
      const res = await request(app)
        .post('/api/campaigns')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'New Campaign', slug: 'new-camp' });
      expect(res.status).toBe(201);
      expect(res.body.name).toBe('New Campaign');
    });
  });

  describe('PUT /api/campaigns/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/campaigns/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'Updated' });
      expect(res.status).toBe(404);
    });

    it('should update a campaign', async () => {
      const campaign = await Campaign.create({ name: 'Old', slug: 'old' });
      const res = await request(app)
        .put(`/api/campaigns/${campaign._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'Updated' });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated');
    });
  });

  describe('DELETE /api/campaigns/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/campaigns/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should delete a campaign', async () => {
      const campaign = await Campaign.create({ name: 'Del', slug: 'del' });
      const res = await request(app)
        .delete(`/api/campaigns/${campaign._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/deleted/i);
    });
  });
});
