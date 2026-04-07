import express from 'express';
import Attendance from '../models/Attendance.js';
import { authenticateToken, requireRole, requirePageAccessOrSelf } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

const router = express.Router();

// All attendance routes require authentication
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('attendance'));

// GET all attendance records (staff only)
router.get('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { studentId, promotionId, date, status } = req.query;

    const filter = {};
    if (studentId) filter.studentId = studentId;
    if (promotionId) filter.promotionId = promotionId;
    if (status) filter.status = status;
    if (date) {
      const searchDate = new Date(date);
      filter.date = {
        $gte: new Date(searchDate.setHours(0, 0, 0, 0)),
        $lt: new Date(searchDate.setHours(23, 59, 59, 999)),
      };
    }

    const pag = getPagination(req.query);

    const [records, total] = await Promise.all([
      Attendance.find(filter).sort({ date: -1 }).skip(pag.skip).limit(pag.limit).lean(),
      Attendance.countDocuments(filter),
    ]);
    res.json(paginatedResponse(records, total, pag));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create attendance record (staff only)
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        promotionId: { type: "string" },
        date: { type: "string", format: "date" },
        status: { type: "string", enum: ["present", "absent", "late", "excused"] },
        sessionType: { type: "string", enum: ["course", "project", "exam", "event", "other"] },
        moduleId: { type: "string" },
        notes: { type: "string" },
        perdiemAmount: { type: "number" },
        perdiemPaid: { type: "boolean" },
        recordedBy: { type: "string" }
      },
      required: ["studentId", "promotionId", "date", "status"]
    }}}
  } */
  try {
    const record = new Attendance(req.body);
    await record.save();
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update attendance record (staff only)
router.put('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        promotionId: { type: "string" },
        date: { type: "string", format: "date" },
        status: { type: "string", enum: ["present", "absent", "late", "excused"] },
        sessionType: { type: "string", enum: ["course", "project", "exam", "event", "other"] },
        moduleId: { type: "string" },
        notes: { type: "string" },
        perdiemAmount: { type: "number" },
        perdiemPaid: { type: "boolean" },
        recordedBy: { type: "string" }
      }
    }}}
  } */
  try {
    const record = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!record) {
      return res.status(404).json({ error: 'Attendance record not found' });
    }

    res.json(record);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE attendance record (admin/director only)
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const record = await Attendance.findByIdAndDelete(req.params.id);

    if (!record) {
      return res.status(404).json({ error: 'Attendance record not found' });
    }

    res.json({ message: 'Attendance record deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET attendance stats (students can view their own, staff can view all)
router.get('/stats/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

    // Students can only view their own stats
    if (req.user.role === 'student' && req.user.id !== studentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const stats = await Attendance.aggregate([
      { $match: { studentId } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const total = await Attendance.countDocuments({ studentId });
    const present = stats.find(s => s._id === 'present')?.count || 0;
    const rate = total > 0 ? Math.round((present / total) * 100) : 100;

    res.json({
      total,
      present,
      absent: stats.find(s => s._id === 'absent')?.count || 0,
      late: stats.find(s => s._id === 'late')?.count || 0,
      excused: stats.find(s => s._id === 'excused')?.count || 0,
      rate,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
