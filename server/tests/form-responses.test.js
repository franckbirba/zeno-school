import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Form, FormResponse } from './helpers/seed.js';

const app = createApp();

let frCounter = 0;

async function seedForm(overrides = {}) {
  frCounter++;
  return Form.create({
    surveyId: overrides.surveyId || `survey-fr-${frCounter}-${Date.now()}`,
    title: 'Test Form',
    context: 'satisfaction',
    targetRole: 'student',
    active: true,
    ...overrides,
  });
}

async function seedFormResponse(overrides = {}) {
  const form = overrides.formId ? null : await seedForm();
  const formId = overrides.formId || form._id;
  const surveyId = overrides.surveyId || (form ? form.surveyId : `survey-resp-${Date.now()}`);
  return FormResponse.create({
    formId,
    surveyId,
    userId: overrides.userId || new mongoose.Types.ObjectId().toString(),
    userType: 'student',
    userEmail: 'student@epitech.africa',
    data: { name: 'Test' },
    completedAt: new Date(),
    ...overrides,
  });
}

describe('/api/form-responses', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/form-responses', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/form-responses');
      expect(res.status).toBe(401);
    });

    it('should return responses for admin', async () => {
      await seedFormResponse();
      const res = await request(app)
        .get('/api/form-responses')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  // --- GET /:id ---
  describe('GET /api/form-responses/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/form-responses/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return response by id', async () => {
      const response = await seedFormResponse();
      const res = await request(app)
        .get(`/api/form-responses/${response._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body._id).toBeDefined();
      expect(res.body.formId).toBeDefined();
    });
  });

  // --- POST / ---
  describe('POST /api/form-responses', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).post('/api/form-responses').send({});
      expect(res.status).toBe(401);
    });

    it('should create response for authenticated user', async () => {
      const form = await seedForm();
      const res = await request(app)
        .post('/api/form-responses')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          formId: form._id.toString(),
          surveyId: form.surveyId,
          userId: new mongoose.Types.ObjectId().toString(),
          userType: 'student',
          userEmail: 'test@epitech.africa',
          data: { name: 'Answer' },
        });
      expect(res.status).toBe(201);
      expect(res.body.formId).toBeDefined();
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/form-responses/:id', () => {
    it('should delete response for admin', async () => {
      const response = await seedFormResponse();
      const res = await request(app)
        .delete(`/api/form-responses/${response._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 404 for non-existent response', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/form-responses/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });
});
