import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedModule, seedTeams } from './helpers/seed.js';

const app = createApp();

describe('/api/modules', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/modules', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/modules');
      expect(res.status).toBe(401);
    });

    it('should return modules for admin', async () => {
      await seedModule();
      const res = await request(app)
        .get('/api/modules')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(1);
    });

    it('should return modules for student (self-service)', async () => {
      await seedModule();
      const res = await request(app)
        .get('/api/modules')
        .set('Authorization', `Bearer ${tokens.student()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  // --- GET /:id ---
  describe('GET /api/modules/:id', () => {
    it('should return module by id', async () => {
      const mod = await seedModule();
      const res = await request(app)
        .get(`/api/modules/${mod._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Test Module');
    });

    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/modules/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });

  // --- POST / ---
  describe('POST /api/modules', () => {
    it('should create module for admin', async () => {
      const res = await request(app)
        .post('/api/modules')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ code: 'MOD-NEW', name: 'New Module' });
      expect(res.status).toBe(201);
      expect(res.body.name).toBe('New Module');
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .post('/api/modules')
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send({ code: 'MOD-X', name: 'X' });
      expect(res.status).toBe(403);
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/modules/:id', () => {
    it('should update module for admin', async () => {
      const mod = await seedModule();
      const res = await request(app)
        .put(`/api/modules/${mod._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'Updated Module' });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated Module');
    });

    it('should return 404 for non-existent module', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/modules/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'X' });
      expect(res.status).toBe(404);
    });

    it('should return 403 for student role', async () => {
      const mod = await seedModule();
      const res = await request(app)
        .put(`/api/modules/${mod._id}`)
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send({ name: 'Hacked' });
      expect(res.status).toBe(403);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/modules/:id', () => {
    it('should delete module for admin', async () => {
      const mod = await seedModule();
      const res = await request(app)
        .delete(`/api/modules/${mod._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 404 for non-existent module', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .delete(`/api/modules/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return 403 for student role', async () => {
      const mod = await seedModule();
      const res = await request(app)
        .delete(`/api/modules/${mod._id}`)
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send();
      expect(res.status).toBe(403);
    });
  });
});
