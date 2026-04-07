import request from 'supertest';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';

const app = createApp();

describe('/api/monitoring', () => {
  describe('GET /api/monitoring/services', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/monitoring/services');
      expect(res.status).toBe(401);
    });

    it('should return 403 for non-admin role', async () => {
      const res = await request(app)
        .get('/api/monitoring/services')
        .set('Authorization', `Bearer ${tokens.staff()}`);
      expect(res.status).toBe(403);
    });

    it('should return services health for admin', async () => {
      const res = await request(app)
        .get('/api/monitoring/services')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.services).toBeDefined();
      expect(Array.isArray(res.body.services)).toBe(true);
      expect(res.body.timestamp).toBeDefined();
      expect(res.body.overallStatus).toBeDefined();
    });

    it('should return services health for director', async () => {
      const res = await request(app)
        .get('/api/monitoring/services')
        .set('Authorization', `Bearer ${tokens.director()}`);
      expect(res.status).toBe(200);
      expect(res.body.services).toBeDefined();
    });
  });
});
