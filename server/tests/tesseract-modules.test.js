import request from 'supertest';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTesseractModule, seedTeams, TesseractModule } from './helpers/seed.js';

const app = createApp();

describe('/api/tesseract-modules', () => {
  beforeAll(async () => {
    await TesseractModule.init(); // ensure unique index is created
  });

  beforeEach(async () => {
    await seedTeams();
  });

  describe('GET /api/tesseract-modules', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/tesseract-modules');
      expect(res.status).toBe(401);
    });

    it('should list modules for admin', async () => {
      await seedTesseractModule({ moduleCode: 'G-SVR-500' });
      const res = await request(app)
        .get('/api/tesseract-modules')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].moduleCode).toBe('G-SVR-500');
    });

    it('should filter by year', async () => {
      await seedTesseractModule({ moduleCode: 'G-A-100', academicYear: 2025 });
      await seedTesseractModule({ moduleCode: 'G-B-200', academicYear: 2024 });
      const res = await request(app)
        .get('/api/tesseract-modules?year=2025')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.body.data).toHaveLength(1);
    });
  });

  describe('GET /api/tesseract-modules/:code', () => {
    it('should return module by code', async () => {
      await seedTesseractModule({ moduleCode: 'G-SVR-500' });
      const res = await request(app)
        .get('/api/tesseract-modules/G-SVR-500')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.moduleCode).toBe('G-SVR-500');
      expect(res.body.skills).toHaveLength(5);
    });

    it('should return 404 for unknown code', async () => {
      const res = await request(app)
        .get('/api/tesseract-modules/NOPE')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });
  });

  describe('POST /api/tesseract-modules', () => {
    it('should create definition', async () => {
      const res = await request(app)
        .post('/api/tesseract-modules')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          moduleCode: 'G-NEW-100',
          moduleName: 'New Module',
          academicYear: 2025,
          gradation: { A: { numberOfSkills: { min: 5 } } },
          skills: [{ name: 'Skill 1', tags: ['core'], sources: [], output: { binaryValidation: { min: 1 } } }],
        });
      expect(res.status).toBe(201);
      expect(res.body.moduleCode).toBe('G-NEW-100');
    });

    it('should reject duplicate moduleCode + year', async () => {
      await seedTesseractModule({ moduleCode: 'G-DUP-100', academicYear: 2025 });
      const res = await request(app)
        .post('/api/tesseract-modules')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ moduleCode: 'G-DUP-100', academicYear: 2025, skills: [] });
      expect(res.status).toBe(400);
    });
  });

  describe('PUT /api/tesseract-modules/:code', () => {
    it('should update definition', async () => {
      await seedTesseractModule({ moduleCode: 'G-UPD-100' });
      const res = await request(app)
        .put('/api/tesseract-modules/G-UPD-100')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ academicYear: 2025, moduleName: 'Updated Name' });
      expect(res.status).toBe(200);
      expect(res.body.moduleName).toBe('Updated Name');
    });
  });
});
