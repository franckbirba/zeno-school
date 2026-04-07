import request from 'supertest';
import mongoose from 'mongoose';
import { createApp } from './helpers/app.js';
import { tokens } from './helpers/auth.js';
import { seedTeams } from './helpers/seed.js';
import RetroProject from '../src/models/RetroProject.js';
import RetroTask from '../src/models/RetroTask.js';
import Automation from '../src/models/Automation.js';
import AutomationExecution from '../src/models/AutomationExecution.js';

const app = createApp();

describe('/api/retro-planning', () => {
  beforeEach(async () => {
    await seedTeams();
  });

  // ---------- Projects ----------

  describe('GET /api/retro-planning/projects', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/retro-planning/projects');
      expect(res.status).toBe(401);
    });

    it('should return projects for admin', async () => {
      await RetroProject.create({ name: 'Project Alpha' });

      const res = await request(app)
        .get('/api/retro-planning/projects')
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/retro-planning/projects/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .get(`/api/retro-planning/projects/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should return a project by id', async () => {
      const project = await RetroProject.create({ name: 'My Project' });
      const res = await request(app)
        .get(`/api/retro-planning/projects/${project._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('My Project');
    });
  });

  describe('POST /api/retro-planning/projects', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app)
        .post('/api/retro-planning/projects')
        .send({ name: 'New' });
      expect(res.status).toBe(401);
    });

    it('should create a project for admin', async () => {
      const res = await request(app)
        .post('/api/retro-planning/projects')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'New Project', description: 'A project' });
      expect(res.status).toBe(201);
      expect(res.body.name).toBe('New Project');
    });
  });

  describe('PUT /api/retro-planning/projects/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .put(`/api/retro-planning/projects/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'Updated' });
      expect(res.status).toBe(404);
    });

    it('should update a project', async () => {
      const project = await RetroProject.create({ name: 'Old' });
      const res = await request(app)
        .put(`/api/retro-planning/projects/${project._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ name: 'Updated Name' });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Updated Name');
    });
  });

  describe('DELETE /api/retro-planning/projects/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/retro-planning/projects/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should delete a project and its tasks', async () => {
      const project = await RetroProject.create({ name: 'Delete Me' });
      await RetroTask.create({ projectId: project._id, title: 'Task 1' });

      const res = await request(app)
        .delete(`/api/retro-planning/projects/${project._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/deleted/i);

      const remaining = await RetroTask.countDocuments({ projectId: project._id });
      expect(remaining).toBe(0);
    });
  });

  // ---------- Tasks ----------

  describe('GET /api/retro-planning/tasks', () => {
    it('should return 401 without auth', async () => {
      const res = await request(app).get('/api/retro-planning/tasks');
      expect(res.status).toBe(401);
    });

    it('should return tasks for a project', async () => {
      const project = await RetroProject.create({ name: 'P' });
      await RetroTask.create({ projectId: project._id, title: 'T1' });

      const res = await request(app)
        .get(`/api/retro-planning/tasks?projectId=${project._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('POST /api/retro-planning/tasks', () => {
    it('should create a task for admin', async () => {
      const project = await RetroProject.create({ name: 'P' });
      const res = await request(app)
        .post('/api/retro-planning/tasks')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ projectId: project._id.toString(), title: 'New Task' });
      expect(res.status).toBe(201);
      expect(res.body.title).toBe('New Task');
    });
  });

  describe('DELETE /api/retro-planning/tasks/:id', () => {
    it('should return 404 for non-existent id', async () => {
      const id = new mongoose.Types.ObjectId().toString();
      const res = await request(app)
        .delete(`/api/retro-planning/tasks/${id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(404);
    });

    it('should delete a task', async () => {
      const project = await RetroProject.create({ name: 'P' });
      const task = await RetroTask.create({ projectId: project._id, title: 'Del' });

      const res = await request(app)
        .delete(`/api/retro-planning/tasks/${task._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`);
      expect(res.status).toBe(200);
      expect(res.body.message).toMatch(/deleted/i);
    });
  });

  // ---------- Automation Integration ----------

  describe('Task × Automation integration', () => {
    it('should save automationConfig on task', async () => {
      const project = await RetroProject.create({ name: 'Auto Project' });
      const automation = await Automation.create({
        name: 'Test Automation',
        status: 'active',
        trigger: { type: 'task_completed' },
        actions: [{ type: 'notify_team', config: { message: 'Task done' } }],
        entityType: 'retro_task',
      });

      const res = await request(app)
        .post('/api/retro-planning/tasks')
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({
          projectId: project._id.toString(),
          title: 'Automated Task',
          automationType: 'auto',
          automationConfig: {
            automationId: automation._id.toString(),
            triggeredOn: 'task_complete',
            description: 'Notifie l\'équipe quand terminé',
          },
        });
      expect(res.status).toBe(201);
      expect(res.body.automationType).toBe('auto');
      expect(res.body.automationConfig.triggeredOn).toBe('task_complete');
      expect(res.body.automationConfig.automationId).toBe(automation._id.toString());
    });

    it('should fire automation when task status matches trigger', async () => {
      const automation = await Automation.create({
        name: 'Fire on Complete',
        status: 'active',
        trigger: { type: 'task_completed' },
        actions: [{ type: 'notify_team', config: { message: 'Done!' } }],
        entityType: 'retro_task',
      });

      const project = await RetroProject.create({ name: 'P' });
      const task = await RetroTask.create({
        projectId: project._id,
        title: 'Complete Me',
        status: 'en cours',
        automationType: 'auto',
        automationConfig: {
          automationId: automation._id,
          triggeredOn: 'task_complete',
        },
      });

      // Update task to "terminé" — should fire automation
      const res = await request(app)
        .put(`/api/retro-planning/tasks/${task._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ status: 'terminé' });
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('terminé');

      // Wait for async automation execution
      await new Promise(r => setTimeout(r, 500));

      // Check automation was executed
      const executions = await AutomationExecution.find({ automationId: automation._id });
      expect(executions.length).toBeGreaterThanOrEqual(1);

      // Check task execution count was incremented
      const updatedTask = await RetroTask.findById(task._id);
      expect(updatedTask.automationConfig.executionCount).toBeGreaterThanOrEqual(1);
    });

    it('should NOT fire automation when status change does not match trigger', async () => {
      const automation = await Automation.create({
        name: 'Fire on Complete Only',
        status: 'active',
        trigger: { type: 'task_completed' },
        actions: [{ type: 'notify_team', config: { message: 'Done!' } }],
        entityType: 'retro_task',
      });

      const project = await RetroProject.create({ name: 'P' });
      const task = await RetroTask.create({
        projectId: project._id,
        title: 'Start Me',
        status: 'non démarré',
        automationType: 'auto',
        automationConfig: {
          automationId: automation._id,
          triggeredOn: 'task_complete', // Only fires on complete
        },
      });

      // Update to "en cours" — should NOT fire (trigger is task_complete, not task_start)
      const res = await request(app)
        .put(`/api/retro-planning/tasks/${task._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ status: 'en cours' });
      expect(res.status).toBe(200);

      await new Promise(r => setTimeout(r, 300));

      const executions = await AutomationExecution.find({ automationId: automation._id });
      expect(executions.length).toBe(0);
    });

    it('should NOT fire automation when automation is not active', async () => {
      const automation = await Automation.create({
        name: 'Paused Automation',
        status: 'paused', // Not active!
        trigger: { type: 'task_completed' },
        actions: [{ type: 'notify_team', config: { message: 'Should not fire' } }],
        entityType: 'retro_task',
      });

      const project = await RetroProject.create({ name: 'P' });
      const task = await RetroTask.create({
        projectId: project._id,
        title: 'Paused Test',
        status: 'en cours',
        automationType: 'auto',
        automationConfig: {
          automationId: automation._id,
          triggeredOn: 'task_complete',
        },
      });

      const res = await request(app)
        .put(`/api/retro-planning/tasks/${task._id}`)
        .set('Authorization', `Bearer ${tokens.admin()}`)
        .send({ status: 'terminé' });
      expect(res.status).toBe(200);

      await new Promise(r => setTimeout(r, 300));

      const executions = await AutomationExecution.find({ automationId: automation._id });
      expect(executions.length).toBe(0);
    });
  });
});
