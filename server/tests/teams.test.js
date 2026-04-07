import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeam, seedTeams, Team } from './helpers/seed.js';

const app = createApp();

describe('/api/teams', () => {
  // --- GET / ---
  describe('GET /api/teams', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/teams');
      expect(res.status).toBe(401);
    });

    it('should return teams for any authenticated user', async () => {
      await seedTeams();
      const res = await request(app)
        .get('/api/teams')
        .set('Authorization', `Bearer ${tokens.staff()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(5);
    });

    it('should return teams for admin', async () => {
      await seedTeams();
      const res = await request(app)
        .get('/api/teams')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  // --- POST / ---
  describe('POST /api/teams', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).post('/api/teams').send({});
      expect(res.status).toBe(401);
    });

    it('should return 403 for staff role', async () => {
      const res = await request(app)
        .post('/api/teams')
        .set('Authorization', `Bearer ${tokens.staff()}`)
        .send({ slug: 'test-team', label: 'Test Team' });
      expect(res.status).toBe(403);
    });

    it('should create team for admin', async () => {
      const res = await request(app)
        .post('/api/teams')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ slug: 'new-team', label: 'New Team', modules: ['test'], rights: ['documents'] });
      expect(res.status).toBe(201);
      expect(res.body.slug).toBe('new-team');
      expect(res.body.label).toBe('New Team');
    });

    it('should return 400 when slug is missing', async () => {
      const res = await request(app)
        .post('/api/teams')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ label: 'No Slug' });
      expect(res.status).toBe(400);
    });

    it('should return 400 for duplicate slug', async () => {
      await seedTeam({ slug: 'duplicate' });
      const res = await request(app)
        .post('/api/teams')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ slug: 'duplicate', label: 'Dup' });
      expect(res.status).toBe(400);
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/teams/:id', () => {
    it('should update team for admin', async () => {
      const team = await seedTeam({ slug: 'update-me', label: 'Old' });
      const res = await request(app)
        .put(`/api/teams/${team._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ label: 'Updated' });
      expect(res.status).toBe(200);
      expect(res.body.label).toBe('Updated');
    });

    it('should return 404 for non-existent team', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/teams/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ label: 'X' });
      expect(res.status).toBe(404);
    });

    it('should return 403 for staff role', async () => {
      const team = await seedTeam({ slug: 'no-staff' });
      const res = await request(app)
        .put(`/api/teams/${team._id}`)
        .set('Authorization', `Bearer ${tokens.staff()}`)
        .send({ label: 'Hacked' });
      expect(res.status).toBe(403);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/teams/:id', () => {
    it('should delete non-default team for admin', async () => {
      const team = await seedTeam({ slug: 'deletable', isDefault: false });
      const res = await request(app)
        .delete(`/api/teams/${team._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toContain('deleted');
    });

    it('should return 403 when deleting a default team', async () => {
      const team = await seedTeam({ slug: 'built-in', isDefault: true });
      const res = await request(app)
        .delete(`/api/teams/${team._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(403);
    });

    it('should return 404 for non-existent team', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/teams/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return 403 for staff role', async () => {
      const team = await seedTeam({ slug: 'no-staff-del' });
      const res = await request(app)
        .delete(`/api/teams/${team._id}`)
        .set('Authorization', `Bearer ${tokens.staff()}`);
      expect(res.status).toBe(403);
    });
  });
});
