import express from 'express';
import Attendance from '../models/Attendance.js';

const router = express.Router();

// GET all attendance records
router.get('/', async (req, res) => {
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

    const records = await Attendance.find(filter).sort({ date: -1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create attendance record
router.post('/', async (req, res) => {
  try {
    const record = new Attendance(req.body);
    await record.save();
    res.status(201).json(record);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update attendance record
router.put('/:id', async (req, res) => {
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

// DELETE attendance record
router.delete('/:id', async (req, res) => {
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

// GET attendance stats
router.get('/stats/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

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
