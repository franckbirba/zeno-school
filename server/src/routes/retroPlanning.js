import express from 'express';
import RetroProject from '../models/RetroProject.js';
import RetroTask from '../models/RetroTask.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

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
        if (taskTemplate.startOffset !== undefined) {
          // Hardcoded format: startOffset/endOffset like "S-24", "J-3"
          startDate = calculateDateFromOffset(projectData.startDate, taskTemplate.startOffset);
          endDate = calculateDateFromOffset(projectData.startDate, taskTemplate.endOffset);
        } else if (taskTemplate.offset !== undefined) {
          // DB format: offset (days from start) + duration (days)
          startDate = calculateDateFromDayOffset(projectData.startDate, taskTemplate.offset);
          endDate = calculateDateFromDayOffset(projectData.startDate, taskTemplate.offset + (taskTemplate.duration || 1));
        } else {
          startDate = projectData.startDate;
          endDate = projectData.startDate;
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

    const task = await RetroTask.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );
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
