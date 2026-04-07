import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, JobOffer } from './helpers/seed.js';

const app = createApp();

beforeEach(async () => {
  await seedTeams();
});

async function seedJobOffer(overrides = {}) {
  return JobOffer.create({
    title: 'Software Engineer',
    company: 'TechCorp',
    description: 'A great job opportunity',
    contact: 'hr@techcorp.com',
    location: 'Abidjan',
    type: 'internship',
    isActive: true,
    ...overrides,
  });
}

describe('GET /api/job-offers', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/job-offers');
    expect(res.status).toBe(401);
  });

  it('should return 200 with job offers for admin', async () => {
    await seedJobOffer();
    const res = await request(app)
      .get('/api/job-offers')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
  });
});

describe('GET /api/job-offers/:id', () => {
  it('should return 200 for an existing job offer', async () => {
    const offer = await seedJobOffer();
    const res = await request(app)
      .get(`/api/job-offers/${offer._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Software Engineer');
  });

  it('should return 404 for non-existent job offer', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .get(`/api/job-offers/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/job-offers', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app)
      .post('/api/job-offers')
      .send({ title: 'DevOps Engineer', company: 'CloudCo', description: 'DevOps role', contact: 'hr@cloudco.com' });
    expect(res.status).toBe(401);
  });

  it('should return 201 when admin creates a job offer', async () => {
    const res = await request(app)
      .post('/api/job-offers')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ title: 'DevOps Engineer', company: 'CloudCo', description: 'DevOps role', contact: 'hr@cloudco.com', location: 'Remote', type: 'cdi' });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('DevOps Engineer');
    expect(res.body._id).toBeDefined();
  });
});

describe('PUT /api/job-offers/:id', () => {
  it('should return 200 when admin updates a job offer', async () => {
    const offer = await seedJobOffer();
    const res = await request(app)
      .put(`/api/job-offers/${offer._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ title: 'Senior Software Engineer' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Senior Software Engineer');
  });

  it('should return 404 for non-existent job offer', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/job-offers/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ title: 'Updated' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/job-offers/:id', () => {
  it('should return 401 without auth', async () => {
    const offer = await seedJobOffer();
    const res = await request(app).delete(`/api/job-offers/${offer._id}`);
    expect(res.status).toBe(401);
  });

  it('should return 200 when admin deletes a job offer', async () => {
    const offer = await seedJobOffer();
    const res = await request(app)
      .delete(`/api/job-offers/${offer._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
  });

  it('should return 404 for non-existent job offer', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .delete(`/api/job-offers/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});
