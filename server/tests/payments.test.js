import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, seedPayment, Payment } from './helpers/seed.js';

const app = createApp();

beforeEach(async () => {
  await seedTeams();
});

describe('GET /api/payments', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/payments');
    expect(res.status).toBe(401);
  });

  it('should return 200 with payments for admin', async () => {
    await seedPayment();
    const res = await request(app)
      .get('/api/payments')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    const items = res.body.data;
    expect(Array.isArray(items)).toBe(true);
    expect(items.length).toBe(1);
  });
});

describe('POST /api/payments', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app)
      .post('/api/payments')
      .send({ studentId: 'stu-1', amount: 100000, method: 'cash' });
    expect(res.status).toBe(401);
  });

  it('should return 201 when admin creates a payment', async () => {
    const res = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ studentId: 'stu-1', amount: 250000, method: 'bank_transfer' });
    expect(res.status).toBe(201);
    expect(res.body.amount).toBe(250000);
    expect(res.body._id).toBeDefined();
  });
});

describe('PUT /api/payments/:id', () => {
  it('should return 401 without auth', async () => {
    const payment = await seedPayment();
    const res = await request(app)
      .put(`/api/payments/${payment._id}`)
      .send({ amount: 600000 });
    expect(res.status).toBe(401);
  });

  it('should return 200 when admin updates a payment', async () => {
    const payment = await seedPayment();
    const res = await request(app)
      .put(`/api/payments/${payment._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ amount: 600000 });
    expect(res.status).toBe(200);
    expect(res.body.amount).toBe(600000);
  });

  it('should return 404 for non-existent payment', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/payments/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ amount: 100000 });
    expect(res.status).toBe(404);
  });
});
