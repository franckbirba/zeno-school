import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedGrade, seedTeams, Grade } from './helpers/seed.js';

const app = createApp();

describe('/api/grades', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/grades', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/grades');
      expect(res.status).toBe(401);
    });

    it('should return grades for admin', async () => {
      await seedGrade();
      const res = await request(app)
        .get('/api/grades')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      const items = res.body.data;
      expect(Array.isArray(items)).toBe(true);
      expect(items).toHaveLength(1);
    });

    it('should return 403 for student role (requireRole on GET /)', async () => {
      const res = await request(app)
        .get('/api/grades')
        .set('Authorization', `Bearer ${tokens.student()}`);
      expect(res.status).toBe(403);
    });
  });

  // --- POST / ---
  describe('POST /api/grades', () => {
    it('should create grade for admin', async () => {
      const res = await request(app)
        .post('/api/grades')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          studentId: 'student-1',
          promotionId: 'PROMO-2025',
          moduleId: 'module-1',
          evaluationType: 'exam',
          score: 16,
          maxScore: 20,
        });
      expect(res.status).toBe(201);
      expect(res.body.score).toBe(16);
      expect(res.body.percentage).toBe(80);
      expect(res.body.isPassed).toBe(true);
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .post('/api/grades')
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send({
          studentId: 'student-1',
          promotionId: 'PROMO-2025',
          moduleId: 'module-1',
          evaluationType: 'exam',
          score: 10,
        });
      expect(res.status).toBe(403);
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/grades/:id', () => {
    it('should update grade for admin', async () => {
      const grade = await seedGrade();
      const res = await request(app)
        .put(`/api/grades/${grade._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ score: 18 });
      expect(res.status).toBe(200);
      expect(res.body.score).toBe(18);
    });

    it('should return 404 for non-existent grade', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/grades/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ score: 10 });
      expect(res.status).toBe(404);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/grades/:id', () => {
    it('should delete grade for admin', async () => {
      const grade = await seedGrade();
      const res = await request(app)
        .delete(`/api/grades/${grade._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 404 for non-existent grade', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .delete(`/api/grades/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });

  // --- GET /student/:studentId ---
  describe('GET /api/grades/student/:studentId', () => {
    it('should return grades for a student (admin)', async () => {
      await seedGrade({ studentId: 'stu-abc' });
      await seedGrade({ studentId: 'stu-abc', moduleId: 'mod-2' });

      const res = await request(app)
        .get('/api/grades/student/stu-abc')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.grades).toHaveLength(2);
      expect(res.body.count).toBe(2);
    });

    it('should allow student to view own grades', async () => {
      const studentId = new mongoose.Types.ObjectId().toString();
      await seedGrade({ studentId });

      const token = tokens.student(studentId);
      const res = await request(app)
        .get(`/api/grades/student/${studentId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should return 403 when student views another student grades', async () => {
      const myId = new mongoose.Types.ObjectId().toString();
      const otherId = 'other-student-id';
      await seedGrade({ studentId: otherId });

      const token = tokens.student(myId);
      const res = await request(app)
        .get(`/api/grades/student/${otherId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(403);
    });
  });

  // --- GET /gpa/:studentId ---
  describe('GET /api/grades/gpa/:studentId', () => {
    it('should return GPA for admin', async () => {
      await seedGrade({ studentId: 'stu-gpa', percentage: 80, isPassed: true, credits: 6 });

      const res = await request(app)
        .get('/api/grades/gpa/stu-gpa')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.gpa).toBeDefined();
      expect(typeof res.body.gpa).toBe('number');
    });

    it('should return 0 GPA when no grades', async () => {
      const res = await request(app)
        .get('/api/grades/gpa/no-grades-student')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.gpa).toBe(0);
    });
  });

  // --- POST /epitech ---
  describe('POST /api/grades/epitech', () => {
    it('should create epitech grade for admin', async () => {
      const res = await request(app)
        .post('/api/grades/epitech')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          studentId: 'stu-ep',
          activityId: 'act-1',
          activityName: 'B-CPE-100',
          moduleId: 'mod-1',
          moduleName: 'C Pool',
          promotionId: 'PROMO-2025',
          letterGrade: 'B',
        });
      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.grade.letterGrade).toBe('B');
      expect(res.body.action).toBe('created');
    });

    it('should update existing epitech grade (upsert)', async () => {
      // Create first
      await request(app)
        .post('/api/grades/epitech')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          studentId: 'stu-ep2',
          activityId: 'act-2',
          moduleId: 'mod-2',
          promotionId: 'PROMO-2025',
          letterGrade: 'C',
        });

      // Update
      const res = await request(app)
        .post('/api/grades/epitech')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          studentId: 'stu-ep2',
          activityId: 'act-2',
          moduleId: 'mod-2',
          promotionId: 'PROMO-2025',
          letterGrade: 'A',
        });
      expect(res.status).toBe(200);
      expect(res.body.action).toBe('updated');
      expect(res.body.grade.letterGrade).toBe('A');
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .post('/api/grades/epitech')
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send({
          studentId: 'x',
          activityId: 'y',
          moduleId: 'z',
          promotionId: 'P',
          letterGrade: 'A',
        });
      expect(res.status).toBe(403);
    });
  });
});
