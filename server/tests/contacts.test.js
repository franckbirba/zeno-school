import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedContact } from './helpers/seed.js';

const app = createApp();

beforeEach(async () => {
  await seedTeams();
});

describe('GET /api/contacts', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/contacts');
    expect(res.status).toBe(401);
  });

  it('should return 200 with contacts for admin', async () => {
    await seedContact();
    const res = await request(app)
      .get('/api/contacts')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    const items = res.body.data;
    expect(Array.isArray(items)).toBe(true);
    expect(items.length).toBe(1);
  });
});

describe('GET /api/contacts/:id', () => {
  it('should return 200 for an existing contact', async () => {
    const contact = await seedContact();
    const res = await request(app)
      .get(`/api/contacts/${contact._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.firstName).toBe('Test');
  });

  it('should return 404 for non-existent contact', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .get(`/api/contacts/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/contacts', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app)
      .post('/api/contacts')
      .send({ firstName: 'John', lastName: 'Doe', email: 'john@test.com', type: 'lead' });
    expect(res.status).toBe(401);
  });

  it('should return 201 when admin creates a contact', async () => {
    const res = await request(app)
      .post('/api/contacts')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ firstName: 'John', lastName: 'Doe', email: `john-${Date.now()}@test.com`, type: 'lead' });
    expect(res.status).toBe(201);
    expect(res.body.firstName).toBe('John');
    expect(res.body._id).toBeDefined();
  });
});

describe('PUT /api/contacts/:id', () => {
  it('should return 200 when admin updates a contact', async () => {
    const contact = await seedContact();
    const res = await request(app)
      .put(`/api/contacts/${contact._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ firstName: 'Updated' });
    expect(res.status).toBe(200);
    expect(res.body.firstName).toBe('Updated');
  });

  it('should return 404 for non-existent contact', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/contacts/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ firstName: 'Updated' });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/contacts/:id', () => {
  it('should return 401 without auth', async () => {
    const contact = await seedContact();
    const res = await request(app).delete(`/api/contacts/${contact._id}`);
    expect(res.status).toBe(401);
  });

  it('should return 200 when admin deletes a contact', async () => {
    const contact = await seedContact();
    const res = await request(app)
      .delete(`/api/contacts/${contact._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
  });

  it('should return 404 for non-existent contact', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .delete(`/api/contacts/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});
