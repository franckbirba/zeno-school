import request from 'supertest';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedAdminUser, seedCandidate, User } from './helpers/seed.js';

const app = createApp();

describe('POST /api/auth/login', () => {
  it('should return 400 if email or password missing', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@test.com' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('should return 401 for unknown email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  it('should return 401 for wrong password', async () => {
    await seedAdminUser();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@epitech.africa', password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });

  it('should return 200 with token for valid credentials', async () => {
    await seedAdminUser();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@epitech.africa', password: 'admin123' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
    expect(res.body.userType).toBe('user');
  });
});

describe('GET /api/auth/me', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('should return current user for authenticated admin', async () => {
    const user = await seedAdminUser();
    const token = tokens.admin();
    // The token has a random id; we need a token whose id matches the DB user
    const { generateTestToken } = await import('./helpers/auth.js');
    const validToken = generateTestToken({ id: user._id.toString(), role: 'admin', type: 'user' });

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${validToken}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe('admin@epitech.africa');
  });

  it('should return 404 if user not found in DB', async () => {
    // Token has a valid format but user does not exist in DB
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(404);
  });
});

describe('POST /api/auth/register/candidate', () => {
  it('should create a new candidate account', async () => {
    const res = await request(app)
      .post('/api/auth/register/candidate')
      .send({
        firstName: 'New',
        lastName: 'Candidate',
        email: 'newcandidate@test.com',
        phone: '+225 0000000000',
        password: 'securepass123',
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.candidate).toBeDefined();
    expect(res.body.candidate.password).toBeUndefined();
  });

  it('should return 400 for duplicate email', async () => {
    await seedCandidate({ email: 'dup@test.com' });
    const res = await request(app)
      .post('/api/auth/register/candidate')
      .send({
        firstName: 'Dup',
        lastName: 'Candidate',
        email: 'dup@test.com',
        phone: '+225 0000000000',
        password: 'securepass123',
      });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/change-password', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app)
      .post('/api/auth/change-password')
      .send({ oldPassword: 'old', newPassword: 'new' });
    expect(res.status).toBe(401);
  });

  it('should return 400 if fields missing', async () => {
    const res = await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${tokens.admin()}`)
      .send({ oldPassword: 'admin123' });
    expect(res.status).toBe(400);
  });

  it('should change password for valid request', async () => {
    const user = await seedAdminUser();
    const { generateTestToken } = await import('./helpers/auth.js');
    const token = generateTestToken({ id: user._id.toString(), role: 'admin', type: 'user' });

    const res = await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ oldPassword: 'admin123', newPassword: 'newpass456' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('should return 401 for wrong old password', async () => {
    const user = await seedAdminUser();
    const { generateTestToken } = await import('./helpers/auth.js');
    const token = generateTestToken({ id: user._id.toString(), role: 'admin', type: 'user' });

    const res = await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({ oldPassword: 'wrongold', newPassword: 'newpass456' });
    expect(res.status).toBe(401);
  });
});

describe('POST /api/auth/logout', () => {
  it('should return success for authenticated user', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe('POST /api/auth/refresh-token', () => {
  it('should return 401 without auth', async () => {
    const res = await request(app).post('/api/auth/refresh-token');
    expect(res.status).toBe(401);
  });

  it('should return a new token', async () => {
    const res = await request(app)
      .post('/api/auth/refresh-token')
      .set('Authorization', `Bearer ${tokens.admin()}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
  });
});
