import Automation from '../models/Automation.js';
import AutomationExecution from '../models/AutomationExecution.js';
import { sendEmailWithTemplate, sendRawEmail } from '../utils/emailService.js';
import * as whatsappService from './whatsappService.js';
import { trackEvent } from './trackingService.js';
import Candidate from '../models/Candidate.js';
import Student from '../models/Student.js';
import Notification from '../models/Notification.js';

/**
 * Build context variables from entity for template replacement and condition evaluation.
 */
function buildContext(entity, entityType) {
  const obj = entity.toObject ? entity.toObject() : entity;
  return {
    firstName: obj.firstName || '',
    lastName: obj.lastName || '',
    email: obj.email || '',
    phone: obj.phone || '',
    program: obj.program || '',
    status: obj.stage || obj.status || '',
    score: obj.score || 0,
    ...obj,
  };
}

/**
 * Replace template variables in a string: {firstName} → "Jean"
 */
function replaceVars(str, context) {
  if (!str || typeof str !== 'string') return str;
  return str.replace(/\{(\w+)\}/g, (_, key) => context[key] ?? `{${key}}`);
}

/**
 * Execute a single automation action.
 * Returns { result, skipRemaining? } — skipRemaining used by condition branching.
 */
async function executeAction(action, context, entity, entityType) {
  switch (action.type) {
    // ─── EMAIL ──────────────────────────────────────────────
    case 'send_email': {
      const { templateId, subject, body, recipients } = action.config || {};
      const to = recipients || context.email;
      if (templateId) {
        return await sendEmailWithTemplate({
          templateId,
          to,
          variables: context,
          recipientId: entity._id?.toString(),
        });
      }
      if (subject && body) {
        return await sendRawEmail({
          to,
          subject: replaceVars(subject, context),
          html: replaceVars(body, context),
          recipientId: entity._id?.toString(),
        });
      }
      throw new Error('Email action requires templateId or subject+body');
    }

    // ─── WHATSAPP ───────────────────────────────────────────
    case 'send_whatsapp': {
      const { templateName, languageCode = 'fr', parameters = [] } = action.config || {};
      if (!templateName || !context.phone) {
        throw new Error('WhatsApp action requires templateName and phone');
      }
      // Build components with parameter values from context
      const components = [];
      if (parameters.length > 0) {
        components.push({
          type: 'body',
          parameters: parameters.map(p => ({
            type: 'text',
            text: replaceVars(p, context),
          })),
        });
      }
      return await whatsappService.sendTemplateMessage(
        context.phone, templateName, languageCode, components
      );
    }

    // ─── UPDATE STATUS ──────────────────────────────────────
    case 'update_status': {
      const { newStatus } = action.config || {};
      if (!newStatus) throw new Error('update_status requires newStatus');
      const Model = entityType === 'student' ? Student : Candidate;
      const field = entityType === 'student' ? 'status' : 'stage';
      await Model.findByIdAndUpdate(entity._id, { [field]: newStatus });
      return { updated: true, newStatus };
    }

    // ─── ADD TAG ────────────────────────────────────────────
    case 'add_tag': {
      const { tag, tags } = action.config || {};
      const tagList = tags || (tag ? tag.split(',').map(t => t.trim()) : []);
      if (tagList.length === 0) throw new Error('add_tag requires tag or tags');
      const Model = entityType === 'student' ? Student : Candidate;
      await Model.findByIdAndUpdate(entity._id, { $addToSet: { tags: { $each: tagList } } });
      return { tagged: true, tags: tagList };
    }

    // ─── NOTIFY TEAM (IN-APP) ───────────────────────────────
    case 'notify_team': {
      const { message, teamMembers = [] } = action.config || {};
      const notifMessage = replaceVars(message || 'Notification automatique', context);

      // Create in-app notification
      try {
        // If Notification model exists, create a real notification
        if (Notification) {
          const notification = new Notification({
            type: 'automation',
            title: 'Automation',
            message: notifMessage,
            entityType,
            entityId: entity._id,
            read: false,
          });
          await notification.save();
        }
      } catch {
        // Notification model may not exist yet — fall back to tracking
      }

      // Also emit tracking event for analytics
      trackEvent({
        category: 'system',
        action: 'automation_notification',
        actorType: 'system',
        metadata: { message: notifMessage, entityType, entityId: entity._id },
      });

      return { notified: true, message: notifMessage };
    }

    // ─── WEBHOOK ────────────────────────────────────────────
    case 'webhook': {
      const { url, method = 'POST', headers = {} } = action.config || {};
      if (!url) throw new Error('webhook requires url');
      const response = await fetch(replaceVars(url, context), {
        method,
        headers: { 'Content-Type': 'application/json', ...headers },
        body: method !== 'GET' ? JSON.stringify(context) : undefined,
      });
      return { status: response.status, ok: response.ok };
    }

    // ─── SEND DOCUMENT (DocuSeal) ───────────────────────────
    case 'send_document': {
      const { documentTemplateId, platform = 'docuseal' } = action.config || {};
      if (!documentTemplateId) throw new Error('send_document requires documentTemplateId');

      if (platform === 'docuseal') {
        // Call DocuSeal API to create submission
        const IntegrationConfig = (await import('../models/IntegrationConfig.js')).default;
        const config = await IntegrationConfig.findOne({ key: 'docuseal' });
        if (!config?.config?.apiKey) throw new Error('DocuSeal not configured');

        const docusealUrl = config.config.apiUrl || 'http://localhost:3000';
        const response = await fetch(`${docusealUrl}/api/submissions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Auth-Token': config.config.apiKey,
          },
          body: JSON.stringify({
            template_id: parseInt(documentTemplateId),
            send_email: true,
            submitters: [{
              email: context.email,
              name: `${context.firstName} ${context.lastName}`.trim(),
              role: 'Signataire',
            }],
          }),
        });

        if (!response.ok) {
          const err = await response.text();
          throw new Error(`DocuSeal error: ${response.status} — ${err}`);
        }

        const result = await response.json();
        return { documentSent: true, submissionId: result[0]?.id || result.id, platform };
      }

      throw new Error(`Unsupported document platform: ${platform}`);
    }

    // ─── WAIT ───────────────────────────────────────────────
    case 'wait': {
      // Delay is handled by the executor loop, not the action itself
      return { waited: true, minutes: action.delay || action.config?.duration || 0 };
    }

    // ─── CONDITION ──────────────────────────────────────────
    case 'condition': {
      const { field, operator, value } = action.config || {};
      const fieldValue = context[field];
      let result = false;
      switch (operator) {
        case 'eq': case 'equals': result = String(fieldValue) === String(value); break;
        case 'neq': case 'not_equals': result = String(fieldValue) !== String(value); break;
        case 'gt': case 'greater_than': result = Number(fieldValue) > Number(value); break;
        case 'gte': result = Number(fieldValue) >= Number(value); break;
        case 'lt': case 'less_than': result = Number(fieldValue) < Number(value); break;
        case 'lte': result = Number(fieldValue) <= Number(value); break;
        case 'contains': result = String(fieldValue || '').includes(value); break;
        case 'not_contains': result = !String(fieldValue || '').includes(value); break;
        case 'exists': case 'is_not_empty': result = fieldValue != null && fieldValue !== ''; break;
        case 'is_empty': result = fieldValue == null || fieldValue === ''; break;
      }
      return { conditionMet: result, field, operator, value, actual: fieldValue };
    }

    // ─── CREATE TASK ─────────────────────────────────────────
    case 'create_task': {
      const { title, description, priority = 'medium', assignee, dueInDays } = action.config || {};
      if (!title) throw new Error('create_task requires title');
      const Task = (await import('../models/Task.js')).default;
      const task = new Task({
        title: replaceVars(title, context),
        description: replaceVars(description || '', context),
        priority,
        assigneeName: assignee,
        entityType,
        entityId: entity._id,
        dueDate: dueInDays ? new Date(Date.now() + dueInDays * 86400000) : undefined,
        automationId: null, // Will be set by caller if needed
      });
      await task.save();
      return { taskCreated: true, taskId: task._id, title: task.title };
    }

    default:
      throw new Error(`Unknown action type: ${action.type}`);
  }
}

/**
 * Execute a full automation workflow for a given entity.
 * Runs actions sequentially, records results, and updates stats.
 * Supports condition branching: when a condition evaluates to false,
 * subsequent actions are skipped until the next condition or end.
 */
export async function executeAutomation(automation, entity, entityType, triggerData = {}) {
  const execution = new AutomationExecution({
    automationId: automation._id,
    entityType,
    entityId: entity._id,
    status: 'running',
    triggerData,
    actionResults: [],
  });

  const context = buildContext(entity, entityType);
  const sortedActions = [...automation.actions]
    .filter(a => a.enabled)
    .sort((a, b) => a.order - b.order);

  let skipUntilNextCondition = false;

  try {
    for (const action of sortedActions) {
      // If a condition failed, skip actions until the next condition resets the gate
      if (skipUntilNextCondition && action.type !== 'condition') {
        execution.actionResults.push({
          actionId: action._id,
          actionType: action.type,
          status: 'skipped',
          result: { reason: 'condition_not_met' },
          startedAt: new Date(),
          completedAt: new Date(),
        });
        continue;
      }

      // Handle wait actions — short in-process, long via BullMQ queue
      const delayMinutes = action.delay || action.config?.duration || 0;
      const delayUnit = action.config?.unit || 'minutes';
      if (action.type === 'wait' && delayMinutes > 0) {
        let delayMs = delayMinutes * 60 * 1000;
        if (delayUnit === 'hours') delayMs = delayMinutes * 3600 * 1000;
        if (delayUnit === 'days') delayMs = delayMinutes * 86400 * 1000;
        if (delayUnit === 'weeks') delayMs = delayMinutes * 7 * 86400 * 1000;

        if (delayMs <= 5 * 60 * 1000) {
          // Short delay: wait in-process
          await new Promise(resolve => setTimeout(resolve, delayMs));
          execution.actionResults.push({
            actionId: action._id, actionType: 'wait', status: 'completed',
            result: { waited: true, delayMs, mode: 'in-process' },
            startedAt: new Date(), completedAt: new Date(),
          });
        } else {
          // Long delay: enqueue remaining actions via BullMQ
          const currentIndex = sortedActions.indexOf(action);
          const remainingActions = sortedActions.slice(currentIndex + 1);

          execution.actionResults.push({
            actionId: action._id, actionType: 'wait', status: 'completed',
            result: { waited: true, delayMs, mode: 'queued', resumeAfter: new Date(Date.now() + delayMs).toISOString() },
            startedAt: new Date(), completedAt: new Date(),
          });

          // Save partial execution
          execution.status = 'waiting';
          execution.completedAt = null;
          await execution.save();

          // Enqueue delayed resume
          try {
            const { enqueueDelayedAction } = await import('./automationQueue.js');
            await enqueueDelayedAction({
              automationId: automation._id?.toString(),
              entityId: entity._id?.toString(),
              entityType,
              remainingActions: remainingActions.map(a => a._id?.toString() || a.id),
              triggerData,
              executionId: execution._id?.toString(),
            }, delayMs);
          } catch (queueErr) {
            console.error('[Automation] Failed to enqueue delayed action:', queueErr.message);
          }

          // Update stats and return — execution will resume later
          await Automation.findByIdAndUpdate(automation._id, {
            $inc: { 'stats.totalExecutions': 1, 'stats.successfulExecutions': 1 },
            'stats.lastExecutedAt': new Date(),
          });
          return execution;
        }
        continue;
      }

      const actionResult = {
        actionId: action._id,
        actionType: action.type,
        status: 'running',
        startedAt: new Date(),
      };

      try {
        const result = await executeAction(action, context, entity, entityType);
        actionResult.status = 'completed';
        actionResult.result = result;
        actionResult.completedAt = new Date();

        // Condition branching: if condition not met, skip subsequent actions
        if (action.type === 'condition') {
          if (result.conditionMet) {
            skipUntilNextCondition = false; // condition passed, continue normally
          } else {
            skipUntilNextCondition = true; // condition failed, skip until next condition
            actionResult.status = 'skipped';
          }
        }
      } catch (error) {
        actionResult.status = 'failed';
        actionResult.error = error.message;
        actionResult.completedAt = new Date();
        console.error(`[Automation] Action failed: ${action.type}`, error.message);
        // Continue to next action even if one fails
      }

      execution.actionResults.push(actionResult);
    }

    execution.status = execution.actionResults.some(r => r.status === 'failed')
      ? 'failed'
      : 'completed';
  } catch (error) {
    execution.status = 'failed';
    execution.error = error.message;
  }

  execution.completedAt = new Date();
  await execution.save();

  // Update automation stats
  await Automation.findByIdAndUpdate(automation._id, {
    $inc: {
      'stats.totalExecutions': 1,
      [`stats.${execution.status === 'completed' ? 'successfulExecutions' : 'failedExecutions'}`]: 1,
    },
    'stats.lastExecutedAt': new Date(),
  });

  // Track execution event
  trackEvent({
    category: 'system',
    action: 'automation_executed',
    actorType: 'system',
    metadata: {
      automationId: automation._id,
      automationName: automation.name,
      executionId: execution._id,
      status: execution.status,
      entityType,
      entityId: entity._id,
    },
  });

  return execution;
}

/**
 * Resume execution of remaining actions after a wait step.
 * Called by the BullMQ delayed action worker.
 */
export async function executeRemainingActions(automation, entity, entityType, remainingActionIds, executionId, triggerData = {}) {
  const execution = executionId
    ? await AutomationExecution.findById(executionId)
    : new AutomationExecution({ automationId: automation._id, entityType, entityId: entity._id, status: 'running', triggerData, actionResults: [] });

  if (!execution) throw new Error(`Execution ${executionId} not found`);

  const context = buildContext(entity, entityType);
  const allActions = [...automation.actions].filter(a => a.enabled).sort((a, b) => a.order - b.order);
  const remaining = allActions.filter(a => remainingActionIds.includes(a._id?.toString() || a.id));

  let skipUntilNextCondition = false;

  for (const action of remaining) {
    if (skipUntilNextCondition && action.type !== 'condition') {
      execution.actionResults.push({
        actionId: action._id, actionType: action.type, status: 'skipped',
        result: { reason: 'condition_not_met' }, startedAt: new Date(), completedAt: new Date(),
      });
      continue;
    }

    const actionResult = { actionId: action._id, actionType: action.type, status: 'running', startedAt: new Date() };

    try {
      const result = await executeAction(action, context, entity, entityType);
      actionResult.status = 'completed';
      actionResult.result = result;
      actionResult.completedAt = new Date();

      if (action.type === 'condition') {
        skipUntilNextCondition = !result.conditionMet;
        if (!result.conditionMet) actionResult.status = 'skipped';
      }
    } catch (error) {
      actionResult.status = 'failed';
      actionResult.error = error.message;
      actionResult.completedAt = new Date();
    }

    execution.actionResults.push(actionResult);
  }

  execution.status = execution.actionResults.some(r => r.status === 'failed') ? 'failed' : 'completed';
  execution.completedAt = new Date();
  await execution.save();

  return execution;
}

/**
 * Find and execute all active automations matching a trigger.
 * Uses BullMQ queue when available for non-blocking execution.
 */
export async function triggerAutomations(triggerType, triggerConfig, entity, entityType) {
  const automations = await Automation.find({
    status: 'active',
    'trigger.type': triggerType,
    entityType,
  }).lean();

  const matchingAutomations = automations.filter(auto => {
    const tc = auto.trigger.config || {};
    switch (triggerType) {
      case 'status_change':
        return (!tc.fromStatus || tc.fromStatus === triggerConfig.fromStatus) &&
               (!tc.toStatus || tc.toStatus === triggerConfig.toStatus);
      case 'score_threshold':
        return entity.score >= (tc.value || 0);
      case 'form_submitted':
        return !tc.formId || tc.formId === triggerConfig.formId;
      case 'payment_received':
        return !tc.paymentType || tc.paymentType === triggerConfig.paymentType;
      case 'document_signed':
        return !tc.documentId || tc.documentId === triggerConfig.documentId;
      case 'field_updated':
        return !tc.fieldName || tc.fieldName === triggerConfig.fieldName;
      case 'manual':
        return true;
      default:
        return true;
    }
  });

  // Try to use BullMQ queue (non-blocking, persistent)
  let useQueue = false;
  try {
    const { enqueueAutomation } = await import('./automationQueue.js');
    useQueue = true;

    const jobs = [];
    for (const automation of matchingAutomations) {
      const job = await enqueueAutomation(automation._id, entity._id, entityType, triggerConfig);
      jobs.push(job);
    }
    return jobs;
  } catch {
    // BullMQ/Redis not available — fall back to in-process execution
  }

  const results = [];
  for (const automation of matchingAutomations) {
    try {
      const result = await executeAutomation(automation, entity, entityType, triggerConfig);
      results.push(result);
    } catch (error) {
      console.error(`[Automation] Failed to execute automation "${automation.name}":`, error.message);
    }
  }

  return results;
}
