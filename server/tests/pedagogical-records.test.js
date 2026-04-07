import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedStudent, PedagogicalRecord } from './helpers/seed.js';

const app = createApp();

describe('/api/pedagogical-records', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  describe('GET /api/pedagogical-records/:studentId', () => {
    it('should return 401 without auth', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app).get(`/api/pedagogical-records/${id}`);
      expect(res.status).toBe(401);
    });

    it('should create and return an empty record for a new student', async () => {
      const student = await seedStudent();
      const res = await request(app)
        .get(`/api/pedagogical-records/${student._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.record).toBeDefined();
      expect(res.body.record.studentId).toBe(student._id.toString());
    });

    it('should return existing record', async () => {
      const studentId = new mongoose.Types.ObjectId();
      await PedagogicalRecord.create({
        studentId,
        comments: [{ content: 'Good progress', author: 'Teacher', category: 'general', visibility: 'staff' }],
      });

      const res = await request(app)
        .get(`/api/pedagogical-records/${studentId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.record.comments).toHaveLength(1);
    });
  });

  describe('POST /api/pedagogical-records/:studentId/comments', () => {
    it('should return 401 without auth', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post(`/api/pedagogical-records/${id}/comments`)
        .send({ content: 'Test', author: 'Teacher' });
      expect(res.status).toBe(401);
    });

    it('should return 400 if content or author missing', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post(`/api/pedagogical-records/${id}/comments`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ content: 'Test' });
      expect(res.status).toBe(400);
    });

    it('should add a comment', async () => {
      const studentId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .post(`/api/pedagogical-records/${studentId}/comments`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ content: 'A comment', author: 'Admin User' });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.comment.content).toBe('A comment');
    });
  });

  describe('POST /api/pedagogical-records/:studentId/sanctions', () => {
    it('should return 400 if required fields missing', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post(`/api/pedagogical-records/${id}/sanctions`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ type: 'warning' });
      expect(res.status).toBe(400);
    });

    it('should add a sanction', async () => {
      const studentId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .post(`/api/pedagogical-records/${studentId}/sanctions`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          type: 'warning',
          reason: 'Repeated absence',
          startDate: new Date().toISOString(),
          author: 'Admin',
        });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.sanction.type).toBe('warning');
    });
  });

  describe('POST /api/pedagogical-records/:studentId/alerts', () => {
    it('should return 400 if required fields missing', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post(`/api/pedagogical-records/${id}/alerts`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ type: 'academic' });
      expect(res.status).toBe(400);
    });

    it('should add an alert', async () => {
      const studentId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .post(`/api/pedagogical-records/${studentId}/alerts`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ type: 'grades', title: 'Low grades', author: 'Admin' });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.alert.title).toBe('Low grades');
    });
  });

  describe('POST /api/pedagogical-records/:studentId/tracking', () => {
    it('should return 400 if required fields missing', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post(`/api/pedagogical-records/${id}/tracking`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ title: 'Meeting' });
      expect(res.status).toBe(400);
    });

    it('should add a tracking entry', async () => {
      const studentId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .post(`/api/pedagogical-records/${studentId}/tracking`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ type: 'meeting', author: 'Admin', title: 'Progress review' });
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.tracking.type).toBe('meeting');
    });
  });
});
