import express from 'express';
import Student from '../models/Student.js';
import { authenticateToken, requireRole, requirePageAccess, requirePageAccessOrSelf } from '../middleware/auth.js';

const router = express.Router();

// All student routes require authentication + page-level access
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('students'));

// GET all students — staff sees all, students see only their own record
router.get('/', async (req, res) => {
  try {
    // Students can only access their own record
    if (req.user.role === 'student' || req.user.type === 'student') {
      const student = await Student.findOne({ email: req.user.email });
      if (!student) {
        return res.status(404).json({ error: 'Student not found' });
      }
      return res.json([student]); // Wrapped in array for API consistency
    }

    // Staff/admin: require appropriate role
    if (!['admin', 'director', 'daf', 'pedagogy', 'admissions', 'staff'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { promotionId, status, search, matricule } = req.query;

    const filter = {};
    if (promotionId) filter.promotionId = promotionId;
    if (status) filter.status = status;
    if (matricule) filter.matricule = matricule;

    let query = Student.find(filter);

    if (search) {
      query = query.or([
        { firstName: new RegExp(search, 'i') },
        { lastName: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { matricule: new RegExp(search, 'i') },
      ]);
    }

    const students = await query.sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET student by ID (staff can view all, students can view their own)
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Students can only view their own data
    if (req.user.role === 'student' && req.user.id !== req.params.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create student (staff only)
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const student = new Student(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update student (staff only)
router.put('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { statusChange, ...updateData } = req.body;

    // If there's a status change, add it to history
    if (statusChange) {
      const historyEntry = {
        status: statusChange.to,
        reason: statusChange.reason || '',
        date: new Date(),
        changedBy: statusChange.changedBy || `${req.user?.firstName || ''} ${req.user?.lastName || ''}`.trim() || 'Système',
        previousStatus: statusChange.from,
      };

      // Use $push to add to history array
      const student = await Student.findByIdAndUpdate(
        req.params.id,
        {
          $set: updateData,
          $push: { statusHistory: historyEntry },
        },
        { new: true, runValidators: true }
      );

      if (!student) {
        return res.status(404).json({ error: 'Student not found' });
      }

      return res.json(student);
    }

    // Normal update without status change
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE student (admin only)
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET student statistics (staff only)
router.get('/stats/overview', requireRole('admin', 'director', 'daf', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const total = await Student.countDocuments();
    const active = await Student.countDocuments({ status: 'active' });
    const inactive = await Student.countDocuments({ status: 'inactive' });
    const suspended = await Student.countDocuments({ status: 'suspended' });

    const avgGpa = await Student.aggregate([
      { $group: { _id: null, avgGpa: { $avg: '$gpa' } } },
    ]);

    const avgAttendance = await Student.aggregate([
      { $group: { _id: null, avgAttendance: { $avg: '$attendanceRate' } } },
    ]);

    res.json({
      total,
      active,
      inactive,
      suspended,
      avgGpa: avgGpa[0]?.avgGpa || 0,
      avgAttendance: avgAttendance[0]?.avgAttendance || 0,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
