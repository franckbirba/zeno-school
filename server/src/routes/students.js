import express from 'express';
import Student from '../models/Student.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { authenticateToken, requireRole, requirePageAccess, requirePageAccessOrSelf } from '../middleware/auth.js';
import Candidate from '../models/Candidate.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { computeStudentSkills } from '../utils/computeStudentSkills.js';
import { skillsMatch } from '../utils/skillMatch.js';
import JobOffer from '../models/JobOffer.js';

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

    const { promotionId, status, tuitionStatus, search, matricule } = req.query;

    const filter = {};
    if (promotionId) filter.promotionId = promotionId;
    if (status) filter.status = status;
    if (tuitionStatus) filter.tuitionStatus = tuitionStatus;
    if (matricule) filter.matricule = matricule;

    const pag = getPagination(req.query);

    let query = Student.find(filter);

    if (search) {
      query = query.or([
        { firstName: new RegExp(escapeRegex(search), 'i') },
        { lastName: new RegExp(escapeRegex(search), 'i') },
        { email: new RegExp(escapeRegex(search), 'i') },
        { matricule: new RegExp(escapeRegex(search), 'i') },
      ]);
    }

    // Build count filter including search conditions
    const countFilter = { ...filter };
    if (search) {
      countFilter.$or = [
        { firstName: new RegExp(escapeRegex(search), 'i') },
        { lastName: new RegExp(escapeRegex(search), 'i') },
        { email: new RegExp(escapeRegex(search), 'i') },
        { matricule: new RegExp(escapeRegex(search), 'i') },
      ];
    }

    const [students, total] = await Promise.all([
      query.sort({ createdAt: -1 }).skip(pag.skip).limit(pag.limit).lean(),
      Student.countDocuments(countFilter),
    ]);
    res.json(paginatedResponse(students, total, pag));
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
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        matricule: { type: "string" },
        firstName: { type: "string" },
        lastName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        address: { type: "string" },
        birthDate: { type: "string", format: "date" },
        birthPlace: { type: "string" },
        city: { type: "string" },
        country: { type: "string" },
        nationality: { type: "string" },
        gender: { type: "string" },
        promotionId: { type: "string" },
        status: { type: "string" }
      },
      required: ["matricule", "firstName", "lastName", "email", "phone", "promotionId"]
    }}}
  } */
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
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        firstName: { type: "string" },
        lastName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        address: { type: "string" },
        birthDate: { type: "string", format: "date" },
        birthPlace: { type: "string" },
        city: { type: "string" },
        country: { type: "string" },
        nationality: { type: "string" },
        gender: { type: "string" },
        promotionId: { type: "string" },
        status: { type: "string" },
        statusChange: { type: "object", properties: {
          from: { type: "string" },
          to: { type: "string" },
          reason: { type: "string" },
          changedBy: { type: "string" }
        }}
      }
    }}}
  } */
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

// GET referral stats for a student
router.get('/:id/referral-stats', authenticateToken, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const referred = await Candidate.countDocuments({
      prescriptorId: student._id,
      prescriptorType: 'Student',
    });
    const enrolled = await Candidate.countDocuments({
      prescriptorId: student._id,
      prescriptorType: 'Student',
      stage: 'enrolled',
    });

    res.json({
      referralCode: student.referralCode,
      totalReferred: referred,
      totalEnrolled: enrolled,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST compute skills for a student (from grades + modules)
router.post('/:id/compute-skills', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const skills = await computeStudentSkills(req.params.id);
    res.json({ computedSkills: skills, updatedAt: new Date() });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ── Student self-service career endpoints ─────────────────────────────────────

// PUT toggle internship search status (student updates own profile)
router.put('/:id/internship-status', async (req, res) => {
  try {
    // Only allow students to update their own status
    if (req.user.type === 'student' && req.user.id !== req.params.id) {
      // Also check by email match (students may have different ID formats)
      const student = await Student.findById(req.params.id).select('email').lean();
      if (!student || student.email !== req.user.email) {
        return res.status(403).json({ error: 'Acces refuse' });
      }
    }

    const { internshipSearchStatus } = req.body;
    if (typeof internshipSearchStatus !== 'boolean') {
      return res.status(400).json({ error: 'internshipSearchStatus must be a boolean' });
    }

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { internshipSearchStatus },
      { new: true, select: 'internshipSearchStatus' }
    );
    if (!student) return res.status(404).json({ error: 'Student not found' });

    res.json({ internshipSearchStatus: student.internshipSearchStatus });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET computed skills for a student (student can view own)
router.get('/:id/skills', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .select('computedSkills computedSkillsUpdatedAt internshipSearchStatus')
      .lean();
    if (!student) return res.status(404).json({ error: 'Student not found' });

    // If skills are stale or missing, recompute
    const staleThreshold = Date.now() - 7 * 24 * 60 * 60 * 1000;
    let skills = student.computedSkills || [];
    if (skills.length === 0 || !student.computedSkillsUpdatedAt || new Date(student.computedSkillsUpdatedAt).getTime() < staleThreshold) {
      skills = await computeStudentSkills(req.params.id);
    }

    res.json({
      computedSkills: skills,
      updatedAt: student.computedSkillsUpdatedAt,
      internshipSearchStatus: student.internshipSearchStatus,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET job offers matching student's skills
router.get('/:id/matching-offers', async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .select('computedSkills')
      .lean();
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const skills = (student.computedSkills || []).map(s => s.name.toLowerCase().trim());
    if (skills.length === 0) {
      return res.json({ offers: [], totalOffers: 0 });
    }

    // Find published, active job offers
    const offers = await JobOffer.find({ status: 'published', isActive: true })
      .select('title company location type sector description requirements salary duration deadline applications')
      .lean();

    // Score each offer by how many of the student's skills match its requirements
    const matches = offers
      .map(offer => {
        const reqs = (offer.requirements || []).map(r => r.toLowerCase().trim());
        if (reqs.length === 0) return null;

        const matched = reqs.filter(req => skills.some(sk => skillsMatch(req, sk)));
        if (matched.length === 0) return null;

        return {
          ...offer,
          matchedSkills: matched,
          matchScore: Math.round((matched.length / reqs.length) * 100),
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json({ offers: matches, totalOffers: matches.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
