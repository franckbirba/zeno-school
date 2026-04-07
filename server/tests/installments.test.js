import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Installment } from './helpers/seed.js';

const app = createApp();

beforeEach(async () => {
  await seedTeams();
});

async function seedInstallment(overrides = {}) {
  return Installment.create({
    studentId: overrides.studentId || new mongoose.Types.ObjectId(),
    academicYear: '2025-2026',
    installmentNumber: 1,
    amount: 500000,
    dueDate: new Date('2025-06-01'),
    status: 'pending',
    ...overrides,
  });
}

describe('GET /api/installments', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/installments');
    expect(res.status).toBe(401);
  });

  it('should return 200 with installments for admin', async () => {
    await seedInstallment();
    const res = await request(app)
      .get('/api/installments')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    const items = res.body.data;
    expect(Array.isArray(items)).toBe(true);
    expect(items.length).toBe(1);
  });
});

describe('POST /api/installments', () => {
  it('should return 401 without auth', async () => {
    const studentId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .post('/api/installments')
      .send({ studentId, academicYear: '2025-2026', installmentNumber: 1, amount: 500000, dueDate: '2025-06-01' });
    expect(res.status).toBe(401);
  });

  it('should return 201 when admin creates an installment', async () => {
    const studentId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .post('/api/installments')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ studentId, academicYear: '2025-2026', installmentNumber: 1, amount: 500000, dueDate: '2025-06-01' });
    expect(res.status).toBe(201);
    expect(res.body.amount).toBe(500000);
    expect(res.body._id).toBeDefined();
  });
});

describe('PUT /api/installments/:id', () => {
  it('should return 401 without auth', async () => {
    const inst = await seedInstallment();
    const res = await request(app)
      .put(`/api/installments/${inst._id}`)
      .send({ amount: 600000 });
    expect(res.status).toBe(401);
  });

  it('should return 200 when admin updates an installment', async () => {
    const inst = await seedInstallment();
    const res = await request(app)
      .put(`/api/installments/${inst._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ amount: 600000 });
    expect(res.status).toBe(200);
    expect(res.body.amount).toBe(600000);
  });

  it('should return 404 for non-existent installment', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .put(`/api/installments/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ amount: 100000 });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/installments/:id', () => {
  it('should return 401 without auth', async () => {
    const inst = await seedInstallment();
    const res = await request(app).delete(`/api/installments/${inst._id}`);
    expect(res.status).toBe(401);
  });

  it('should return 200 when admin deletes an installment', async () => {
    const inst = await seedInstallment();
    const res = await request(app)
      .delete(`/api/installments/${inst._id}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should return 404 for non-existent installment', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app)
      .delete(`/api/installments/${fakeId}`)
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});
