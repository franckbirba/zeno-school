import express from 'express';
import Achievement from '../models/Achievement.js';
import Badge from '../models/Badge.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

// All achievement routes require authentication
router.use(authenticateToken);
router.use(requirePageAccess('achievements'));

// GET all achievements
router.get('/', async (req, res) => {
  try {
    const { studentId, badgeId, type, status } = req.query;

    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (badgeId) filter.badgeId = badgeId;
    if (type) filter.type = type;
    if (status) filter.status = status;

    const achievements = await Achievement.find(filter)
      .populate('studentId', 'firstName lastName matricule promoName promotionId')
      .populate('badgeId', 'name xp rarity category icon')
      .sort({ date: -1 });
    res.json(achievements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET achievement by ID
router.get('/:id', async (req, res) => {
  try {
    const achievement = await Achievement.findById(req.params.id)
      .populate('studentId', 'firstName lastName matricule promoName')
      .populate('badgeId', 'name xp rarity category icon');
    if (!achievement) {
      return res.status(404).json({ error: 'Achievement not found' });
    }
    res.json(achievement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create achievement (staff only)
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        badgeId: { type: "string" },
        type: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        result: { type: "string" },
        date: { type: "string", format: "date-time" },
        xp: { type: "number" },
        proof: { type: "object", properties: {
          url: { type: "string" },
          filename: { type: "string" },
          type: { type: "string" }
        }},
        status: { type: "string" }
      }
    }}}
  } */
  try {
    // Get badge XP if badgeId provided
    let xp = req.body.xp || 0;
    if (req.body.badgeId && !req.body.xp) {
      const badge = await Badge.findById(req.body.badgeId);
      if (badge) {
        xp = badge.xp;
      }
    }

    const achievement = new Achievement({
      ...req.body,
      xp,
      validatedBy: req.user.id,
      validatedAt: new Date(),
    });
    await achievement.save();

    // Populate for response
    await achievement.populate('studentId', 'firstName lastName matricule promoName');
    await achievement.populate('badgeId', 'name xp rarity category icon');

    res.status(201).json(achievement);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update achievement (staff only)
router.put('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        badgeId: { type: "string" },
        type: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        result: { type: "string" },
        date: { type: "string", format: "date-time" },
        xp: { type: "number" },
        proof: { type: "object", properties: {
          url: { type: "string" },
          filename: { type: "string" },
          type: { type: "string" }
        }},
        status: { type: "string" }
      }
    }}}
  } */
  try {
    const achievement = await Achievement.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate('studentId', 'firstName lastName matricule promoName')
      .populate('badgeId', 'name xp rarity category icon');

    if (!achievement) {
      return res.status(404).json({ error: 'Achievement not found' });
    }

    res.json(achievement);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE achievement (admin only)
router.delete('/:id', requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  try {
    const achievement = await Achievement.findByIdAndDelete(req.params.id);

    if (!achievement) {
      return res.status(404).json({ error: 'Achievement not found' });
    }

    res.json({ message: 'Achievement deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== LEADERBOARD ==========

// GET leaderboard
router.get('/stats/leaderboard', async (req, res) => {
  try {
    const { promotionId, limit = 10 } = req.query;

    const matchStage = { status: 'validated' };
    if (promotionId) {
      // We need to join with students to filter by promotion
      const studentsInPromo = await Student.find({ promotionId }).select('_id');
      const studentIds = studentsInPromo.map(s => s._id);
      matchStage.studentId = { $in: studentIds };
    }

    const leaderboard = await Achievement.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: '$studentId',
          totalXP: { $sum: '$xp' },
          badgeCount: { $sum: 1 },
          achievements: { $push: '$badgeId' },
        },
      },
      { $sort: { totalXP: -1 } },
      { $limit: parseInt(limit) },
      {
        $lookup: {
          from: 'students',
          localField: '_id',
          foreignField: '_id',
          as: 'student',
        },
      },
      { $unwind: '$student' },
      {
        $project: {
          _id: 1,
          totalXP: 1,
          badgeCount: 1,
          firstName: '$student.firstName',
          lastName: '$student.lastName',
          promoName: '$student.promoName',
          promotionId: '$student.promotionId',
        },
      },
    ]);

    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET achievement statistics
router.get('/stats/overview', requireRole('admin', 'director', 'daf', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const total = await Achievement.countDocuments();
    const validated = await Achievement.countDocuments({ status: 'validated' });
    const pending = await Achievement.countDocuments({ status: 'pending' });

    const totalXP = await Achievement.aggregate([
      { $match: { status: 'validated' } },
      { $group: { _id: null, total: { $sum: '$xp' } } },
    ]);

    // Unique badges earned
    const uniqueBadges = await Achievement.distinct('badgeId', { status: 'validated' });

    // Count by type
    const byType = await Achievement.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Recent achievements
    const recent = await Achievement.find({ status: 'validated' })
      .populate('studentId', 'firstName lastName')
      .populate('badgeId', 'name xp')
      .sort({ date: -1 })
      .limit(5);

    res.json({
      total,
      validated,
      pending,
      totalXP: totalXP[0]?.total || 0,
      uniqueBadges: uniqueBadges.length,
      byType,
      recent,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
