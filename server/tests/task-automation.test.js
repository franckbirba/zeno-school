/**
 * Tests for retro-planning × automation integration
 *
 * Tests the full flow:
 * - Task status change → trigger matching → action execution
 * - Overdue cron job detection and firing
 * - Mocked external services (email, WhatsApp)
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import RetroTask from '../src/models/RetroTask.js';
import RetroProject from '../src/models/RetroProject.js';
import Automation from '../src/models/Automation.js';
import AutomationExecution from '../src/models/AutomationExecution.js';
// Notification model used by notify_team action internally

// ─── Mocks (must be before dynamic imports) ─────────────────────────────────

vi.mock('../src/utils/emailService.js', () => ({
  sendEmailWithTemplate: vi.fn().mockResolvedValue({ success: true, id: 'email-mock' }),
  sendRawEmail: vi.fn().mockResolvedValue({ success: true, id: 'raw-mock' }),
}));

vi.mock('../src/services/whatsappService.js', () => ({
  sendTemplateMessage: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock('../src/services/trackingService.js', () => ({
  trackEvent: vi.fn(),
}));

vi.mock('../src/services/automationQueue.js', () => {
  throw new Error('Redis not available in tests');
});

vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
  ok: true, status: 200,
  json: async () => ([]), text: async () => 'OK',
}));

// ─── Import SUT after mocks ─────────────────────────────────────────────────

const { executeAutomation } = await import('../src/services/automationExecutor.js');
const { sendEmailWithTemplate } = await import('../src/utils/emailService.js');
const whatsappService = await import('../src/services/whatsappService.js');

// ─── Import cron job function ────────────────────────────────────────────────

const { runOverdueCheck } = await import('../src/jobs/taskOverdueCheck.js');

// ─── Helpers ─────────────────────────────────────────────────────────────────

async function createProject(name = 'Test Project') {
  return RetroProject.create({ name });
}

async function createAutomation(overrides = {}) {
  return Automation.create({
    name: 'Test Automation',
    status: 'active',
    trigger: { type: 'task_completed' },
    actions: [{ type: 'notify_team', config: { message: 'Task done!' } }],
    entityType: 'retro_task',
    ...overrides,
  });
}

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('Task × Automation — Execution Engine', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should execute notify_team action and create Notification', async () => {
    const automation = await createAutomation({
      actions: [{ type: 'notify_team', config: { message: 'Tâche terminée: {title}' } }],
    });

    const taskEntity = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Équipe',
      lastName: '',
      email: '',
      title: 'Relance DocuSeal',
      status: 'terminé',
    };

    const result = await executeAutomation(automation, taskEntity, 'retro_task', {
      taskId: taskEntity._id.toString(),
      triggeredOn: 'task_complete',
    });

    expect(result.status).toBe('completed');
    expect(result.actionResults.length).toBeGreaterThanOrEqual(1);
    expect(result.actionResults[0].actionType).toBe('notify_team');
    expect(result.actionResults[0].status).toBe('completed');
  });

  it('should execute send_email action with mocked service', async () => {
    const automation = await createAutomation({
      actions: [{
        type: 'send_email',
        config: {
          subject: 'Relance: {title}',
          body: 'La tâche "{title}" est en retard.',
          recipients: 'admin@epitech.ci',
        },
      }],
    });

    const taskEntity = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Équipe Pédago',
      lastName: '',
      email: 'admin@epitech.ci',
      title: 'Convention de stage non signée',
    };

    const result = await executeAutomation(automation, taskEntity, 'retro_task', {});

    expect(result.status).toBe('completed');
    expect(sendEmailWithTemplate).not.toHaveBeenCalled(); // No templateId → uses sendRawEmail
  });

  it('should execute send_whatsapp action with mocked service', async () => {
    const automation = await createAutomation({
      actions: [{
        type: 'send_whatsapp',
        config: {
          templateName: 'task_reminder',
          to: '+2250700000000',
        },
      }],
    });

    const taskEntity = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Mariam',
      lastName: 'Keïta',
      email: '',
      phone: '+2250700000000',
      title: 'Signature contrat',
    };

    const result = await executeAutomation(automation, taskEntity, 'retro_task', {});
    expect(result.status).toBe('completed');
    expect(whatsappService.sendTemplateMessage).toHaveBeenCalled();
  });

  it('should execute multiple actions in order', async () => {
    const automation = await createAutomation({
      actions: [
        { type: 'notify_team', order: 0, config: { message: 'Étape 1' } },
        { type: 'create_task', order: 1, config: { title: 'Follow-up: {title}' } },
      ],
    });

    const taskEntity = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Équipe',
      lastName: '',
      email: '',
      title: 'Convention signée',
    };

    const result = await executeAutomation(automation, taskEntity, 'retro_task', {});
    expect(result.status).toBe('completed');
    expect(result.actionResults.length).toBe(2);
    expect(result.actionResults[0].actionType).toBe('notify_team');
    expect(result.actionResults[1].actionType).toBe('create_task');
  });

  it('should record execution in AutomationExecution collection', async () => {
    const automation = await createAutomation();

    const taskEntity = {
      _id: new mongoose.Types.ObjectId(),
      firstName: 'Test',
      lastName: '',
      email: '',
      title: 'Track execution',
    };

    await executeAutomation(automation, taskEntity, 'retro_task', { triggeredOn: 'task_complete' });

    const executions = await AutomationExecution.find({ automationId: automation._id });
    expect(executions.length).toBe(1);
    expect(executions[0].status).toBe('completed');
    expect(executions[0].entityType).toBe('retro_task');
  });
});

describe('Task × Automation — Overdue Cron Job', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fire automation for overdue tasks', async () => {
    const automation = await createAutomation({
      actions: [{ type: 'notify_team', config: { message: 'Overdue: {title}' } }],
    });

    const project = await createProject();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    await RetroTask.create({
      projectId: project._id,
      title: 'Overdue Task',
      status: 'en cours',
      endDate: yesterday,
      automationType: 'auto',
      automationConfig: {
        automationId: automation._id,
        triggeredOn: 'task_overdue',
      },
    });

    await runOverdueCheck();

    const executions = await AutomationExecution.find({ automationId: automation._id });
    expect(executions.length).toBe(1);
  });

  it('should NOT fire for completed tasks even if overdue', async () => {
    const automation = await createAutomation();

    const project = await createProject();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    await RetroTask.create({
      projectId: project._id,
      title: 'Done but overdue',
      status: 'terminé', // Completed — should NOT fire
      endDate: yesterday,
      automationType: 'auto',
      automationConfig: {
        automationId: automation._id,
        triggeredOn: 'task_overdue',
      },
    });

    await runOverdueCheck();

    const executions = await AutomationExecution.find({ automationId: automation._id });
    expect(executions.length).toBe(0);
  });

  it('should NOT fire twice on the same day', async () => {
    const automation = await createAutomation();
    const project = await createProject();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    await RetroTask.create({
      projectId: project._id,
      title: 'Already fired today',
      status: 'en cours',
      endDate: yesterday,
      automationType: 'auto',
      automationConfig: {
        automationId: automation._id,
        triggeredOn: 'task_overdue',
        lastExecutedAt: new Date(), // Already fired today
        executionCount: 1,
      },
    });

    await runOverdueCheck();

    // Should still be 0 new executions (the one from "today" was set manually)
    const executions = await AutomationExecution.find({ automationId: automation._id });
    expect(executions.length).toBe(0);
  });

  it('should include daysOverdue in trigger data', async () => {
    const automation = await createAutomation();
    const project = await createProject();
    const threeDaysAgo = new Date();
    threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);

    await RetroTask.create({
      projectId: project._id,
      title: '3 days overdue',
      status: 'en retard',
      endDate: threeDaysAgo,
      automationType: 'auto',
      automationConfig: {
        automationId: automation._id,
        triggeredOn: 'task_overdue',
      },
    });

    await runOverdueCheck();

    const execution = await AutomationExecution.findOne({ automationId: automation._id });
    expect(execution).toBeTruthy();
    expect(execution.triggerData.daysOverdue).toBeGreaterThanOrEqual(3);
  });
});
