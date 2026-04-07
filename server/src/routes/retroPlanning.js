import express from 'express';
import RetroProject from '../models/RetroProject.js';
import RetroTask from '../models/RetroTask.js';
import Automation from '../models/Automation.js';
import { executeAutomation } from '../services/automationExecutor.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

/**
 * Fire the automation linked to a retro task.
 * Uses the existing automation execution engine (send_email, notify_team, etc.)
 */
async function fireTaskAutomation(task) {
  const automation = await Automation.findById(task.automationConfig.automationId);
  if (!automation || automation.status !== 'active') return;

  console.log(`[Automation] 🔔 Firing "${automation.name}" for task "${task.title}" (${task.automationConfig.triggeredOn})`);

  // Build a task entity for the executor context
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
  };

  // Execute all automation actions (email, WhatsApp, notify, etc.)
  await executeAutomation(automation, taskEntity, 'retro_task', {
    taskId: task._id.toString(),
    taskTitle: task.title,
    triggeredOn: task.automationConfig.triggeredOn,
  });

  // Update task automation stats
  await RetroTask.findByIdAndUpdate(task._id, {
    $inc: { 'automationConfig.executionCount': 1 },
    'automationConfig.lastExecutedAt': new Date(),
  });
}

// All routes require authentication + page access
router.use(authenticateToken);
router.use(requirePageAccess('retro-planning'));

// Write roles (create/update/delete)
const writeRoles = ['admin', 'director', 'pedagogy', 'staff'];

// ============================================================
// PROJECT ENDPOINTS
// ============================================================

// GET /api/retro-planning/projects — list all projects
router.get('/projects', async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    const projects = await RetroProject.find(filter).sort({ createdAt: -1 });
    res.json(projects);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/retro-planning/projects/:id — single project
router.get('/projects/:id', async (req, res) => {
  try {
    const project = await RetroProject.findById(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/retro-planning/projects — create project
router.post('/projects', requireRole(...writeRoles), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        templateId: { type: "string" },
        manager: { type: "string" },
        startDate: { type: "string", format: "date" },
        endDate: { type: "string", format: "date" },
        status: { type: "string", enum: ["en cours","terminé","suspendu"] },
        color: { type: "string" }
      },
      required: ["name"]
    }}}
  } */
  try {
    const project = new RetroProject({
      ...req.body,
      createdBy: req.user.id,
    });
    await project.save();
    res.status(201).json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/retro-planning/projects/from-template — create project + tasks from template
router.post('/projects/from-template', requireRole(...writeRoles), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        template: { type: "object", properties: {
          id: { type: "string" },
          name: { type: "string" },
          description: { type: "string" },
          color: { type: "string" },
          categories: { type: "array", items: { type: "object", properties: {
            name: { type: "string" },
            label: { type: "string" },
            color: { type: "string" },
            tasks: { type: "array", items: { type: "object" } }
          }}}
        }},
        projectData: { type: "object", properties: {
          name: { type: "string" },
          description: { type: "string" },
          manager: { type: "string" },
          startDate: { type: "string", format: "date" },
          endDate: { type: "string", format: "date" }
        }}
      },
      required: ["template","projectData"]
    }}}
  } */
  try {
    const { template, projectData } = req.body;

    if (!template || !template.categories) {
      return res.status(400).json({ error: 'Template with categories is required' });
    }

    // Create the project
    const project = new RetroProject({
      name: projectData.name || template.name,
      description: projectData.description || template.description,
      templateId: template.id,
      manager: projectData.manager,
      startDate: projectData.startDate,
      endDate: projectData.endDate,
      status: 'en cours',
      color: template.color || '#6366f1',
      createdBy: req.user.id,
    });
    await project.save();

    // Generate tasks from template categories
    // Supports both formats:
    //   Hardcoded: { name, tasks: [{ title, startOffset, endOffset, ... }] }
    //   DB (PlanningTemplate): { label, tasks: [{ label, offset, duration, ... }] }
    const tasks = [];
    for (const category of template.categories) {
      const categoryName = category.name || category.label;
      for (const taskTemplate of category.tasks) {
        const taskTitle = taskTemplate.title || taskTemplate.label;

        let startDate, endDate;
        if (taskTemplate.startOffset && taskTemplate.endOffset) {
          // Offset format: "S-24", "J-3", "S+2", etc.
          startDate = calculateDateFromOffset(projectData.startDate, taskTemplate.startOffset);
          endDate = calculateDateFromOffset(projectData.startDate, taskTemplate.endOffset);
        } else if (taskTemplate.offset !== undefined && taskTemplate.offset !== null && taskTemplate.offset !== '') {
          // Day offset format: offset (days from start) + duration (days)
          startDate = calculateDateFromDayOffset(projectData.startDate, taskTemplate.offset);
          endDate = calculateDateFromDayOffset(projectData.startDate, taskTemplate.offset + (taskTemplate.duration || 7));
        } else {
          // No offsets — distribute tasks evenly across project duration
          const projStart = new Date(projectData.startDate);
          const projEnd = projectData.endDate ? new Date(projectData.endDate) : new Date(projStart.getTime() + 180 * 24 * 60 * 60 * 1000);
          const totalDays = Math.max(1, (projEnd - projStart) / (1000 * 60 * 60 * 24));
          const taskIndex = tasks.length;
          const totalTasks = template.categories.reduce((sum, c) => sum + (c.tasks?.length || 0), 0);
          const slotDays = totalDays / Math.max(1, totalTasks);
          const taskStartDay = Math.floor(taskIndex * slotDays);
          const taskEndDay = Math.floor(taskStartDay + Math.max(slotDays, 7));
          startDate = calculateDateFromDayOffset(projectData.startDate, taskStartDay);
          endDate = calculateDateFromDayOffset(projectData.startDate, Math.min(taskEndDay, totalDays));
        }

        tasks.push({
          projectId: project._id,
          categoryName,
          categoryColor: category.color,
          title: taskTitle,
          description: taskTemplate.description || '',
          lead: taskTemplate.lead,
          assignees: [],
          status: 'non démarré',
          startDate,
          endDate,
          dependencies: taskTemplate.dependencies || [],
          tags: taskTemplate.tags || [],
          priority: taskTemplate.priority || 'medium',
          estimatedHours: taskTemplate.estimatedHours || 0,
          actualHours: 0,
          progress: 0,
          createdBy: req.user.id,
        });
      }
    }

    const createdTasks = await RetroTask.insertMany(tasks);

    res.status(201).json({ project, tasks: createdTasks });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/retro-planning/projects/:id — update project
router.put('/projects/:id', requireRole(...writeRoles), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        manager: { type: "string" },
        startDate: { type: "string", format: "date" },
        endDate: { type: "string", format: "date" },
        status: { type: "string", enum: ["en cours","terminé","suspendu"] },
        color: { type: "string" }
      }
    }}}
  } */
  try {
    const project = await RetroProject.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!project) return res.status(404).json({ error: 'Project not found' });
    res.json(project);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/retro-planning/projects/:id — delete project + its tasks
router.delete('/projects/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const project = await RetroProject.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    await RetroTask.deleteMany({ projectId: req.params.id });
    res.json({ message: 'Project and tasks deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// TASK ENDPOINTS
// ============================================================

// GET /api/retro-planning/tasks — list tasks (requires projectId query param)
router.get('/tasks', async (req, res) => {
  try {
    const filter = {};
    if (req.query.projectId) filter.projectId = req.query.projectId;
    if (req.query.status) filter.status = req.query.status;

    const tasks = await RetroTask.find(filter).sort({ categoryName: 1, startDate: 1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/retro-planning/tasks — create a single task
router.post('/tasks', requireRole(...writeRoles), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        projectId: { type: "string" },
        categoryName: { type: "string" },
        categoryColor: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        lead: { type: "string" },
        assignees: { type: "array", items: { type: "string" } },
        status: { type: "string", enum: ["non démarré","en cours","terminé","bloqué","en retard"] },
        startDate: { type: "string", format: "date" },
        endDate: { type: "string", format: "date" },
        dependencies: { type: "array", items: { type: "string" } },
        tags: { type: "array", items: { type: "string" } },
        priority: { type: "string", enum: ["low","medium","high","critical"] },
        estimatedHours: { type: "number" },
        actualHours: { type: "number" },
        progress: { type: "number" }
      },
      required: ["projectId","title"]
    }}}
  } */
  try {
    const task = new RetroTask({
      ...req.body,
      createdBy: req.user.id,
    });
    await task.save();
    res.status(201).json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// POST /api/retro-planning/tasks/bulk — bulk create tasks (for CSV/JSON import)
router.post('/tasks/bulk', requireRole(...writeRoles), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        tasks: { type: "array", items: { type: "object", properties: {
          projectId: { type: "string" },
          categoryName: { type: "string" },
          categoryColor: { type: "string" },
          title: { type: "string" },
          description: { type: "string" },
          lead: { type: "string" },
          assignees: { type: "array", items: { type: "string" } },
          status: { type: "string" },
          startDate: { type: "string", format: "date" },
          endDate: { type: "string", format: "date" },
          priority: { type: "string" },
          progress: { type: "number" }
        }}}
      },
      required: ["tasks"]
    }}}
  } */
  try {
    const { tasks } = req.body;
    if (!Array.isArray(tasks) || tasks.length === 0) {
      return res.status(400).json({ error: 'Tasks array is required' });
    }

    const tasksWithCreator = tasks.map(t => ({
      ...t,
      createdBy: req.user.id,
    }));

    const created = await RetroTask.insertMany(tasksWithCreator);
    res.status(201).json(created);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/retro-planning/tasks/:id — update a task (with status state machine)
router.put('/tasks/:id', requireRole(...writeRoles), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        categoryName: { type: "string" },
        categoryColor: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        lead: { type: "string" },
        assignees: { type: "array", items: { type: "string" } },
        status: { type: "string", enum: ["non démarré","en cours","terminé","bloqué","en retard"] },
        startDate: { type: "string", format: "date" },
        endDate: { type: "string", format: "date" },
        dependencies: { type: "array", items: { type: "string" } },
        tags: { type: "array", items: { type: "string" } },
        priority: { type: "string", enum: ["low","medium","high","critical"] },
        estimatedHours: { type: "number" },
        actualHours: { type: "number" },
        progress: { type: "number" }
      }
    }}}
  } */
  try {
    const existing = await RetroTask.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Task not found' });

    const updates = { ...req.body };

    // Status state machine (same logic as frontend store)
    const isBlocked = (updates.status || existing.status) === 'bloqué';

    if (updates.progress !== undefined && !isBlocked) {
      if (updates.progress === 0) {
        updates.status = 'non démarré';
      } else if (updates.progress === 100) {
        updates.status = 'terminé';
      } else if (existing.status === 'non démarré' || existing.status === 'terminé') {
        updates.status = 'en cours';
      }
    }

    if (updates.status === 'terminé' && updates.progress === undefined) {
      updates.progress = 100;
    }

    if (updates.status === 'non démarré' && updates.progress === undefined) {
      updates.progress = 0;
    }

    // Auto "en retard" check
    const finalStatus = updates.status || existing.status;
    if (
      finalStatus !== 'terminé' &&
      finalStatus !== 'bloqué'
    ) {
      const endDate = updates.endDate || existing.endDate;
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        if (new Date() > end) {
          updates.status = 'en retard';
        }
      }
    }

    const oldStatus = existing.status;
    const task = await RetroTask.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    // Fire automation if task has one linked and status changed
    const newStatus = task.status;
    if (oldStatus !== newStatus && task.automationConfig?.automationId) {
      const triggerMap = {
        'en cours': 'task_start',
        'terminé': 'task_complete',
        'en retard': 'task_overdue',
      };
      const triggerType = triggerMap[newStatus];
      if (triggerType && task.automationConfig.triggeredOn === triggerType) {
        // Fire asynchronously — don't block the response
        fireTaskAutomation(task).catch(err =>
          console.error(`[Automation] Failed to fire for task ${task._id}:`, err.message)
        );
      }
    }

    res.json(task);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/retro-planning/tasks/:id — delete a task
router.delete('/tasks/:id', requireRole(...writeRoles), async (req, res) => {
  try {
    const task = await RetroTask.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// UTILITY
// ============================================================

/**
 * Calculate a real date from a reference date and an offset like "S-24", "J-3", "S+2"
 */
function calculateDateFromOffset(referenceDate, offset) {
  if (!offset) return referenceDate;

  const date = new Date(referenceDate);
  const match = offset.match(/^([SJ])([+-])(\d+)$/);

  if (!match) {
    // Try S0 / J0 format (zero offset)
    const zeroMatch = offset.match(/^([SJ])0$/);
    if (zeroMatch) return new Date(referenceDate).toISOString().split('T')[0];
    return referenceDate;
  }

  const [, unit, operator, value] = match;
  const multiplier = operator === '+' ? 1 : -1;
  const days = unit === 'S' ? parseInt(value) * 7 : parseInt(value);

  date.setDate(date.getDate() + (days * multiplier));

  return date.toISOString().split('T')[0];
}

/**
 * Calculate a real date from a reference date and a plain day offset (number).
 * Used by DB-stored PlanningTemplates (offset: 0, duration: 4 → start+0 days, start+4 days)
 */
function calculateDateFromDayOffset(referenceDate, dayOffset) {
  const date = new Date(referenceDate);
  date.setDate(date.getDate() + (dayOffset || 0));
  return date.toISOString().split('T')[0];
}

export default router;
