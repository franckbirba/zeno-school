import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Badge } from './helpers/seed.js';

const app = createApp();

beforeEach(async () => {
  await seedTeams();
});

async function seedBadge(overrides = {}) {
  return Badge.create({
    name: overrides.name || `First Steps ${Date.now()}`,
    description: 'Complete your first module',
    category: 'ACADEMIC',
    xp: 100,
    ...overrides,
  });
}

describe('GET /api/badges', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/badges');
    expect(res.status).toBe(401);
  });

  it('should return 200 with badges for admin', async () => {
    await seedBadge();
    const res = await request(app)
      .get('/api/badges')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
  });
});

describe('POST /api/badges', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app)
      .post('/api/badges')
      .send({ name: 'New Badge', description: 'A badge', category: 'SOCIAL' });
    expect(res.status).toBe(401);
  });

  it('should return 201 when admin creates a badge', async () => {
    const res = await request(app)
      .post('/api/badges')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'New Badge', description: 'A new badge', category: 'SOCIAL' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('New Badge');
    expect(res.body._id).toBeDefined();
  });
});

describe('PUT /api/badges/:id', () => {
  it('should return 200 when admin updates a badge', async () => {
    const badge = await seedBadge();
    const res = await request(app)
      .put(`/api/badges/${badge._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Updated Badge' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Badge');
  });

  it('should return 404 for non-existent badge', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/badges/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Updated' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/badges/:id', () => {
  it('should return 401 without auth', async () => {
    const badge = await seedBadge();
    const res = await request(app).delete(`/api/badges/${badge._id}`);
    expect(res.status).toBe(401);
  });

  it('should return 200 when admin deletes a badge', async () => {
    const badge = await seedBadge();
    const res = await request(app)
      .delete(`/api/badges/${badge._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
  });

  it('should return 404 for non-existent badge', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .delete(`/api/badges/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});
