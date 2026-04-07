import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams, Folder } from './helpers/seed.js';

const app = createApp();

async function seedFolder(overrides = {}) {
  return Folder.create({
    name: overrides.name || `Folder-${Date.now()}`,
    parentId: null,
    path: overrides.name || `Folder-${Date.now()}`,
    createdBy: { userId: new mongoose.Types.ObjectId().toString(), name: 'Test User' },
    ...overrides,
  });
}

describe('/api/folders', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // --- GET / ---
  describe('GET /api/folders', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/folders');
      expect(res.status).toBe(401);
    });

    it('should return folders for admin', async () => {
      await seedFolder();
      const res = await request(app)
        .get('/api/folders')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.folders).toBeDefined();
    });
  });

  // --- GET /:id ---
  describe('GET /api/folders/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/folders/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return folder by id', async () => {
      const folder = await seedFolder({ name: 'Test Folder' });
      const res = await request(app)
        .get(`/api/folders/${folder._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.folder).toBeDefined();
    });
  });

  // --- POST / ---
  describe('POST /api/folders', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).post('/api/folders').send({});
      expect(res.status).toBe(401);
    });

    it('should create folder for admin', async () => {
      const res = await request(app)
        .post('/api/folders')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'New Folder' });
      expect(res.status).toBe(201);
      expect(res.body.folder).toBeDefined();
    });

    it('should return 400 when name is missing', async () => {
      const res = await request(app)
        .post('/api/folders')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({});
      expect(res.status).toBe(400);
    });
  });

  // --- PUT /:id ---
  describe('PUT /api/folders/:id', () => {
    it('should update folder for admin', async () => {
      const folder = await seedFolder({ name: 'Old Name' });
      const res = await request(app)
        .put(`/api/folders/${folder._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'New Name' });
      expect(res.status).toBe(200);
      expect(res.body.folder).toBeDefined();
    });

    it('should return 404 for non-existent folder', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/folders/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'X' });
      expect(res.status).toBe(404);
    });
  });

  // --- DELETE /:id ---
  describe('DELETE /api/folders/:id', () => {
    it('should soft-delete folder for admin', async () => {
      const folder = await seedFolder({ name: 'Delete Me' });
      const res = await request(app)
        .delete(`/api/folders/${folder._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    it('should return 404 for non-existent folder', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/folders/${fakeId}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });
});
