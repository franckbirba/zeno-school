import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedEvent } from './helpers/seed.js';

const app = createApp();

beforeEach(async () => {
  await seedTeams();
});

describe('GET /api/events', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('should return 200 with events for admin', async () => {
    await seedEvent();
    const res = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    const items = res.body.data;
    expect(Array.isArray(items)).toBe(true);
    expect(items.length).toBe(1);
  });
});

describe('GET /api/events/:id', () => {
  it('should return 200 for an existing event', async () => {
    const event = await seedEvent();
    const res = await request(app)
      .get(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Test Event');
  });

  it('should return 404 for non-existent event', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .get(`/api/events/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/events', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app)
      .post('/api/events')
      .send({ name: 'New Event', type: 'workshop', startDate: new Date().toISOString(), endDate: new Date(Date.now() + 3600000).toISOString() });
    expect(res.status).toBe(401);
  });

  it('should return 201 when admin creates an event', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'New Event', type: 'workshop', startDate: new Date().toISOString(), endDate: new Date(Date.now() + 3600000).toISOString() });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('New Event');
    expect(res.body._id).toBeDefined();
  });
});

describe('PUT /api/events/:id', () => {
  it('should return 200 when admin updates an event', async () => {
    const event = await seedEvent();
    const res = await request(app)
      .put(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Updated Event' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Event');
  });

  it('should return 404 for non-existent event', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/events/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Updated' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/events/:id', () => {
  it('should return 401 without auth', async () => {
    const event = await seedEvent();
    const res = await request(app).delete(`/api/events/${event._id}`);
    expect(res.status).toBe(401);
  });

  it('should return 200 when admin deletes an event', async () => {
    const event = await seedEvent();
    const res = await request(app)
      .delete(`/api/events/${event._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
  });

  it('should return 404 for non-existent event', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .delete(`/api/events/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});
