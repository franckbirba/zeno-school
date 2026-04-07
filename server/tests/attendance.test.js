import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedAttendance, seedTeams, Attendance } from './helpers/seed.js';

const app = createApp();

describe('/api/attendance', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/attendance', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/attendance');
      expect(res.status).toBe(401);
    });

    it('should return attendance records for admin', async () => {
      await seedAttendance();
      const res = await request(app)
        .get('/api/attendance')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      const items = res.body.data;
      expect(Array.isArray(items)).toBe(true);
      expect(items).toHaveLength(1);
    });

    it('should return 403 for student role on GET / (requireRole)', async () => {
      const res = await request(app)
        .get('/api/attendance')
        .set('Authorization', `Bearer ${tokens.student()}`);
      expect(res.status).toBe(403);
    });

    it('should filter by studentId', async () => {
      await seedAttendance({ studentId: 'stu-a' });
      await seedAttendance({ studentId: 'stu-b' });

      const res = await request(app)
        .get('/api/attendance?studentId=stu-a')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      const items = res.body.data;
      expect(items).toHaveLength(1);
      expect(items[0].studentId).toBe('stu-a');
    });
  });

  // --- POST / ---
  describe('POST /api/attendance', () => {
    it('should create attendance record for admin', async () => {
      const res = await request(app)
        .post('/api/attendance')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          studentId: 'stu-1',
          promotionId: 'PROMO-2025',
          date: '2025-06-01',
          status: 'present',
        });
      expect(res.status).toBe(201);
      expect(res.body.status).toBe('present');
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .post('/api/attendance')
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send({
          studentId: 'stu-1',
          promotionId: 'PROMO-2025',
          date: '2025-06-01',
          status: 'present',
        });
      expect(res.status).toBe(403);
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/attendance/:id', () => {
    it('should update attendance record for admin', async () => {
      const record = await seedAttendance();
      const res = await request(app)
        .put(`/api/attendance/${record._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ status: 'absent' });
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('absent');
    });

    it('should return 404 for non-existent record', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/attendance/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ status: 'late' });
      expect(res.status).toBe(404);
    });

    it('should return 403 for student role', async () => {
      const record = await seedAttendance();
      const res = await request(app)
        .put(`/api/attendance/${record._id}`)
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send({ status: 'present' });
      expect(res.status).toBe(403);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/attendance/:id', () => {
    it('should delete attendance record for admin', async () => {
      const record = await seedAttendance();
      const res = await request(app)
        .delete(`/api/attendance/${record._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 404 for non-existent record', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .delete(`/api/attendance/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return 403 for staff role (admin/director only)', async () => {
      const record = await seedAttendance();
      const res = await request(app)
        .delete(`/api/attendance/${record._id}`)
        .set('Authorization', `Bearer ${tokens.staff()}`);
      expect(res.status).toBe(403);
    });
  });

  // --- GET /stats/:studentId ---
  describe('GET /api/attendance/stats/:studentId', () => {
    it('should return stats for admin', async () => {
      await seedAttendance({ studentId: 'stu-stats', status: 'present' });
      await seedAttendance({ studentId: 'stu-stats', status: 'absent' });
      await seedAttendance({ studentId: 'stu-stats', status: 'late' });

      const res = await request(app)
        .get('/api/attendance/stats/stu-stats')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(3);
      expect(res.body.present).toBe(1);
      expect(res.body.absent).toBe(1);
      expect(res.body.late).toBe(1);
      expect(res.body.rate).toBeDefined();
    });

    it('should allow student to view own stats', async () => {
      const studentId = new mongoose.Types.ObjectId().toString();
      await seedAttendance({ studentId, status: 'present' });

      const token = tokens.student(studentId);
      const res = await request(app)
        .get(`/api/attendance/stats/${studentId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(1);
    });

    it('should return 403 when student views another student stats', async () => {
      const myId = new mongoose.Types.ObjectId().toString();
      const otherId = 'other-student';
      await seedAttendance({ studentId: otherId });

      const token = tokens.student(myId);
      const res = await request(app)
        .get(`/api/attendance/stats/${otherId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(403);
    });

    it('should return 100% rate when no records', async () => {
      const res = await request(app)
        .get('/api/attendance/stats/no-records')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(0);
      expect(res.body.rate).toBe(100);
    });
  });
});
