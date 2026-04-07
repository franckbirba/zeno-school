import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Form } from './helpers/seed.js';

const app = createApp();

let formCounter = 0;

async function seedForm(overrides = {}) {
  formCounter++;
  return Form.create({
    title: overrides.title || `Form-${Date.now()}`,
    description: 'A test form',
    context: overrides.context || 'admission',
    targetRole: overrides.targetRole || 'all',
    active: overrides.active !== undefined ? overrides.active : true,
    status: overrides.status || 'draft',
    pages: overrides.pages || [],
    mode: overrides.mode || 'form',
    ...overrides,
  });
}

function makeFormWithFields() {
  return {
    title: 'Form with fields',
    pages: [{
      pageId: 'p1',
      title: 'Page 1',
      fields: [
        { fieldId: 'q1', type: 'text', label: 'Name' },
        { fieldId: 'q2', type: 'email', label: 'Email' },
      ],
    }],
  };
}

describe('/api/forms', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/forms', () => {
    it('should return forms (public access for active forms)', async () => {
      await seedForm({ active: true });
      const res = await request(app).get('/api/forms');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should return forms for admin', async () => {
      await seedForm();
      const res = await request(app)
        .get('/api/forms')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  // --- GET /:id ---
  describe('GET /api/forms/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/forms/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return form by id', async () => {
      const form = await seedForm({ title: 'Test Form' });
      const res = await request(app)
        .get(`/api/forms/${form._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Test Form');
    });
  });

  // --- POST / ---
  describe('POST /api/forms', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).post('/api/forms').send({});
      expect(res.status).toBe(401);
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .post('/api/forms')
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send({ surveyId: 'survey-test', title: 'Test', context: 'admission', targetRole: 'all' });
      expect(res.status).toBe(403);
    });

    it('should create form for admin', async () => {
      const res = await request(app)
        .post('/api/forms')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          surveyId: `survey-create-${Date.now()}`,
          title: 'New Form',
          context: 'registration',
          targetRole: 'student',
        });
      expect(res.status).toBe(201);
      expect(res.body.title).toBe('New Form');
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/forms/:id', () => {
    it('should return 401 without auth', async () => {
      const form = await seedForm();
      const res = await request(app)
        .put(`/api/forms/${form._id}`)
        .send({ title: 'Updated' });
      expect(res.status).toBe(401);
    });

    it('should update form for admin', async () => {
      const form = await seedForm();
      const res = await request(app)
        .put(`/api/forms/${form._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ title: 'Updated Form' });
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Updated Form');
    });

    it('should return 404 for non-existent form', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/forms/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ title: 'X' });
      expect(res.status).toBe(404);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/forms/:id', () => {
    it('should return 401 without auth', async () => {
      const form = await seedForm();
      const res = await request(app).delete(`/api/forms/${form._id}`);
      expect(res.status).toBe(401);
    });

    it('should delete form for admin', async () => {
      const form = await seedForm();
      const res = await request(app)
        .delete(`/api/forms/${form._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('archived');
    });

    it('should return 404 for non-existent form', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/forms/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });

  // --- POST /:id/responses (submit) ---
  describe('POST /api/forms/:id/responses', () => {
    it('should submit a response anonymously', async () => {
      const form = await seedForm({ status: 'published', active: true, ...makeFormWithFields() });
      const res = await request(app)
        .post(`/api/forms/${form._id}/responses`)
        .send({
          answers: [
            { fieldId: 'q1', value: 'Alice' },
            { fieldId: 'q2', value: 'alice@test.com' },
          ],
          status: 'complete',
          userType: 'anonymous',
          timeSpent: 30,
        });
      expect(res.status).toBe(201);
      expect(res.body.formId).toBe(form._id.toString());
      expect(res.body.answers).toHaveLength(2);
      expect(res.body.status).toBe('complete');
    });

    it('should accept a partial response', async () => {
      const form = await seedForm({ status: 'published', active: true });
      const res = await request(app)
        .post(`/api/forms/${form._id}/responses`)
        .send({ answers: [], status: 'partial', currentPage: 1 });
      expect(res.status).toBe(201);
      expect(res.body.status).toBe('partial');
    });

    it('should return 404 for non-existent form', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post(`/api/forms/${fakeId}/responses`)
        .send({ answers: [], status: 'complete' });
      expect(res.status).toBe(404);
    });

    it('should score a quiz response', async () => {
      const form = await seedForm({
        mode: 'quiz',
        status: 'published',
        active: true,
        pages: [{
          pageId: 'p1',
          title: 'Quiz',
          fields: [{
            fieldId: 'q1',
            type: 'radio',
            label: 'What is 2+2?',
            options: [
              { label: '3', value: '3', isCorrect: false },
              { label: '4', value: '4', isCorrect: true },
            ],
            points: 1,
          }],
        }],
        quiz: { passingScore: 50, maxAttempts: 3 },
      });
      const res = await request(app)
        .post(`/api/forms/${form._id}/responses`)
        .send({
          answers: [{ fieldId: 'q1', value: '4' }],
          status: 'complete',
          timeSpent: 10,
        });
      expect(res.status).toBe(201);
      expect(res.body.quizResult.score).toBe(100);
      expect(res.body.quizResult.passed).toBe(true);
      expect(res.body.quizResult.correctCount).toBe(1);
    });
  });

  // --- POST /:id/publish ---
  describe('POST /api/forms/:id/publish', () => {
    it('should publish a form with fields', async () => {
      const form = await seedForm(makeFormWithFields());
      const res = await request(app)
        .post(`/api/forms/${form._id}/publish`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('published');
      expect(res.body.active).toBe(true);
    });

    it('should reject publishing an empty form', async () => {
      const form = await seedForm({ pages: [] });
      const res = await request(app)
        .post(`/api/forms/${form._id}/publish`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
    });
  });

  // --- POST /:id/duplicate ---
  describe('POST /api/forms/:id/duplicate', () => {
    it('should duplicate a form as draft', async () => {
      const form = await seedForm({ title: 'Original', status: 'published' });
      const res = await request(app)
        .post(`/api/forms/${form._id}/duplicate`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(201);
      expect(res.body.title).toContain('copie');
      expect(res.body.status).toBe('draft');
      expect(res.body._id).not.toBe(form._id.toString());
    });
  });

  // --- GET /:id/analytics ---
  describe('GET /api/forms/:id/analytics', () => {
    it('should return analytics for a form', async () => {
      const form = await seedForm({ status: 'published' });
      const res = await request(app)
        .get(`/api/forms/${form._id}/analytics`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('totalResponses');
      expect(res.body).toHaveProperty('completionRate');
    });

    it('should return 401 without auth', async () => {
      const form = await seedForm();
      const res = await request(app).get(`/api/forms/${form._id}/analytics`);
      expect(res.status).toBe(401);
    });
  });

  // --- GET /context/:context ---
  describe('GET /api/forms/context/:context', () => {
    it('should return published forms for a context', async () => {
      await seedForm({ context: 'registration', status: 'published', active: true });
      await seedForm({ context: 'admission', status: 'published', active: true });
      const res = await request(app).get('/api/forms/context/registration');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.every(f => f.context === 'registration')).toBe(true);
    });
  });
});
