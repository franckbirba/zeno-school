import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedStudent, DisciplinaryCouncil } from './helpers/seed.js';

const app = createApp();

const validPromoId = () => new mongoose.Types.ObjectId();

async function seedDisciplinaryCouncil(overrides = {}) {
  const student = await seedStudent({ promotionId: validPromoId().toString() });
  return DisciplinaryCouncil.create({
    incident: {
      description: 'Test incident',
      category: 'misconduct',
      date: new Date(),
      reportedBy: 'Admin',
    },
    student: {
      studentId: student._id,
      matricule: student.matricule,
      name: `${student.firstName} ${student.lastName}`,
      email: student.email,
      promotionId: new mongoose.Types.ObjectId(student.promotionId),
    },
    status: 'incident_reported',
    ...overrides,
  });
}

describe('/api/disciplinary-councils', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/disciplinary-councils', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/disciplinary-councils');
      expect(res.status).toBe(401);
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .get('/api/disciplinary-councils')
        .set('Authorization', `Bearer ${tokens.student()}`);
      expect(res.status).toBe(403);
    });

    it('should return councils for admin', async () => {
      await seedDisciplinaryCouncil();
      const res = await request(app)
        .get('/api/disciplinary-councils')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.councils).toBeDefined();
      expect(Array.isArray(res.body.councils)).toBe(true);
    });
  });

  // --- GET /:id ---
  describe('GET /api/disciplinary-councils/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/disciplinary-councils/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return council by id', async () => {
      const council = await seedDisciplinaryCouncil();
      const res = await request(app)
        .get(`/api/disciplinary-councils/${council._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.council).toBeDefined();
    });
  });

  // --- POST / ---
  describe('POST /api/disciplinary-councils', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).post('/api/disciplinary-councils').send({});
      expect(res.status).toBe(401);
    });

    it('should create council for admin', async () => {
      const student = await seedStudent({ promotionId: validPromoId().toString() });
      const res = await request(app)
        .post('/api/disciplinary-councils')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          studentId: student._id.toString(),
          incident: {
            description: 'Cheating during exam',
            category: 'cheating',
            date: new Date().toISOString(),
          },
        });
      expect(res.status).toBe(201);
      expect(res.body.council).toBeDefined();
    });

    it('should return 400 when required fields missing', async () => {
      const res = await request(app)
        .post('/api/disciplinary-councils')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ incident: { description: 'No category' } });
      expect(res.status).toBe(400);
    });

    it('should return 404 for non-existent student', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post('/api/disciplinary-councils')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          studentId: fakeId,
          incident: { description: 'Test', category: 'misconduct' },
        });
      expect(res.status).toBe(404);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/disciplinary-councils/:id', () => {
    it('should delete council for admin', async () => {
      const council = await seedDisciplinaryCouncil();
      const res = await request(app)
        .delete(`/api/disciplinary-councils/${council._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should return 404 for non-existent council', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/disciplinary-councils/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return 400 when deleting a decided council', async () => {
      const council = await seedDisciplinaryCouncil();
      council.status = 'decided';
      await council.save();
      const res = await request(app)
        .delete(`/api/disciplinary-councils/${council._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
    });
  });
});
