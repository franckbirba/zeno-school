import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedStudent, AcademicRecord } from './helpers/seed.js';

const app = createApp();

describe('/api/academic-records', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  describe('GET /api/academic-records', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/academic-records');
      expect(res.status).toBe(401);
    });

    it('should return academic records for admin', async () => {
      const student = await seedStudent();
      await AcademicRecord.create({
        studentId: student._id,
        matricule: student.matricule,
        academicYear: '2024/2025',
        yearLevel: 1,
        promotionId: 'PROMO-2025',
        promotionName: 'Tek1 2025',
        program: 'Epitech',
        city: 'Abidjan',
      });

      const res = await request(app)
        .get('/api/academic-records')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('POST /api/academic-records', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app)
        .post('/api/academic-records')
        .send({ matricule: 'STU-001', academicYear: '2024/2025' });
      expect(res.status).toBe(401);
    });

    it('should create an academic record for admin', async () => {
      const student = await seedStudent();
      const res = await request(app)
        .post('/api/academic-records')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          studentId: student._id.toString(),
          matricule: student.matricule,
          academicYear: '2024/2025',
          yearLevel: 1,
          promotionId: 'PROMO-2025',
          promotionName: 'Tek1 2025',
          program: 'Epitech',
          city: 'Abidjan',
        });
      expect(res.status).toBe(201);
      expect(res.body.academicYear).toBe('2024/2025');
    });
  });

  describe('PUT /api/academic-records/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/academic-records/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ status: 'graduated' });
      expect(res.status).toBe(404);
    });

    it('should update an academic record', async () => {
      const student = await seedStudent();
      const record = await AcademicRecord.create({
        studentId: student._id,
        matricule: student.matricule,
        academicYear: '2024/2025',
        yearLevel: 1,
        promotionId: 'PROMO-2025',
        promotionName: 'Tek1 2025',
        program: 'Epitech',
        city: 'Abidjan',
      });

      const res = await request(app)
        .put(`/api/academic-records/${record._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ status: 'graduated' });
      expect(res.status).toBe(200);
    });
  });

  describe('DELETE /api/academic-records/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/academic-records/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should delete an academic record', async () => {
      const student = await seedStudent();
      const record = await AcademicRecord.create({
        studentId: student._id,
        matricule: student.matricule,
        academicYear: '2024/2025',
        yearLevel: 1,
        promotionId: 'PROMO-2025',
        promotionName: 'Tek1 2025',
        program: 'Epitech',
        city: 'Abidjan',
      });

      const res = await request(app)
        .delete(`/api/academic-records/${record._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/deleted/i);
    });
  });
});
