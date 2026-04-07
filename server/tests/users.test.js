import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedAdminUser, User } from './helpers/seed.js';

const app = createApp();

describe('/api/users', () => {
  // --- GET / ---
  describe('GET /api/users', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/users');
      expect(res.status).toBe(401);
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${tokens.student()}`);
      expect(res.status).toBe(403);
    });

    it('should return users for admin', async () => {
      await seedAdminUser();
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
      // password should be excluded
      expect(res.body[0].password).toBeUndefined();
    });

    it('should return users for director', async () => {
      await seedAdminUser();
      const res = await request(app)
        .get('/api/users')
        .set('Authorization', `Bearer ${tokens.director()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  // --- GET /:id ---
  describe('GET /api/users/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/users/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return user by id for admin', async () => {
      const user = await seedAdminUser();
      const res = await request(app)
        .get(`/api/users/${user._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.email).toBe('admin@epitech.africa');
      expect(res.body.password).toBeUndefined();
    });
  });

  // --- POST / ---
  describe('POST /api/users', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).post('/api/users').send({});
      expect(res.status).toBe(401);
    });

    it('should return 403 for student role', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${tokens.student()}`)
        .send({ email: 'new@epitech.africa', role: 'staff', firstName: 'A', lastName: 'B' });
      expect(res.status).toBe(403);
    });

    it('should create user for admin', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ email: 'new@epitech.africa', role: 'staff', firstName: 'New', lastName: 'User' });
      expect(res.status).toBe(201);
      expect(res.body.email).toBe('new@epitech.africa');
      expect(res.body.role).toBe('staff');
      expect(res.body.password).toBeUndefined();
    });

    it('should return 400 when email is missing', async () => {
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ role: 'staff' });
      expect(res.status).toBe(400);
    });

    it('should return 400 for duplicate email', async () => {
      await seedAdminUser();
      const res = await request(app)
        .post('/api/users')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ email: 'admin@epitech.africa', role: 'staff', firstName: 'A', lastName: 'B' });
      expect(res.status).toBe(400);
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/users/:id', () => {
    it('should update user for admin', async () => {
      const user = await seedAdminUser();
      const res = await request(app)
        .put(`/api/users/${user._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'Updated' });
      expect(res.status).toBe(200);
      expect(res.body.firstName).toBe('Updated');
    });

    it('should return 404 for non-existent user', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/users/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ firstName: 'X' });
      expect(res.status).toBe(404);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/users/:id', () => {
    it('should delete user for admin', async () => {
      const user = await seedAdminUser();
      const res = await request(app)
        .delete(`/api/users/${user._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 404 for non-existent user', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/users/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return 403 for student role', async () => {
      const user = await seedAdminUser();
      const res = await request(app)
        .delete(`/api/users/${user._id}`)
        .set('Authorization', `Bearer ${tokens.student()}`);
      expect(res.status).toBe(403);
    });
  });
});
