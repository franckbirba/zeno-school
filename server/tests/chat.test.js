import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens, generateTestToken } from './helpers/auth.js';
import { ChatThread } from './helpers/seed.js';
import Message from '../src/models/Message.js';

const app = createApp();

describe('/api/chat', () => {
  describe('GET /api/chat/threads', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/chat/threads');
      expect(res.status).toBe(401);
    });

    it('should return threads for admin', async () => {
      await ChatThread.create({
        participants: [{ type: 'admin', id: 'user-1', name: 'Admin' }],
        subject: 'Test Thread',
        category: 'general',
      });

      const res = await request(app)
        .get('/api/chat/threads')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });
  });

  describe('POST /api/chat/threads', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app)
        .post('/api/chat/threads')
        .send({ subject: 'New Thread' });
      expect(res.status).toBe(401);
    });

    it('should create a new thread for admin', async () => {
      const res = await request(app)
        .post('/api/chat/threads')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          subject: 'New Conversation',
          category: 'general',
          participants: [],
        });
      expect(res.status).toBe(200);
      expect(res.body.subject).toBe('New Conversation');
      expect(res.body.participants.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/chat/threads/:threadId/messages', () => {
    it('should return 401 without auth', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app).get(`/api/chat/threads/${id}/messages`);
      expect(res.status).toBe(401);
    });

    it('should return 404 for non-existent thread', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/chat/threads/${id}/messages`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return messages for a thread', async () => {
      const thread = await ChatThread.create({
        participants: [{ type: 'admin', id: 'user-1', name: 'Admin' }],
        subject: 'Thread',
        category: 'general',
      });

      await Message.create({
        threadId: thread._id,
        sender: { type: 'admin', id: 'user-1', name: 'Admin' },
        content: 'Hello world',
      });

      const res = await request(app)
        .get(`/api/chat/threads/${thread._id}/messages`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
      expect(res.body[0].content).toBe('Hello world');
    });
  });

  describe('POST /api/chat/threads/:threadId/messages', () => {
    it('should return 401 without auth', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post(`/api/chat/threads/${id}/messages`)
        .send({ content: 'Hi' });
      expect(res.status).toBe(401);
    });

    it('should return 404 for non-existent thread', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .post(`/api/chat/threads/${id}/messages`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ content: 'Hello' });
      expect(res.status).toBe(404);
    });

    it('should send a message to a thread', async () => {
      const thread = await ChatThread.create({
        participants: [{ type: 'admin', id: 'user-1', name: 'Admin' }],
        subject: 'Thread',
        category: 'general',
      });

      const res = await request(app)
        .post(`/api/chat/threads/${thread._id}/messages`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ content: 'New message' });
      expect(res.status).toBe(200);
      expect(res.body.content).toBe('New message');
    });
  });
});
