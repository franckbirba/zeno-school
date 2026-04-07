import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedStudent, seedBadge, Achievement } from './helpers/seed.js';

const app = createApp();

beforeEach(async () => {
  await seedTeams();
});

async function seedAchievement(overrides = {}) {
  const student = overrides.studentId ? null : await seedStudent();
  const badge = overrides.badgeId ? null : await seedBadge();
  return Achievement.create({
    studentId: overrides.studentId || student._id,
    badgeId: overrides.badgeId || badge._id,
    title: 'Best Project',
    description: 'Won the hackathon',
    ...overrides,
  });
}

describe('GET /api/achievements', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/achievements');
    expect(res.status).toBe(401);
  });

  it('should return 200 with achievements for admin', async () => {
    await seedAchievement();
    const res = await request(app)
      .get('/api/achievements')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
  });
});

describe('POST /api/achievements', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app)
      .post('/api/achievements')
      .send({ title: 'New Achievement', description: 'Something great' });
    expect(res.status).toBe(401);
  });

  it('should return 201 when admin creates an achievement', async () => {
    const student = await seedStudent();
    const badge = await seedBadge();
    const res = await request(app)
      .post('/api/achievements')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ studentId: student._id.toString(), badgeId: badge._id.toString(), title: 'New Achievement', description: 'Something great' });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('New Achievement');
    expect(res.body._id).toBeDefined();
  });
});

describe('PUT /api/achievements/:id', () => {
  it('should return 200 when admin updates an achievement', async () => {
    const achievement = await seedAchievement();
    const res = await request(app)
      .put(`/api/achievements/${achievement._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ title: 'Updated Achievement' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated Achievement');
  });

  it('should return 404 for non-existent achievement', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/achievements/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ title: 'Updated' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/achievements/:id', () => {
  it('should return 401 without auth', async () => {
    const achievement = await seedAchievement();
    const res = await request(app).delete(`/api/achievements/${achievement._id}`);
    expect(res.status).toBe(401);
  });

  it('should return 200 when admin deletes an achievement', async () => {
    const achievement = await seedAchievement();
    const res = await request(app)
      .delete(`/api/achievements/${achievement._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
  });

  it('should return 404 for non-existent achievement', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .delete(`/api/achievements/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});
