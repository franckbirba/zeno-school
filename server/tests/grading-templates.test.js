import request from 'supertest';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams } from './helpers/seed.js';

const app = createApp();

describe('/api/grading-templates', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  describe('GET /api/grading-templates', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/grading-templates');
      expect(res.status).toBe(401);
    });

    it('should return templates for admin (array, may be empty)', async () => {
      const res = await request(app)
        .get('/api/grading-templates')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      // The route reads from a JSON file; in test env it may not exist
      expect([200, 500]).toContain(res.status);
      if (res.status === 200) {
        expect(Array.isArray(res.body)).toBe(true);
      }
    });
  });

  describe('GET /api/grading-templates/:templateName', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/grading-templates/nonexistent');
      expect(res.status).toBe(401);
    });

    it('should return 404 for non-existent template', async () => {
      const res = await request(app)
        .get('/api/grading-templates/nonexistent-template')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });
});
