import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Inventory } from './helpers/seed.js';

const app = createApp();

let invCounter = 0;

beforeEach(async () => {
  await seedTeams();
});

async function seedInventoryItem(overrides = {}) {
  invCounter++;
  return Inventory.create({
    code: overrides.code || `INV-TEST-${invCounter}-${Date.now()}`,
    name: overrides.name || 'Projector',
    category: 'projector',
    quantity: 1,
    status: 'operational',
    ...overrides,
  });
}

describe('GET /api/inventory', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/inventory');
    expect(res.status).toBe(401);
  });

  it('should return 200 with inventory items for admin', async () => {
    await seedInventoryItem();
    const res = await request(app)
      .get('/api/inventory')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    const items = res.body.data;
    expect(Array.isArray(items)).toBe(true);
    expect(items.length).toBe(1);
  });
});

describe('GET /api/inventory/:id', () => {
  it('should return 200 for an existing item', async () => {
    const item = await seedInventoryItem();
    const res = await request(app)
      .get(`/api/inventory/${item._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Projector');
  });

  it('should return 404 for non-existent item', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .get(`/api/inventory/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/inventory', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app)
      .post('/api/inventory')
      .send({ code: 'INV-AUTH-TEST', name: 'Laptop', category: 'laptop' });
    expect(res.status).toBe(401);
  });

  it('should return 201 when admin creates an inventory item', async () => {
    const res = await request(app)
      .post('/api/inventory')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ code: `INV-CREATE-${Date.now()}`, name: 'Laptop', category: 'laptop', quantity: 5 });
    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Laptop');
    expect(res.body._id).toBeDefined();
  });
});

describe('PUT /api/inventory/:id', () => {
  it('should return 200 when admin updates an inventory item', async () => {
    const item = await seedInventoryItem();
    const res = await request(app)
      .put(`/api/inventory/${item._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Updated Projector' });
    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Projector');
  });

  it('should return 404 for non-existent item', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/inventory/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ name: 'Updated' });
    expect(res.status).toBe(404);
  });
});
