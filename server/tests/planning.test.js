import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Planning } from './helpers/seed.js';

const app = createApp();

describe('/api/planning', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  describe('GET /api/planning', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/planning');
      expect(res.status).toBe(401);
    });

    it('should return planning events for admin', async () => {
      await Planning.create({
        title: 'Test Event',
        date: new Date(),
        startTime: '09:00',
        endTime: '11:00',
        type: 'course',
      });

      const res = await request(app)
        .get('/api/planning')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.events).toBeDefined();
      expect(res.body.total).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/planning/week/:date', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/planning/week/2025-06-09');
      expect(res.status).toBe(401);
    });

    it('should return events for a given week', async () => {
      await Planning.create({
        title: 'Week Event',
        date: new Date('2025-06-10'),
        startTime: '09:00',
        endTime: '11:00',
        type: 'course',
      });

      const res = await request(app)
        .get('/api/planning/week/2025-06-10')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.events).toBeDefined();
      expect(res.body.weekStart).toBeDefined();
      expect(res.body.weekEnd).toBeDefined();
    });
  });

  describe('GET /api/planning/day/:date', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/planning/day/2025-06-10');
      expect(res.status).toBe(401);
    });

    it('should return events for a given day', async () => {
      await Planning.create({
        title: 'Day Event',
        date: new Date('2025-06-10'),
        startTime: '14:00',
        endTime: '16:00',
        type: 'tp',
      });

      const res = await request(app)
        .get('/api/planning/day/2025-06-10')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.events).toBeDefined();
    });
  });

  describe('GET /api/planning/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/planning/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return a single event', async () => {
      const event = await Planning.create({
        title: 'Single Event',
        date: new Date(),
        startTime: '10:00',
        endTime: '12:00',
        type: 'course',
      });

      const res = await request(app)
        .get(`/api/planning/${event._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Single Event');
    });
  });

  describe('POST /api/planning', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app)
        .post('/api/planning')
        .send({ title: 'New', date: '2025-06-10', startTime: '09:00', endTime: '11:00' });
      expect(res.status).toBe(401);
    });

    it('should create a planning event for admin', async () => {
      const res = await request(app)
        .post('/api/planning')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          title: 'New Event',
          date: '2025-06-10',
          startTime: '09:00',
          endTime: '11:00',
          type: 'course',
        });
      expect(res.status).toBe(201);
      expect(res.body.title).toBe('New Event');
    });
  });

  describe('DELETE /api/planning/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/planning/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should delete an event', async () => {
      const event = await Planning.create({
        title: 'To Delete',
        date: new Date(),
        startTime: '10:00',
        endTime: '12:00',
        type: 'course',
      });

      const res = await request(app)
        .delete(`/api/planning/${event._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
