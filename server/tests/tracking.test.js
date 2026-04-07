import request from 'supertest';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';

const app = createApp();

describe('/api/tracking', () => {
  describe('POST /api/tracking/events', () => {
    it('should accept events without auth (optionalAuth)', async () => {
      const res = await request(app)
        .post('/api/tracking/events')
        .send({
          events: [
            { event: 'page_view', data: { page: '/home' } },
          ],
        });
      expect(res.status).toBe(200);
      expect(res.body.received).toBe(1);
    });

    it('should return 400 if events array is missing', async () => {
      const res = await request(app)
        .post('/api/tracking/events')
        .send({});
      expect(res.status).toBe(400);
    });

    it('should return 400 if events is empty array', async () => {
      const res = await request(app)
        .post('/api/tracking/events')
        .send({ events: [] });
      expect(res.status).toBe(400);
    });

    it('should accept events with auth', async () => {
      const res = await request(app)
        .post('/api/tracking/events')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          events: [
            { event: 'click', data: { target: 'button' } },
            { event: 'page_view', data: { page: '/dashboard' } },
          ],
        });
      expect(res.status).toBe(200);
      expect(res.body.received).toBe(2);
    });
  });

  describe('GET /api/tracking/dashboard', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/tracking/dashboard');
      expect(res.status).toBe(401);
    });

    it('should return stats for admin', async () => {
      const res = await request(app)
        .get('/api/tracking/dashboard')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
    });
  });

  describe('GET /api/tracking/funnel', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/tracking/funnel');
      expect(res.status).toBe(401);
    });

    it('should return funnel stats for admin', async () => {
      const res = await request(app)
        .get('/api/tracking/funnel')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
    });
  });
});
