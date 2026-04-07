import request from 'supertest';
import { createApp } from './helpers/app.js';

const app = createApp();

describe('GET /health', () => {
  it('should return { status: "OK" } without auth', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('OK');
  });
});
