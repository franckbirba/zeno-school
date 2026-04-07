import express from 'express';
import Student from '../models/Student.js';
import Enrollment from '../models/Enrollment.js';
import Parent from '../models/Parent.js';
import Payment from '../models/Payment.js';
import { authenticateToken } from '../middleware/auth.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const router = express.Router();

router.use(authenticateToken);

// GET /api/parents/children
// Returns children linked to the authenticated parent via:
// 1. Parent.students[] references
// 2. Student.legalGuardian.email or Student.financialGuardian.email matching parent email
router.get('/children', async (req, res) => {
  try {
    const parentEmail = req.user.email;
    if (!parentEmail) {
      return res.status(400).json({ error: 'No email associated with this account' });
    }

    // Strategy 1: Find via Parent model
    const parent = await Parent.findOne({ email: parentEmail.toLowerCase() });
    let studentIds = parent?.students || [];

    // Strategy 2: Find via guardian email on Student
    const guardianStudents = await Student.find({
      $or: [
        { 'legalGuardian.email': { $regex: new RegExp(`^${escapeRegex(parentEmail)}$`, 'i') } },
        { 'financialGuardian.email': { $regex: new RegExp(`^${escapeRegex(parentEmail)}$`, 'i') } },
      ],
    })
      .populate({ path: 'promotionId', select: 'name code year cursusId', populate: { path: 'cursusId', select: 'name level' } })
      .lean();

    // Merge: add students found by guardian email that aren't already in the parent's list
    const guardianStudentIds = guardianStudents.map(s => s._id.toString());
    const allStudentIds = new Set([
      ...studentIds.map(id => id.toString()),
      ...guardianStudentIds,
    ]);

    // Fetch students from Parent.students that weren't in guardian query
    const missingIds = [...allStudentIds].filter(id => !guardianStudentIds.includes(id));
    let additionalStudents = [];
    if (missingIds.length > 0) {
      additionalStudents = await Student.find({ _id: { $in: missingIds } })
        .populate({ path: 'promotionId', select: 'name code year cursusId', populate: { path: 'cursusId', select: 'name level' } })
        .lean();
    }

    const allStudents = [...guardianStudents, ...additionalStudents];

    // Enrich with payment info
    const enrichedStudents = await Promise.all(
      allStudents.map(async (student) => {
        const payments = await Payment.find({ studentId: student._id }).lean();
        const totalPaid = payments
          .filter(p => p.status === 'paid')
          .reduce((sum, p) => sum + (p.amount || 0), 0);
        const totalDue = payments.reduce((sum, p) => sum + (p.amount || 0), 0);

        return {
          ...student,
          promoName: student.promotionId?.name,
          cursusName: student.promotionId?.cursusId?.name,
          tuitionPaid: totalPaid,
          tuitionTotal: totalDue,
          tuitionStatus: totalDue === 0 ? 'paid' : totalPaid >= totalDue ? 'paid' : totalPaid > 0 ? 'partial' : 'unpaid',
        };
      })
    );

    res.json(enrichedStudents);
  } catch (error) {
    console.error('[Parents] Error fetching children:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/parents/children/:studentId/enrollment
// Returns active enrollment for a child (if any)
router.get('/children/:studentId/enrollment', async (req, res) => {
  try {
    const parentEmail = req.user.email;
    const { studentId } = req.params;

    // Verify the parent has access to this student
    const student = await Student.findById(studentId).lean();
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const hasAccess =
      student.legalGuardian?.email?.toLowerCase() === parentEmail.toLowerCase() ||
      student.financialGuardian?.email?.toLowerCase() === parentEmail.toLowerCase();

    if (!hasAccess) {
      const parent = await Parent.findOne({ email: parentEmail.toLowerCase() });
      if (!parent || !parent.students.some(id => id.toString() === studentId)) {
        return res.status(403).json({ error: 'Access denied' });
      }
    }

    // Find enrollment linked to this student's candidate
    // The enrollment's candidateSnapshot.email should match the student's email
    const enrollment = await Enrollment.findOne({
      $or: [
        { 'steps.final_validation.studentId': studentId },
        { 'candidateSnapshot.email': student.email },
      ],
      status: { $in: ['pending', 'in_progress', 'completed'] },
    })
      .populate('cursusId', 'name level')
      .sort({ createdAt: -1 })
      .lean();

    res.json(enrollment || null);
  } catch (error) {
    console.error('[Parents] Error fetching enrollment:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/parents/profile
// Returns the parent's profile info
router.get('/profile', async (req, res) => {
  try {
    const parentEmail = req.user.email;
    const parent = await Parent.findOne({ email: parentEmail.toLowerCase() })
      .select('-password')
      .lean();

    if (!parent) {
      // Return basic info from the auth user
      return res.json({
        email: parentEmail,
        firstName: req.user.firstName,
        lastName: req.user.lastName,
        role: 'parent',
      });
    }

    res.json(parent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
