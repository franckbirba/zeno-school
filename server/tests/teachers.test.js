import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Teacher } from './helpers/seed.js';

const app = createApp();

async function seedTeacher(overrides = {}) {
  return Teacher.create({
    firstName: 'John',
    lastName: 'Doe',
    email: overrides.email || `teacher-${Date.now()}@epitech.africa`,
    phone: '+225 0000000000',
    contractType: 'vacation',
    availability: 'available',
    status: 'active',
    specialties: ['JavaScript'],
    ...overrides,
  });
}

describe('/api/teachers', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/teachers', () => {
    it('should return 200 without auth (no auth middleware on this route)', async () => {
      await seedTeacher();
      const res = await request(app).get('/api/teachers');
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it('should return teachers for admin', async () => {
      await seedTeacher();
      const res = await request(app)
        .get('/api/teachers')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body).toHaveLength(1);
    });

    it('should return teachers for staff', async () => {
      await seedTeacher();
      const res = await request(app)
        .get('/api/teachers')
        .set('Authorization', `Bearer ${tokens.staff()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  // --- GET /:id ---
  describe('GET /api/teachers/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/teachers/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return teacher by id', async () => {
      const teacher = await seedTeacher();
      const res = await request(app)
        .get(`/api/teachers/${teacher._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.firstName).toBe('John');
    });
  });

  // --- POST / ---
  describe('POST /api/teachers', () => {
    it('should return 201 without auth (no auth middleware on this route)', async () => {
      const res = await request(app)
        .post('/api/teachers')
        .send({
          firstName: 'NoAuth',
          lastName: 'Teacher',
          email: 'noauth-teacher@epitech.africa',
          specialties: ['Python'],
        });
      expect(res.status).toBe(201);
    });

    it('should create teacher for admin', async () => {
      const res = await request(app)
        .post('/api/teachers')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          firstName: 'New',
          lastName: 'Teacher',
          email: 'new-teacher@epitech.africa',
          specialties: ['Python'],
        });
      expect(res.status).toBe(201);
      expect(res.body.email).toBe('new-teacher@epitech.africa');
    });

    it('should return 400 for duplicate email', async () => {
      await seedTeacher({ email: 'dup@epitech.africa' });
      const res = await request(app)
        .post('/api/teachers')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'A', lastName: 'B', email: 'dup@epitech.africa' });
      expect(res.status).toBe(400);
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/teachers/:id', () => {
    it('should update teacher for admin', async () => {
      const teacher = await seedTeacher();
      const res = await request(app)
        .put(`/api/teachers/${teacher._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'Updated' });
      expect(res.status).toBe(200);
      expect(res.body.firstName).toBe('Updated');
    });

    it('should return 404 for non-existent teacher', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/teachers/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'X' });
      expect(res.status).toBe(404);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/teachers/:id', () => {
    it('should delete teacher for admin', async () => {
      const teacher = await seedTeacher();
      const res = await request(app)
        .delete(`/api/teachers/${teacher._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 404 for non-existent teacher', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/teachers/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });
});
