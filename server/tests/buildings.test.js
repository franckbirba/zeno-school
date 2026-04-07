import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedBuilding } from './helpers/seed.js';

const app = createApp();

beforeEach(async () => {
  await seedTeams();
});

describe('GET /api/buildings', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/buildings');
    expect(res.status).toBe(401);
  });

  it('should return 200 with buildings for admin', async () => {
    await seedBuilding();
    const res = await request(app)
      .get('/api/buildings')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
  });
});

describe('GET /api/buildings/:id', () => {
  it('should return 200 for an existing building', async () => {
    const building = await seedBuilding();
    const res = await request(app)
      .get(`/api/buildings/${building._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Building A');
  });

  it('should return 404 for non-existent building', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .get(`/api/buildings/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/buildings', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app)
      .post('/api/buildings')
      .send({ name: 'Building B', code: 'B2' });
    expect(res.status).toBe(401);
  });

  it('should return 201 when admin creates a building', async () => {
    const res = await request(app)
      .post('/api/buildings')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Building B', code: `B-${Date.now()}`, address: '456 Test Ave' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Building B');
    expect(res.body._id).toBeDefined();
  });
});

describe('PUT /api/buildings/:id', () => {
  it('should return 200 when admin updates a building', async () => {
    const building = await seedBuilding();
    const res = await request(app)
      .put(`/api/buildings/${building._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Updated Building' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Building');
  });

  it('should return 404 for non-existent building', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/buildings/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Updated' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/buildings/:id', () => {
  it('should return 401 without auth', async () => {
    const building = await seedBuilding();
    const res = await request(app).delete(`/api/buildings/${building._id}`);
    expect(res.status).toBe(401);
  });

  it('should return 200 when admin deletes a building with no rooms', async () => {
    const building = await seedBuilding();
    const res = await request(app)
      .delete(`/api/buildings/${building._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
  });

  it('should return 404 for non-existent building', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .delete(`/api/buildings/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});
