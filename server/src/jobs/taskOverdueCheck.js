import cron from 'node-cron';
import RetroTask from '../models/RetroTask.js';
import Automation from '../models/Automation.js';
import { executeAutomation } from '../services/automationExecutor.js';

const LOG_PREFIX = '[TaskOverdue]';

/**
 * Find retro tasks that are overdue and have a task_overdue automation linked.
 * Fire the automation for each one (only once — tracks via lastExecutedAt).
 */
export async function runOverdueCheck() {
  console.log(`${LOG_PREFIX} Running overdue task check...`);

  try {
    const now = new Date();

    // Find tasks that:
    // 1. Have an automation linked with triggeredOn = 'task_overdue'
    // 2. Are NOT completed or blocked
    // 3. Have endDate in the past
    // 4. Haven't been fired yet today (avoid duplicate fires)
    const overdueTasks = await RetroTask.find({
      'automationConfig.triggeredOn': 'task_overdue',
      'automationConfig.automationId': { $exists: true, $ne: null },
      status: { $nin: ['terminé', 'bloqué'] },
      endDate: { $lt: now },
    });

    let fired = 0;

    for (const task of overdueTasks) {
      // Skip if already fired today
      const lastFired = task.automationConfig?.lastExecutedAt;
      if (lastFired) {
        const lastFiredDate = new Date(lastFired);
        const todayStart = new Date(now);
        todayStart.setHours(0, 0, 0, 0);
        if (lastFiredDate >= todayStart) continue; // Already fired today
      }

      const automation = await Automation.findById(task.automationConfig.automationId);
      if (!automation || automation.status !== 'active') continue;

      console.log(`${LOG_PREFIX} 🔔 Task overdue: "${task.title}" — firing "${automation.name}"`);

      try {
        const taskEntity = {
          _id: task._id,
          firstName: task.lead || 'Équipe',
          lastName: '',
          email: '',
          title: task.title,
          description: task.description,
          status: task.status,
          projectId: task.projectId,
          categoryName: task.categoryName,
          tags: task.tags,
          endDate: task.endDate,
        };

        await executeAutomation(automation, taskEntity, 'retro_task', {
          taskId: task._id.toString(),
          taskTitle: task.title,
          triggeredOn: 'task_overdue',
          daysOverdue: Math.ceil((now - task.endDate) / (1000 * 60 * 60 * 24)),
        });

        await RetroTask.findByIdAndUpdate(task._id, {
          $inc: { 'automationConfig.executionCount': 1 },
          'automationConfig.lastExecutedAt': now,
        });

        fired++;
      } catch (err) {
        console.error(`${LOG_PREFIX} ❌ Failed for task ${task._id}:`, err.message);
      }
    }

    console.log(`${LOG_PREFIX} ✅ Done — ${fired} automation(s) fired, ${overdueTasks.length} overdue tasks checked`);
  } catch (err) {
    console.error(`${LOG_PREFIX} ❌ Error:`, err.message);
  }
}

/**
 * Schedule the overdue check — runs daily at 8:00 AM
 */
export function scheduleOverdueCheck() {
  // Every day at 8:00 AM
  cron.schedule('0 8 * * *', () => {
    runOverdueCheck();
  });
  console.log(`${LOG_PREFIX} ⏰ Scheduled daily overdue check at 08:00`);
}
