/**
 * Tests for automationExecutor service.
 *
 * Uses mongodb-memory-server (shared via setup.js) for integration tests
 * and vi.mock for external service stubs.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import Automation from '../src/models/Automation.js';
import AutomationExecution from '../src/models/AutomationExecution.js';
import Candidate from '../src/models/Candidate.js';
import Notification from '../src/models/Notification.js';

// ─── Mocks ───────────────────────────────────────────────────────────────────

vi.mock('../src/utils/emailService.js', () => ({
  sendEmailWithTemplate: vi.fn().mockResolvedValue({ success: true, id: 'email-123' }),
  sendRawEmail: vi.fn().mockResolvedValue({ success: true, id: 'raw-email-456' }),
}));

vi.mock('../src/services/whatsappService.js', () => ({
  sendTemplateMessage: vi.fn().mockResolvedValue({ success: true }),
}));

vi.mock('../src/services/trackingService.js', () => ({
  trackEvent: vi.fn(),
}));

// Force triggerAutomations to use in-process execution (not BullMQ queue)
vi.mock('../src/services/automationQueue.js', () => {
  throw new Error('Redis not available in tests');
});

// Mock global fetch for webhook and DocuSeal tests
const mockFetch = vi.fn().mockResolvedValue({
  ok: true,
  status: 200,
  json: async () => ([{ id: 'sub-1' }]),
  text: async () => 'OK',
});
vi.stubGlobal('fetch', mockFetch);

// ─── Import SUT (after mocks are registered) ────────────────────────────────

const { executeAutomation, triggerAutomations } = await import(
  '../src/services/automationExecutor.js'
);
const { sendEmailWithTemplate, sendRawEmail } = await import(
  '../src/utils/emailService.js'
);
const whatsappService = await import('../src/services/whatsappService.js');

// ─── Helpers ─────────────────────────────────────────────────────────────────

function makeCandidate(overrides = {}) {
  return {
    _id: new mongoose.Types.ObjectId(),
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean@test.com',
    phone: '+2250700000000',
    program: 'MSc Pro',
    stage: 'lead',
    score: 80,
    tags: [],
    ...overrides,
  };
}

function makeAction(type, config = {}, order = 0) {
  return {
    _id: new mongoose.Types.ObjectId(),
    type,
    name: type,
    order,
    enabled: true,
    config,
  };
}

function makeAutomation(triggerType, triggerConfig, actions, entityType = 'candidate', overrides = {}) {
  return new Automation({
    name: `Test ${triggerType}`,
    status: 'active',
    trigger: { type: triggerType, config: triggerConfig },
    actions,
    entityType,
    ...overrides,
  });
}

// ─── Reset mocks between tests ──────────────────────────────────────────────

beforeEach(() => {
  vi.clearAllMocks();
  mockFetch.mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ([{ id: 'sub-1' }]),
    text: async () => 'OK',
  });
});

// =============================================================================
// 4.1  Unit test: buildContext
// =============================================================================

describe('buildContext (via executeAutomation)', () => {
  it('should build context correctly from a candidate entity', async () => {
    const entity = makeCandidate();
    // Create a minimal automation with a condition that checks firstName
    const auto = await makeAutomation('manual', {}, [
      makeAction('condition', { field: 'firstName', operator: 'eq', value: 'Jean' }),
    ]).save();

    const exec = await executeAutomation(auto, entity, 'candidate');
    const condResult = exec.actionResults[0].result;

    expect(condResult.conditionMet).toBe(true);
    expect(condResult.actual).toBe('Jean');
  });

  it('should default missing fields to empty strings / 0', async () => {
    const entity = { _id: new mongoose.Types.ObjectId() }; // minimal
    const auto = await makeAutomation('manual', {}, [
      makeAction('condition', { field: 'firstName', operator: 'eq', value: '' }),
    ]).save();

    const exec = await executeAutomation(auto, entity, 'candidate');
    expect(exec.actionResults[0].result.conditionMet).toBe(true);
  });
});

// =============================================================================
// 4.2  Unit tests: executeAction — each action type
// =============================================================================

describe('executeAction — send_email with template', () => {
  it('should call sendEmailWithTemplate with correct args', async () => {
    const entity = makeCandidate();
    const auto = await makeAutomation('manual', {}, [
      makeAction('send_email', { templateId: 'tmpl-abc', recipients: 'other@test.com' }),
    ]).save();

    await executeAutomation(auto, entity, 'candidate');
    expect(sendEmailWithTemplate).toHaveBeenCalledWith(
      expect.objectContaining({
        templateId: 'tmpl-abc',
        to: 'other@test.com',
        recipientId: entity._id.toString(),
      }),
    );
  });
});

describe('executeAction — send_email with raw subject+body', () => {
  it('should call sendRawEmail with interpolated subject and body', async () => {
    const entity = makeCandidate();
    const auto = await makeAutomation('manual', {}, [
      makeAction('send_email', { subject: 'Hello {firstName}', body: '<p>Welcome {lastName}</p>' }),
    ]).save();

    await executeAutomation(auto, entity, 'candidate');
    expect(sendRawEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'jean@test.com',
        subject: 'Hello Jean',
        html: '<p>Welcome Dupont</p>',
      }),
    );
  });
});

describe('executeAction — send_whatsapp', () => {
  it('should call sendTemplateMessage with components built from context', async () => {
    const entity = makeCandidate();
    const auto = await makeAutomation('manual', {}, [
      makeAction('send_whatsapp', {
        templateName: 'welcome_msg',
        languageCode: 'fr',
        parameters: ['{firstName}', '{program}'],
      }),
    ]).save();

    await executeAutomation(auto, entity, 'candidate');
    expect(whatsappService.sendTemplateMessage).toHaveBeenCalledWith(
      '+2250700000000',
      'welcome_msg',
      'fr',
      [
        {
          type: 'body',
          parameters: [
            { type: 'text', text: 'Jean' },
            { type: 'text', text: 'MSc Pro' },
          ],
        },
      ],
    );
  });
});

describe('executeAction — update_status', () => {
  it('should update the candidate stage in DB', async () => {
    const candidate = await new Candidate({
      firstName: 'Marie',
      lastName: 'Test',
      email: 'marie@test.com',
      stage: 'lead',
    }).save();

    const auto = await makeAutomation('manual', {}, [
      makeAction('update_status', { newStatus: 'preregistered' }),
    ]).save();

    await executeAutomation(auto, candidate, 'candidate');
    const updated = await Candidate.findById(candidate._id);
    expect(updated.stage).toBe('preregistered');
  });
});

describe('executeAction — add_tag', () => {
  it('should add tags to candidate via $addToSet with $each', async () => {
    const candidate = await new Candidate({
      firstName: 'Luc',
      lastName: 'Tag',
      email: 'luc@test.com',
      stage: 'lead',
      tags: ['existing'],
    }).save();

    const auto = await makeAutomation('manual', {}, [
      makeAction('add_tag', { tags: ['vip', 'priority'] }),
    ]).save();

    await executeAutomation(auto, candidate, 'candidate');
    const updated = await Candidate.findById(candidate._id);
    expect(updated.tags).toEqual(expect.arrayContaining(['existing', 'vip', 'priority']));
  });
});

describe('executeAction — notify_team', () => {
  it('should create a Notification in the database', async () => {
    const entity = makeCandidate();
    const auto = await makeAutomation('manual', {}, [
      makeAction('notify_team', { message: 'New candidate: {firstName} {lastName}' }),
    ]).save();

    await executeAutomation(auto, entity, 'candidate');
    const notif = await Notification.findOne({ entityId: entity._id });
    expect(notif).toBeTruthy();
    expect(notif.message).toBe('New candidate: Jean Dupont');
    expect(notif.type).toBe('automation');
  });
});

describe('executeAction — webhook', () => {
  it('should call fetch with the correct URL and method', async () => {
    const entity = makeCandidate();
    const auto = await makeAutomation('manual', {}, [
      makeAction('webhook', { url: 'https://hooks.example.com/test', method: 'POST' }),
    ]).save();

    await executeAutomation(auto, entity, 'candidate');
    expect(mockFetch).toHaveBeenCalledWith(
      'https://hooks.example.com/test',
      expect.objectContaining({ method: 'POST' }),
    );
  });
});

describe('executeAction — condition', () => {
  it('should return conditionMet: true when field > value', async () => {
    const entity = makeCandidate({ score: 80 });
    const auto = await makeAutomation('manual', {}, [
      makeAction('condition', { field: 'score', operator: 'gt', value: 50 }),
    ]).save();

    const exec = await executeAutomation(auto, entity, 'candidate');
    expect(exec.actionResults[0].result.conditionMet).toBe(true);
  });

  it('should return conditionMet: false when field <= value', async () => {
    const entity = makeCandidate({ score: 30 });
    const auto = await makeAutomation('manual', {}, [
      makeAction('condition', { field: 'score', operator: 'gt', value: 50 }),
    ]).save();

    const exec = await executeAutomation(auto, entity, 'candidate');
    // When condition is not met, the executor marks it as 'skipped'
    expect(exec.actionResults[0].result.conditionMet).toBe(false);
  });
});

describe('executeAction — send_document (DocuSeal)', () => {
  it('should call fetch to DocuSeal API', async () => {
    // Seed an IntegrationConfig for docuseal
    const IntegrationConfig = (await import('../src/models/IntegrationConfig.js')).default;
    await new IntegrationConfig({
      key: 'docuseal',
      type: 'docuseal',
      name: 'DocuSeal',
      active: true,
      configured: true,
      config: { apiKey: 'test-key', apiUrl: 'http://localhost:3000' },
    }).save();

    const entity = makeCandidate();
    // Bypass mongoose enum validation since 'send_document' is not in the action enum
    const autoDoc = await Automation.collection.insertOne({
      name: 'DocuSeal test',
      status: 'active',
      trigger: { type: 'manual', config: {} },
      actions: [{
        _id: new mongoose.Types.ObjectId(),
        type: 'send_document',
        name: 'send_document',
        order: 0,
        enabled: true,
        config: { documentTemplateId: '42', platform: 'docuseal' },
      }],
      entityType: 'candidate',
      stats: { totalExecutions: 0, successfulExecutions: 0, failedExecutions: 0 },
    });
    const auto = await Automation.findById(autoDoc.insertedId).lean();

    await executeAutomation(auto, entity, 'candidate');
    expect(mockFetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/submissions',
      expect.objectContaining({ method: 'POST' }),
    );
  });
});

describe('executeAction — wait', () => {
  it('should return waited: true', async () => {
    const entity = makeCandidate();
    const auto = await makeAutomation('manual', {}, [
      makeAction('wait', { duration: 0, unit: 'minutes' }, 0),
    ]).save();
    const exec = await executeAutomation(auto, entity, 'candidate');
    const waitResult = exec.actionResults[0].result;
    expect(waitResult.waited).toBe(true);
  }, 5000);
});

describe('executeAction — unknown type', () => {
  it('should record a failed action for unknown type', async () => {
    const entity = makeCandidate();
    // Bypass mongoose validation by inserting directly
    const autoDoc = await Automation.collection.insertOne({
      name: 'Unknown test',
      status: 'active',
      trigger: { type: 'manual', config: {} },
      actions: [{
        _id: new mongoose.Types.ObjectId(),
        type: 'does_not_exist',
        name: 'bad',
        order: 0,
        enabled: true,
        config: {},
      }],
      entityType: 'candidate',
      stats: { totalExecutions: 0, successfulExecutions: 0, failedExecutions: 0 },
    });

    const auto = await Automation.findById(autoDoc.insertedId).lean();
    const exec = await executeAutomation(auto, entity, 'candidate');
    expect(exec.actionResults[0].status).toBe('failed');
    expect(exec.actionResults[0].error).toContain('Unknown action type');
  });
});

// =============================================================================
// 4.3  Integration test: executeAutomation with condition branching
// =============================================================================

describe('executeAutomation — condition branching', () => {
  it('should execute all actions when condition is met (score=80, threshold=50)', async () => {
    const entity = makeCandidate({ score: 80 });
    const auto = await makeAutomation('manual', {}, [
      makeAction('condition', { field: 'score', operator: 'gt', value: 50 }, 0),
      makeAction('send_email', { subject: 'Congrats {firstName}', body: '<p>You passed!</p>' }, 1),
      makeAction('add_tag', { tags: ['high-score'] }, 2),
    ]).save();

    const exec = await executeAutomation(auto, entity, 'candidate');
    expect(exec.actionResults).toHaveLength(3);
    expect(exec.actionResults[0].result.conditionMet).toBe(true);
    expect(exec.actionResults[1].status).toBe('completed');
    expect(exec.actionResults[2].status).toBe('completed');
    expect(exec.status).toBe('completed');
  });

  it('should skip actions after failed condition (score=30, threshold=50)', async () => {
    const entity = makeCandidate({ score: 30 });
    const auto = await makeAutomation('manual', {}, [
      makeAction('condition', { field: 'score', operator: 'gt', value: 50 }, 0),
      makeAction('send_email', { subject: 'Congrats', body: '<p>You passed!</p>' }, 1),
      makeAction('add_tag', { tags: ['high-score'] }, 2),
    ]).save();

    const exec = await executeAutomation(auto, entity, 'candidate');
    expect(exec.actionResults).toHaveLength(3);
    expect(exec.actionResults[0].result.conditionMet).toBe(false);
    expect(exec.actionResults[1].status).toBe('skipped');
    expect(exec.actionResults[2].status).toBe('skipped');
  });
});

// =============================================================================
// 4.4  Integration test: triggerAutomations matching
// =============================================================================

describe('triggerAutomations — matching logic', () => {
  let entity;

  beforeEach(async () => {
    entity = await new Candidate({
      firstName: 'Trigger',
      lastName: 'Test',
      email: 'trigger@test.com',
      stage: 'preregistered',
      score: 60,
    }).save();

    // Automation 1: status_change lead -> contacted
    await makeAutomation(
      'status_change',
      { fromStatus: 'lead', toStatus: 'preregistered' },
      [makeAction('notify_team', { message: 'Status changed to preregistered' })],
    ).save();

    // Automation 2: status_change any -> admitted
    await makeAutomation(
      'status_change',
      { toStatus: 'admitted' },
      [makeAction('notify_team', { message: 'Admitted!' })],
    ).save();

    // Automation 3: form_submitted
    await makeAutomation(
      'form_submitted',
      { formId: 'abc' },
      [makeAction('notify_team', { message: 'Form submitted' })],
    ).save();
  });

  it('should match only auto 1 for status_change lead->contacted', async () => {
    const results = await triggerAutomations(
      'status_change',
      { fromStatus: 'lead', toStatus: 'preregistered' },
      entity,
      'candidate',
    );
    expect(results).toHaveLength(1);
    expect(results[0].status).toBe('completed');
  });

  it('should match only auto 3 for form_submitted with formId=abc', async () => {
    const results = await triggerAutomations(
      'form_submitted',
      { formId: 'abc' },
      entity,
      'candidate',
    );
    expect(results).toHaveLength(1);
    expect(results[0].status).toBe('completed');
  });

  it('should match no automations for unrelated trigger type', async () => {
    const results = await triggerAutomations(
      'payment_received',
      { paymentType: 'tuition' },
      entity,
      'candidate',
    );
    expect(results).toHaveLength(0);
  });
});
