import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, PlanningTemplate } from './helpers/seed.js';

const app = createApp();

describe('/api/planning-templates', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  describe('GET /api/planning-templates', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/planning-templates');
      expect(res.status).toBe(401);
    });

    it('should return templates for admin', async () => {
      await PlanningTemplate.create({ name: 'Template A' });

      const res = await request(app)
        .get('/api/planning-templates')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/planning-templates/:id', () => {
    it('should return 401 without auth', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app).get(`/api/planning-templates/${id}`);
      expect(res.status).toBe(401);
    });

    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/planning-templates/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return a template by id', async () => {
      const tmpl = await PlanningTemplate.create({ name: 'My Template' });
      const res = await request(app)
        .get(`/api/planning-templates/${tmpl._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('My Template');
    });
  });

  describe('POST /api/planning-templates', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app)
        .post('/api/planning-templates')
        .send({ name: 'New' });
      expect(res.status).toBe(401);
    });

    it('should create a template for admin', async () => {
      const res = await request(app)
        .post('/api/planning-templates')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'New Template', description: 'desc' });
      expect(res.status).toBe(201);
      expect(res.body.name).toBe('New Template');
    });
  });

  describe('PUT /api/planning-templates/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/planning-templates/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'Updated' });
      expect(res.status).toBe(404);
    });

    it('should update a template', async () => {
      const tmpl = await PlanningTemplate.create({ name: 'Old Name' });
      const res = await request(app)
        .put(`/api/planning-templates/${tmpl._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'New Name' });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('New Name');
    });
  });

  describe('DELETE /api/planning-templates/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/planning-templates/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should delete a non-default template', async () => {
      const tmpl = await PlanningTemplate.create({ name: 'Delete Me', isDefault: false });
      const res = await request(app)
        .delete(`/api/planning-templates/${tmpl._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should return 403 when deleting a default template', async () => {
      const tmpl = await PlanningTemplate.create({ name: 'Default', isDefault: true });
      const res = await request(app)
        .delete(`/api/planning-templates/${tmpl._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(403);
    });
  });
});
