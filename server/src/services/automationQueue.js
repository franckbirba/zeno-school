/**
 * Automation Queue — BullMQ-based job processing for automations.
 *
 * Lazy initialization: queues and workers are only created when Redis is available.
 * If Redis is down, everything falls back to in-process execution silently.
 */

let _queues = null;
let _workers = null;
let _initialized = false;
let _available = false;

const connection = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
  maxRetriesPerRequest: null,
};

/**
 * Lazily initialize queues and workers. Only connects to Redis once,
 * and only if Redis is actually reachable.
 */
async function init() {
  if (_initialized) return _available;
  _initialized = true;

  try {
    // Test Redis connectivity first
    const { default: IORedis } = await import('ioredis');
    const testConn = new IORedis({ ...connection, lazyConnect: true, connectTimeout: 3000 });
    await testConn.connect();
    await testConn.ping();
    await testConn.quit();
  } catch {
    console.warn('[Queue] Redis not available — automations will run in-process');
    _available = false;
    return false;
  }

  try {
    const { Queue, Worker } = await import('bullmq');
    const { executeAutomation } = await import('./automationExecutor.js');

    const defaultOpts = {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
      removeOnComplete: { count: 500, age: 7 * 24 * 3600 },
      removeOnFail: { count: 200, age: 14 * 24 * 3600 },
    };

    const automationQueue = new Queue('automation-execute', { connection, defaultJobOptions: defaultOpts });
    const delayedQueue = new Queue('automation-delayed', { connection, defaultJobOptions: { ...defaultOpts, attempts: 2 } });
    const schedulerQueue = new Queue('automation-scheduler', { connection, defaultJobOptions: { removeOnComplete: true, removeOnFail: { count: 50 } } });

    _queues = { automationQueue, delayedQueue, schedulerQueue };

    // ─── Workers ──────────────────────────────────────────
    const Automation = (await import('../models/Automation.js')).default;
    const Candidate = (await import('../models/Candidate.js')).default;
    const Student = (await import('../models/Student.js')).default;
    const AutomationExecution = (await import('../models/AutomationExecution.js')).default;

    const executeWorker = new Worker('automation-execute', async (job) => {
      const { automationId, entityId, entityType, triggerData } = job.data;
      const automation = await Automation.findById(automationId).lean();
      if (!automation || automation.status !== 'active') return { skipped: true, reason: 'inactive' };
      const Model = entityType === 'student' ? Student : Candidate;
      const entity = await Model.findById(entityId);
      if (!entity) return { skipped: true, reason: 'entity_not_found' };
      const execution = await executeAutomation(automation, entity, entityType, triggerData);
      return { executionId: execution._id?.toString(), status: execution.status, actionsRun: execution.actionResults?.length || 0 };
    }, { connection, concurrency: 5, limiter: { max: 20, duration: 60000 } });

    const delayedWorker = new Worker('automation-delayed', async (job) => {
      const { automationId, entityId, entityType, remainingActions, triggerData, executionId } = job.data;
      const automation = await Automation.findById(automationId).lean();
      if (!automation) return { skipped: true };
      const Model = entityType === 'student' ? Student : Candidate;
      const entity = await Model.findById(entityId);
      if (!entity) return { skipped: true };
      const { executeRemainingActions } = await import('./automationExecutor.js');
      const result = await executeRemainingActions(automation, entity, entityType, remainingActions, executionId, triggerData);
      return { executionId, status: result.status };
    }, { connection, concurrency: 3 });

    const schedulerWorker = new Worker('automation-scheduler', async (job) => {
      const { checkType } = job.data;
      if (checkType === 'date_reached') await checkDateReached(Automation, Candidate, Student, AutomationExecution);
      else if (checkType === 'time_elapsed') await checkTimeElapsed(Automation, Candidate, Student, AutomationExecution);
      return { checked: checkType, at: new Date().toISOString() };
    }, { connection, concurrency: 1 });

    // Error logging
    for (const [name, worker] of [['execute', executeWorker], ['delayed', delayedWorker], ['scheduler', schedulerWorker]]) {
      worker.on('failed', (job, err) => console.error(`[Queue] ${name} job ${job?.id} failed:`, err.message));
    }
    executeWorker.on('completed', (job, result) => {
      if (!result?.skipped) console.log(`[Queue] Automation executed: ${result?.executionId} (${result?.status})`);
    });

    _workers = { executeWorker, delayedWorker, schedulerWorker };
    _available = true;
    console.log('[Queue] BullMQ automation queues initialized (Redis connected)');
    return true;
  } catch (err) {
    console.warn('[Queue] BullMQ init failed:', err.message, '— running in-process');
    _available = false;
    return false;
  }
}

// ─── Scheduler checks ───────────────────────────────────────────────

async function checkDateReached(Automation, Candidate, Student, AutomationExecution) {
  const automations = await Automation.find({ status: 'active', 'trigger.type': 'date_reached' }).lean();
  const now = new Date();

  for (const auto of automations) {
    const { dateField, offsetDays = 0 } = auto.trigger.config || {};
    if (!dateField) continue;
    const Model = auto.entityType === 'student' ? Student : Candidate;
    const target = new Date(now); target.setDate(target.getDate() - offsetDays);
    const start = new Date(target.setHours(0, 0, 0, 0));
    const end = new Date(new Date(target).setHours(23, 59, 59, 999));
    const entities = await Model.find({ [dateField]: { $gte: start, $lte: end } }).limit(100);

    for (const entity of entities) {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const ran = await AutomationExecution.exists({ automationId: auto._id, entityId: entity._id, createdAt: { $gte: today } });
      if (!ran) await enqueueAutomation(auto._id, entity._id, auto.entityType, { dateField });
    }
  }
}

async function checkTimeElapsed(Automation, Candidate, Student, AutomationExecution) {
  const automations = await Automation.find({ status: 'active', 'trigger.type': 'time_elapsed' }).lean();

  for (const auto of automations) {
    const { duration, unit = 'days', since = 'createdAt' } = auto.trigger.config || {};
    if (!duration) continue;
    let ms = duration;
    if (unit === 'minutes') ms *= 60000; else if (unit === 'hours') ms *= 3600000;
    else if (unit === 'days') ms *= 86400000; else if (unit === 'weeks') ms *= 604800000;
    const threshold = new Date(Date.now() - ms);
    const Model = auto.entityType === 'student' ? Student : Candidate;
    const entities = await Model.find({ [since]: { $lte: threshold } }).limit(50);

    for (const entity of entities) {
      const ran = await AutomationExecution.exists({ automationId: auto._id, entityId: entity._id });
      if (!ran) await enqueueAutomation(auto._id, entity._id, auto.entityType, { duration, unit, since });
    }
  }
}

// ─── Public API ─────────────────────────────────────────────────────

export async function enqueueAutomation(automationId, entityId, entityType, triggerData = {}) {
  if (!await init()) return null;
  return _queues.automationQueue.add('execute', {
    automationId: automationId.toString(),
    entityId: entityId.toString(),
    entityType,
    triggerData,
  });
}

export async function enqueueDelayedAction(data, delayMs) {
  if (!await init()) return null;
  return _queues.delayedQueue.add('delayed-action', data, { delay: delayMs });
}

export async function startScheduler() {
  if (!await init()) {
    // Fall back to setInterval scheduler
    const { startAutomationScheduler } = await import('./automationScheduler.js');
    startAutomationScheduler();
    return;
  }

  // Remove old repeatable jobs
  const existing = await _queues.schedulerQueue.getRepeatableJobs();
  for (const job of existing) await _queues.schedulerQueue.removeRepeatableByKey(job.key);

  await _queues.schedulerQueue.add('date-check', { checkType: 'date_reached' }, { repeat: { every: 3600000 } });
  await _queues.schedulerQueue.add('time-check', { checkType: 'time_elapsed' }, { repeat: { every: 1800000 } });

  console.log('[Queue] Scheduler started (date_reached: 1h, time_elapsed: 30m)');
}

export async function shutdownQueues() {
  if (!_available || !_workers || !_queues) return;
  console.log('[Queue] Shutting down...');
  await Promise.all([
    _workers.executeWorker.close(), _workers.delayedWorker.close(), _workers.schedulerWorker.close(),
    _queues.automationQueue.close(), _queues.delayedQueue.close(), _queues.schedulerQueue.close(),
  ]);
  console.log('[Queue] All queues closed.');
}

export function getAllQueues() {
  return _queues ? [_queues.automationQueue, _queues.delayedQueue, _queues.schedulerQueue] : [];
}

export function isQueueAvailable() {
  return _available;
}
