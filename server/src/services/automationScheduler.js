import Automation from '../models/Automation.js';
import Candidate from '../models/Candidate.js';
import Student from '../models/Student.js';
import Internship from '../models/Internship.js';
import Promotion from '../models/Promotion.js';
import Notification from '../models/Notification.js';
import { executeAutomation } from './automationExecutor.js';
import { runBatchScoring } from './dropoutScoringService.js';

/**
 * Check and execute date_reached automations.
 * Runs periodically (e.g. every hour).
 */
async function checkDateReachedAutomations() {
  try {
    const automations = await Automation.find({
      status: 'active',
      'trigger.type': 'date_reached',
    }).lean();

    if (automations.length === 0) return;

    const now = new Date();

    for (const automation of automations) {
      const { dateField, offsetDays = 0 } = automation.trigger.config || {};
      if (!dateField) continue;

      const Model = automation.entityType === 'student' ? Student : Candidate;

      // Find entities where the date field + offset = today
      const targetDate = new Date(now);
      targetDate.setDate(targetDate.getDate() - offsetDays);
      const startOfDay = new Date(targetDate);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(targetDate);
      endOfDay.setHours(23, 59, 59, 999);

      const entities = await Model.find({
        [dateField]: { $gte: startOfDay, $lte: endOfDay },
      });

      for (const entity of entities) {
        // Check if we already ran this automation for this entity today
        const AutomationExecution = (await import('../models/AutomationExecution.js')).default;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const alreadyRan = await AutomationExecution.exists({
          automationId: automation._id,
          entityId: entity._id,
          createdAt: { $gte: today },
        });

        if (!alreadyRan) {
          try {
            await executeAutomation(automation, entity, automation.entityType, {
              dateField,
              dateValue: entity[dateField],
            });
            console.log(`[Scheduler] Executed date_reached automation "${automation.name}" for entity ${entity._id}`);
          } catch (err) {
            console.error(`[Scheduler] Error executing automation "${automation.name}":`, err.message);
          }
        }
      }
    }
  } catch (error) {
    console.error('[Scheduler] Error checking date_reached automations:', error.message);
  }
}

/**
 * Check time_elapsed automations.
 */
async function checkTimeElapsedAutomations() {
  try {
    const automations = await Automation.find({
      status: 'active',
      'trigger.type': 'time_elapsed',
    }).lean();

    if (automations.length === 0) return;

    for (const automation of automations) {
      const { duration, unit = 'days', since = 'createdAt' } = automation.trigger.config || {};
      if (!duration) continue;

      let msAgo = duration;
      if (unit === 'minutes') msAgo *= 60 * 1000;
      else if (unit === 'hours') msAgo *= 3600 * 1000;
      else if (unit === 'days') msAgo *= 86400 * 1000;
      else if (unit === 'weeks') msAgo *= 7 * 86400 * 1000;

      const threshold = new Date(Date.now() - msAgo);
      const Model = automation.entityType === 'student' ? Student : Candidate;

      const entities = await Model.find({
        [since]: { $lte: threshold },
      }).limit(50); // Process in batches

      const AutomationExecution = (await import('../models/AutomationExecution.js')).default;

      for (const entity of entities) {
        const alreadyRan = await AutomationExecution.exists({
          automationId: automation._id,
          entityId: entity._id,
        });

        if (!alreadyRan) {
          try {
            await executeAutomation(automation, entity, automation.entityType, { duration, unit, since });
            console.log(`[Scheduler] Executed time_elapsed automation "${automation.name}" for entity ${entity._id}`);
          } catch (err) {
            console.error(`[Scheduler] Error:`, err.message);
          }
        }
      }
    }
  } catch (error) {
    console.error('[Scheduler] Error checking time_elapsed automations:', error.message);
  }
}

/**
 * Check internship deadline alerts — runs daily.
 * Year 1: alert at J-45, Year 2/3: alert at J-60.
 * Year 3 J-60: RED escalation → Direction.
 */
async function checkInternshipDeadlines() {
  try {
    const now = new Date();

    // Find internships not yet fully signed
    const pending = await Internship.find({
      status: { $in: ['draft', 'submitted', 'school_review', 'approved', 'convention_sent', 'student_signed', 'company_signed'] },
      startDate: { $exists: true },
      alertDismissed: { $ne: true },
    }).populate('studentId', 'firstName lastName matricule');

    let alertCount = 0;

    for (const internship of pending) {
      const daysUntilStart = Math.ceil((internship.startDate - now) / 86400000);
      const threshold = internship.yearLevel === 1 ? 45 : 60;

      if (daysUntilStart <= threshold && daysUntilStart > 0) {
        const newLevel = internship.yearLevel === 3 ? 'red' : 'orange';

        if (internship.alertLevel !== newLevel) {
          internship.alertLevel = newLevel;
          await internship.save();
          alertCount++;

          // Create notification
          const student = internship.studentId;
          const studentName = student ? `${student.firstName} ${student.lastName}` : 'Étudiant';

          try {
            await Notification.create({
              title: newLevel === 'red'
                ? `🔴 URGENCE Convention An${internship.yearLevel} — ${studentName}`
                : `🟠 Alerte Convention An${internship.yearLevel} — ${studentName}`,
              message: `${studentName} n'a pas de convention signée à J-${threshold}. Stage prévu le ${internship.startDate.toLocaleDateString('fr-FR')}.`,
              type: 'alert',
              entityType: 'internship',
              entityId: internship._id,
            });
          } catch (notifErr) {
            console.error('[Scheduler] Error creating internship notification:', notifErr.message);
          }
        }
      }
    }

    if (alertCount > 0) {
      console.log(`[Scheduler] Created ${alertCount} internship deadline alerts`);
    }
  } catch (error) {
    console.error('[Scheduler] Error checking internship deadlines:', error.message);
  }
}

/**
 * Run dropout scoring for all active promotions — daily at 02:00.
 * Creates alerts and auto-escalates based on severity.
 */
async function checkDropoutScoring() {
  try {
    const promotions = await Promotion.find({ status: 'active' }).select('_id name');
    let totalProcessed = 0;
    let totalAlerts = 0;

    for (const promo of promotions) {
      try {
        const results = await runBatchScoring(promo._id);
        totalProcessed += results.length;

        // Create notifications for high/critical alerts
        const urgent = results.filter(r => r.level === 'high' || r.level === 'critical');
        for (const alert of urgent) {
          try {
            const student = await Student.findById(alert.studentId).select('firstName lastName');
            const studentName = student ? `${student.firstName} ${student.lastName}` : 'Étudiant';

            await Notification.create({
              title: alert.level === 'critical'
                ? `🔴 Décrochage CRITIQUE — ${studentName}`
                : `🟠 Risque décrochage — ${studentName}`,
              message: `Score: ${alert.score}/100 (${alert.level}). Tendance: ${alert.trend}. Facteur principal: ${getTopFactor(alert.breakdown)}.`,
              type: 'alert',
              entityType: 'student',
              entityId: alert.studentId,
            });
            totalAlerts++;
          } catch (notifErr) {
            console.error('[Scheduler] Error creating dropout notification:', notifErr.message);
          }
        }
      } catch (promoErr) {
        console.error(`[Scheduler] Error scoring promotion ${promo.name}:`, promoErr.message);
      }
    }

    if (totalProcessed > 0) {
      console.log(`[Scheduler] Dropout scoring: ${totalProcessed} students scored, ${totalAlerts} alerts created`);
    }
  } catch (error) {
    console.error('[Scheduler] Error in dropout scoring:', error.message);
  }
}

function getTopFactor(breakdown) {
  if (!breakdown) return 'inconnu';
  let top = { key: 'inconnu', val: 0 };
  for (const [key, data] of Object.entries(breakdown)) {
    const weighted = data?.weighted || 0;
    if (weighted > top.val) top = { key, val: weighted };
  }
  const labels = {
    attendance: 'Absences', grades: 'Notes', payment: 'Paiement',
    engagement: 'Engagement', disciplinary: 'Discipline', statusInstability: 'Instabilité',
  };
  return labels[top.key] || top.key;
}

/**
 * Start the automation scheduler.
 * Checks date_reached every hour, time_elapsed every 30 minutes,
 * internship deadlines and dropout scoring daily.
 */
export function startAutomationScheduler() {
  console.log('[Scheduler] Automation scheduler started');

  // Run date_reached check every hour
  setInterval(checkDateReachedAutomations, 60 * 60 * 1000);

  // Run time_elapsed check every 30 minutes
  setInterval(checkTimeElapsedAutomations, 30 * 60 * 1000);

  // Run internship deadline check daily (every 24h)
  setInterval(checkInternshipDeadlines, 24 * 60 * 60 * 1000);

  // Run dropout scoring daily (every 24h)
  setInterval(checkDropoutScoring, 24 * 60 * 60 * 1000);

  // Also run once on startup (after 10 seconds to let DB connect)
  setTimeout(() => {
    checkDateReachedAutomations();
    checkTimeElapsedAutomations();
    checkInternshipDeadlines();
    // Dropout scoring is heavier — run after 60 seconds
    setTimeout(checkDropoutScoring, 50000);
  }, 10000);
}
