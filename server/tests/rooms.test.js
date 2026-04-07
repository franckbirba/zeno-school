import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedRoom, seedBuilding } from './helpers/seed.js';

const app = createApp();

beforeEach(async () => {
  await seedTeams();
});

describe('GET /api/rooms', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/rooms');
    expect(res.status).toBe(401);
  });

  it('should return 200 with rooms for admin', async () => {
    await seedRoom();
    const res = await request(app)
      .get('/api/rooms')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
  });
});

describe('GET /api/rooms/:id', () => {
  it('should return 200 for an existing room', async () => {
    const room = await seedRoom();
    const res = await request(app)
      .get(`/api/rooms/${room._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Room A');
  });

  it('should return 404 for non-existent room', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .get(`/api/rooms/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/rooms', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app)
      .post('/api/rooms')
      .send({ name: 'Room B', buildingId: new mongoose.Types.ObjectId().toString() });
    expect(res.status).toBe(401);
  });

  it('should return 201 when admin creates a room with valid building', async () => {
    const building = await seedBuilding();
    const res = await request(app)
      .post('/api/rooms')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Room B', code: `ROOM-POST-${Date.now()}`, buildingId: building._id.toString(), capacity: 25, type: 'classroom' });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Room B');
    expect(res.body._id).toBeDefined();
  });
});

describe('PUT /api/rooms/:id', () => {
  it('should return 200 when admin updates a room', async () => {
    const room = await seedRoom();
    const res = await request(app)
      .put(`/api/rooms/${room._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Updated Room' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Room');
  });

  it('should return 404 for non-existent room', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/rooms/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Updated' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/rooms/:id', () => {
  it('should return 401 without auth', async () => {
    const room = await seedRoom();
    const res = await request(app).delete(`/api/rooms/${room._id}`);
    expect(res.status).toBe(401);
  });

  it('should return 200 when admin deletes a room', async () => {
    const room = await seedRoom();
    const res = await request(app)
      .delete(`/api/rooms/${room._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
  });

  it('should return 404 for non-existent room', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .delete(`/api/rooms/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});
