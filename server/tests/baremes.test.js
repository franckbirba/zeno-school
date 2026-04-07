import request from 'supertest';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedBareme, seedTeams, Bareme } from './helpers/seed.js';

const app = createApp();

describe('/api/baremes', () => {
  beforeEach(async () => {
    await seedTeams();
    await Bareme.init(); // Ensure unique indexes are built
  });

  describe('GET /api/baremes', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/baremes');
      expect(res.status).toBe(401);
    });

    it('should return baremes for admin', async () => {
      await seedBareme();
      const res = await request(app)
        .get('/api/baremes')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('should filter by campus', async () => {
      await seedBareme({ campus: 'ABJ' });
      await seedBareme({ sauronId: 'bareme-other', campus: 'COT' });
      const res = await request(app)
        .get('/api/baremes?campus=ABJ')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].campus).toBe('ABJ');
    });

    it('should filter by module', async () => {
      await seedBareme({ modules: ['G-TST-100'] });
      await seedBareme({ sauronId: 'bareme-other', modules: ['G-OTH-200'] });
      const res = await request(app)
        .get('/api/baremes?module=G-TST-100')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('should return 403 for student', async () => {
      const res = await request(app)
        .get('/api/baremes')
        .set('Authorization', `Bearer ${tokens.student()}`);
      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/baremes', () => {
    it('should create bareme for admin', async () => {
      const res = await request(app)
        .post('/api/baremes')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          sauronId: '999',
          title: 'New Bareme',
          modules: ['G-TST-100'],
          activities: [],
          criteria: [{ name: 'test', category: 'basic', block: 'A' }],
          campus: 'ABJ',
          academicYear: 2025,
        });
      expect(res.status).toBe(201);
      expect(res.body.title).toBe('New Bareme');
    });

    it('should reject duplicate sauronId', async () => {
      await seedBareme({ sauronId: 'dup-1' });
      const res = await request(app)
        .post('/api/baremes')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ sauronId: 'dup-1', title: 'Dup' });
      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/baremes/:id', () => {
    it('should update bareme', async () => {
      const bareme = await seedBareme();
      const res = await request(app)
        .put(`/api/baremes/${bareme._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ title: 'Updated Title' });
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Updated Title');
    });
  });

  describe('DELETE /api/baremes/:id', () => {
    it('should delete bareme for admin', async () => {
      const bareme = await seedBareme();
      const res = await request(app)
        .delete(`/api/baremes/${bareme._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      const count = await Bareme.countDocuments();
      expect(count).toBe(0);
    });

    it('should return 403 for staff', async () => {
      const bareme = await seedBareme();
      const res = await request(app)
        .delete(`/api/baremes/${bareme._id}`)
        .set('Authorization', `Bearer ${tokens.staff()}`);
      expect(res.status).toBe(403);
    });
  });
});
