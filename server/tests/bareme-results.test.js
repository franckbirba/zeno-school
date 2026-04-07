import request from 'supertest';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedBaremeResult, seedTeams, BaremeResult } from './helpers/seed.js';

const app = createApp();

describe('/api/bareme-results', () => {
  beforeEach(async () => {
    await seedTeams();
    await BaremeResult.init(); // Ensure unique indexes are built
  });

  describe('GET /api/bareme-results', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/bareme-results');
      expect(res.status).toBe(401);
    });

    it('should list results for admin', async () => {
      await seedBaremeResult();
      const res = await request(app)
        .get('/api/bareme-results')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('should filter by baremeId', async () => {
      await seedBaremeResult({ baremeId: 'b1', studentId: 's1' });
      await seedBaremeResult({ baremeId: 'b2', studentId: 's2' });
      const res = await request(app)
        .get('/api/bareme-results?baremeId=b1')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.body.data).toHaveLength(1);
    });
  });

  describe('GET /api/bareme-results/bareme/:id', () => {
    it('should return all results for a barème', async () => {
      await seedBaremeResult({ baremeId: 'b1', studentId: 's1' });
      await seedBaremeResult({ baremeId: 'b1', studentId: 's2' });
      await seedBaremeResult({ baremeId: 'b2', studentId: 's3' });
      const res = await request(app)
        .get('/api/bareme-results/bareme/b1')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
    });
  });

  describe('POST /api/bareme-results', () => {
    it('should upsert result', async () => {
      const res = await request(app)
        .post('/api/bareme-results')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          studentId: 'student-1',
          baremeId: 'bareme-1',
          moduleCode: 'G-TST-100',
          scores: { criterion_a: { value: 8, validated: true } },
        });
      expect(res.status).toBe(200);
      expect(res.body.studentId).toBe('student-1');

      // Upsert same key with new score
      const res2 = await request(app)
        .post('/api/bareme-results')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          studentId: 'student-1',
          baremeId: 'bareme-1',
          moduleCode: 'G-TST-100',
          scores: { criterion_a: { value: 10, validated: true } },
        });
      expect(res2.status).toBe(200);
      const count = await BaremeResult.countDocuments();
      expect(count).toBe(1);
    });
  });

  describe('POST /api/bareme-results/bulk', () => {
    it('should bulk upsert results', async () => {
      const res = await request(app)
        .post('/api/bareme-results/bulk')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          results: [
            { studentId: 's1', baremeId: 'b1', moduleCode: 'G-TST-100', scores: { a: { value: 5, validated: true } } },
            { studentId: 's2', baremeId: 'b1', moduleCode: 'G-TST-100', scores: { a: { value: 7, validated: true } } },
          ],
        });
      expect(res.status).toBe(200);
      expect(res.body.total).toBe(2);
      const count = await BaremeResult.countDocuments();
      expect(count).toBe(2);
    });

    it('should reject non-array', async () => {
      const res = await request(app)
        .post('/api/bareme-results/bulk')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ results: 'nope' });
      expect(res.status).toBe(400);
    });
  });
});
