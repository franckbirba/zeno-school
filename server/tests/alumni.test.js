import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedAlumni } from './helpers/seed.js';

const app = createApp();

beforeEach(async () => {
  await seedTeams();
});

describe('GET /api/alumni', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/alumni');
    expect(res.status).toBe(401);
  });

  it('should return 200 with alumni for admin', async () => {
    await seedAlumni();
    const res = await request(app)
      .get('/api/alumni')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    const items = res.body.data;
    expect(Array.isArray(items)).toBe(true);
    expect(items.length).toBe(1);
  });
});

describe('GET /api/alumni/:id', () => {
  it('should return 200 for an existing alumni', async () => {
    const alumni = await seedAlumni();
    const res = await request(app)
      .get(`/api/alumni/${alumni._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.firstName).toBe('Test');
  });

  it('should return 404 for non-existent alumni', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .get(`/api/alumni/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/alumni', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app)
      .post('/api/alumni')
      .send({ firstName: 'Jane', lastName: 'Doe', email: 'jane@test.com', promotion: 'Tek3 2024', graduationYear: 2024 });
    expect(res.status).toBe(401);
  });

  it('should return 201 when admin creates an alumni', async () => {
    const res = await request(app)
      .post('/api/alumni')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ firstName: 'Jane', lastName: 'Doe', email: `jane-${Date.now()}@test.com`, promotion: 'Tek3 2024', graduationYear: 2024 });
    expect(res.status).toBe(201);
    expect(res.body.firstName).toBe('Jane');
    expect(res.body._id).toBeDefined();
  });
});

describe('PUT /api/alumni/:id', () => {
  it('should return 200 when admin updates an alumni', async () => {
    const alumni = await seedAlumni();
    const res = await request(app)
      .put(`/api/alumni/${alumni._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ firstName: 'Updated' });
    expect(res.status).toBe(200);
    expect(res.body.firstName).toBe('Updated');
  });

  it('should return 404 for non-existent alumni', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/alumni/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ firstName: 'Updated' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/alumni/:id', () => {
  it('should return 401 without auth', async () => {
    const alumni = await seedAlumni();
    const res = await request(app).delete(`/api/alumni/${alumni._id}`);
    expect(res.status).toBe(401);
  });

  it('should return 200 when admin deletes an alumni', async () => {
    const alumni = await seedAlumni();
    const res = await request(app)
      .delete(`/api/alumni/${alumni._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
  });

  it('should return 404 for non-existent alumni', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .delete(`/api/alumni/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});
