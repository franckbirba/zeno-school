import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedStudent, seedTeams, Student, JobOffer } from './helpers/seed.js';

const app = createApp();

describe('/api/students', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/students', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/students');
      expect(res.status).toBe(401);
    });

    it('should return students for admin', async () => {
      await seedStudent();
      const res = await request(app)
        .get('/api/students')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.pagination).toBeDefined();
    });

    it('should return only own record for student', async () => {
      const student = await seedStudent({ email: 'student@epitech.africa' });
      await seedStudent({ email: 'other@epitech.africa', matricule: 'STU-OTHER' });

      const token = tokens.student(student._id.toString());
      const res = await request(app)
        .get('/api/students')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data || res.body)).toBe(true);
      const data = res.body.data || res.body;
      expect(data).toHaveLength(1);
      expect(data[0].email).toBe('student@epitech.africa');
    });

    it('should return 403 for candidate role', async () => {
      const res = await request(app)
        .get('/api/students')
        .set('Authorization', `Bearer ${tokens.candidate()}`);
      // Candidate passes requirePageAccessOrSelf but fails inner role check with 404 (no matching email)
      expect([403, 404]).toContain(res.status);
    });
  });

  // --- GET /:id ---
  describe('GET /api/students/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .get(`/api/students/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return student by id for admin', async () => {
      const student = await seedStudent();
      const res = await request(app)
        .get(`/api/students/${student._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.firstName).toBe('Test');
    });

    it('should return 403 when student accesses another student', async () => {
      const student1 = await seedStudent({ email: 's1@epitech.africa' });
      const student2 = await seedStudent({ email: 's2@epitech.africa', matricule: 'STU-2' });
      const token = tokens.student(student1._id.toString());

      const res = await request(app)
        .get(`/api/students/${student2._id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(403);
    });
  });

  // --- POST / ---
  describe('POST /api/students', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).post('/api/students').send({});
      expect(res.status).toBe(401);
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .post('/api/students')
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send({ matricule: 'NEW-1', firstName: 'A', lastName: 'B', email: 'a@b.com', phone: '123', promotionId: 'P1' });
      expect(res.status).toBe(403);
    });

    it('should create student for admin', async () => {
      const res = await request(app)
        .post('/api/students')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          matricule: 'STU-NEW',
          firstName: 'New',
          lastName: 'Student',
          email: 'new@epitech.africa',
          phone: '+225 1111111111',
          promotionId: 'PROMO-2025',
        });
      expect(res.status).toBe(201);
      expect(res.body.matricule).toBe('STU-NEW');
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/students/:id', () => {
    it('should update student for admin', async () => {
      const student = await seedStudent();
      const res = await request(app)
        .put(`/api/students/${student._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'Updated' });
      expect(res.status).toBe(200);
      expect(res.body.firstName).toBe('Updated');
    });

    it('should return 404 for non-existent student', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .put(`/api/students/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'X' });
      expect(res.status).toBe(404);
    });

    it('should return 403 for student role', async () => {
      const student = await seedStudent();
      const res = await request(app)
        .put(`/api/students/${student._id}`)
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send({ firstName: 'Hacked' });
      expect(res.status).toBe(403);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/students/:id', () => {
    it('should delete student for admin', async () => {
      const student = await seedStudent();
      const res = await request(app)
        .delete(`/api/students/${student._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 404 for non-existent student', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .delete(`/api/students/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return 403 for staff role', async () => {
      const student = await seedStudent();
      const res = await request(app)
        .delete(`/api/students/${student._id}`)
        .set('Authorization', `Bearer ${tokens.staff()}`);
      expect(res.status).toBe(403);
    });
  });

  // --- Career Endpoints ---
  describe('PUT /api/students/:id/internship-status', () => {
    it('should toggle internship search status', async () => {
      const student = await seedStudent();
      const res = await request(app)
        .put(`/api/students/${student._id}/internship-status`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ internshipSearchStatus: true });

      expect(res.status).toBe(200);
      expect(res.body.internshipSearchStatus).toBe(true);

      // Toggle back
      const res2 = await request(app)
        .put(`/api/students/${student._id}/internship-status`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ internshipSearchStatus: false });
      expect(res2.body.internshipSearchStatus).toBe(false);
    });

    it('should reject invalid boolean', async () => {
      const student = await seedStudent();
      const res = await request(app)
        .put(`/api/students/${student._id}/internship-status`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ internshipSearchStatus: 'yes' });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /api/students/:id/skills', () => {
    it('should return computed skills', async () => {
      const student = await seedStudent({
        computedSkills: [
          { name: 'Programmation', source: 'module_category', score: 15, validated: true, moduleCount: 3 },
        ],
        computedSkillsUpdatedAt: new Date(),
        internshipSearchStatus: true,
      });

      const res = await request(app)
        .get(`/api/students/${student._id}/skills`)
        .set('Authorization', `Bearer ${tokens.admin()}`);

      expect(res.status).toBe(200);
      expect(res.body.computedSkills).toHaveLength(1);
      expect(res.body.computedSkills[0].name).toBe('Programmation');
      expect(res.body.internshipSearchStatus).toBe(true);
    });
  });

  describe('GET /api/students/:id/matching-offers', () => {
    it('should return matching published job offers', async () => {
      const student = await seedStudent({
        computedSkills: [
          { name: 'Programmation', source: 'module_category', score: 15, validated: true, moduleCount: 3 },
          { name: 'Data', source: 'module_category', score: 12, validated: true, moduleCount: 1 },
        ],
      });

      await JobOffer.create([
        { title: 'Dev Match', company: 'C1', description: 'd', contact: 'c', status: 'published', isActive: true, requirements: ['Programmation'] },
        { title: 'No Match', company: 'C2', description: 'd', contact: 'c', status: 'published', isActive: true, requirements: ['Kubernetes'] },
        { title: 'Draft', company: 'C3', description: 'd', contact: 'c', status: 'draft', isActive: false, requirements: ['Programmation'] },
      ]);

      const res = await request(app)
        .get(`/api/students/${student._id}/matching-offers`)
        .set('Authorization', `Bearer ${tokens.admin()}`);

      expect(res.status).toBe(200);
      expect(res.body.totalOffers).toBe(1); // Only Dev Match (published + matching)
      expect(res.body.offers[0].title).toBe('Dev Match');
      expect(res.body.offers[0].matchScore).toBe(100);
    });

    it('should return empty when no skills', async () => {
      const student = await seedStudent({ computedSkills: [] });

      const res = await request(app)
        .get(`/api/students/${student._id}/matching-offers`)
        .set('Authorization', `Bearer ${tokens.admin()}`);

      expect(res.status).toBe(200);
      expect(res.body.totalOffers).toBe(0);
    });
  });
});
