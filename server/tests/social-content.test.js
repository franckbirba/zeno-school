import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { SocialContent } from './helpers/seed.js';

const app = createApp();

describe('/api/social-content', () => {
  describe('GET /api/social-content/:platform', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/social-content/instagram');
      expect(res.status).toBe(401);
    });

    it('should return 400 for invalid platform', async () => {
      const res = await request(app)
        .get('/api/social-content/invalid-platform')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(400);
    });

    it('should return content for a valid platform', async () => {
      await SocialContent.create({
        platform: 'instagram',
        title: 'Post 1',
        content: 'Hello',
        date: new Date(),
      });

      const res = await request(app)
        .get('/api/social-content/instagram')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/social-content/:platform/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/social-content/instagram/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return a content item', async () => {
      const item = await SocialContent.create({
        platform: 'linkedin',
        title: 'LinkedIn Post',
        content: 'Content',
        date: new Date(),
      });

      const res = await request(app)
        .get(`/api/social-content/linkedin/${item._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('LinkedIn Post');
    });
  });

  describe('POST /api/social-content/:platform', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app)
        .post('/api/social-content/instagram')
        .send({ title: 'New', content: 'Test', date: new Date().toISOString() });
      expect(res.status).toBe(401);
    });

    it('should create content for admin', async () => {
      const res = await request(app)
        .post('/api/social-content/facebook')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ title: 'FB Post', content: 'Hello FB', date: new Date().toISOString() });
      expect(res.status).toBe(201);
      expect(res.body.platform).toBe('facebook');
      expect(res.body.title).toBe('FB Post');
    });
  });

  describe('PUT /api/social-content/:platform/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/social-content/instagram/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ title: 'Updated' });
      expect(res.status).toBe(404);
    });

    it('should update content', async () => {
      const item = await SocialContent.create({
        platform: 'instagram',
        title: 'Old',
        content: 'Old content',
        date: new Date(),
      });

      const res = await request(app)
        .put(`/api/social-content/instagram/${item._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ title: 'Updated Title' });
      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Updated Title');
    });
  });

  describe('DELETE /api/social-content/:platform/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/social-content/instagram/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should delete content', async () => {
      const item = await SocialContent.create({
        platform: 'tiktok',
        title: 'Del',
        content: 'Del content',
        date: new Date(),
      });

      const res = await request(app)
        .delete(`/api/social-content/tiktok/${item._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/deleted/i);
    });
  });
});
