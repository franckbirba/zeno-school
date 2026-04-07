/**
 * Enrollment Routes
 *
 * Manages the enrollment pipeline (post-admission).
 * Candidates go from "admitted" through configurable enrollment steps
 * to become fully enrolled students.
 */

import express from 'express';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';
import { DEFAULT_TUITION_AMOUNT } from '../config/constants.js';
import Enrollment from '../models/Enrollment.js';
import Candidate from '../models/Candidate.js';
import Cursus from '../models/Cursus.js';
import Student from '../models/Student.js';
import User from '../models/User.js';
import Payment from '../models/Payment.js';
import { DEFAULT_ENROLLMENT_CONFIG, ENROLLMENT_STEP_ORDER } from '../config/defaultEnrollmentConfig.js';

const router = express.Router();

// All enrollment routes require authentication
router.use(authenticateToken);
router.use(requirePageAccess('enrollments'));

/**
 * Helper: Check if candidate is minor based on birthDate
 */
function isMinor(birthDate) {
  if (!birthDate) return false; // Assume adult if no birthDate
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age < 18;
}

/**
 * Helper: Generate matricule for new student
 */
function generateMatricule(promotionCode, index) {
  const year = new Date().getFullYear().toString().slice(-2);
  const num = String(index).padStart(4, '0');
  return `${promotionCode || 'ZEN'}-${year}-${num}`;
}

/**
 * GET /api/enrollments
 * List enrollments with filters
 */
router.get('/', requireRole('admin', 'director', 'admissions', 'pedagogy'), async (req, res) => {
  try {
    const { status, cursusId, promotionId, assignedTo, search } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (cursusId) filter.cursusId = cursusId;
    if (promotionId) filter.promotionId = promotionId;
    if (assignedTo) filter.assignedTo = assignedTo;

    let query = Enrollment.find(filter)
      .populate('cursusId', 'name level color')
      .populate('promotionId', 'name code program')
      .sort({ createdAt: -1 });

    const enrollments = await query;

    // Filter by search if provided (search in candidate snapshot)
    let results = enrollments;
    if (search) {
      const searchLower = search.toLowerCase();
      results = enrollments.filter(e => {
        const snap = e.candidateSnapshot || {};
        return (
          (snap.firstName || '').toLowerCase().includes(searchLower) ||
          (snap.lastName || '').toLowerCase().includes(searchLower) ||
          (snap.email || '').toLowerCase().includes(searchLower)
        );
      });
    }

    res.json({ data: results });
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/enrollments/admitted
 * Returns admitted candidates that don't have an enrollment yet
 * These appear in the enrollment view as "ready to enroll"
 */
router.get('/admitted', requireRole('admin', 'director', 'admissions', 'pedagogy'), async (req, res) => {
  try {
    // Get all candidate IDs that already have enrollments
    const existingEnrollments = await Enrollment.find(
      { status: { $nin: ['cancelled'] } },
      { candidateId: 1 }
    ).lean();
    const enrolledCandidateIds = existingEnrollments.map(e => e.candidateId.toString());

    // Find admitted candidates without enrollments
    const admittedCandidates = await Candidate.find({
      stage: 'admitted',
      _id: { $nin: enrolledCandidateIds },
    })
      .sort({ updatedAt: -1 })
      .lean();

    res.json({ data: admittedCandidates });
  } catch (error) {
    console.error('Error fetching admitted candidates:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/enrollments/stats
 * Dashboard statistics
 */
router.get('/stats', requireRole('admin', 'director', 'admissions', 'pedagogy'), async (req, res) => {
  try {
    const { cursusId, promotionId } = req.query;
    const filter = {};
    if (cursusId) filter.cursusId = cursusId;
    if (promotionId) filter.promotionId = promotionId;

    const enrollments = await Enrollment.find(filter);

    const stats = {
      total: enrollments.length,
      pending: enrollments.filter(e => e.status === 'pending').length,
      in_progress: enrollments.filter(e => e.status === 'in_progress').length,
      completed: enrollments.filter(e => e.status === 'completed').length,
      abandoned: enrollments.filter(e => e.status === 'abandoned').length,
      cancelled: enrollments.filter(e => e.status === 'cancelled').length,
    };

    // Step-level stats for in-progress enrollments
    const inProgress = enrollments.filter(e => e.status === 'in_progress');
    stats.byStep = {};
    for (const step of ENROLLMENT_STEP_ORDER) {
      stats.byStep[step] = inProgress.filter(e => e.currentStep === step).length;
    }

    res.json({ data: stats });
  } catch (error) {
    console.error('Error fetching enrollment stats:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/enrollments/:id
 * Get single enrollment with full details
 */
router.get('/:id', requireRole('admin', 'director', 'admissions', 'pedagogy'), async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id)
      .populate('candidateId')
      .populate('cursusId', 'name level color description')
      .populate('promotionId', 'name code program year')
      .populate('steps.final_validation.studentId')
      .populate('parentIds');

    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    res.json({ data: enrollment });
  } catch (error) {
    console.error('Error fetching enrollment:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/enrollments
 * Create enrollment from an admitted candidate
 */
router.post('/', requireRole('admin', 'director', 'admissions'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        candidateId: { type: "string" },
        cursusId: { type: "string" },
        promotionId: { type: "string" }
      },
      required: ["candidateId"]
    }}}
  } */
  try {
    let { candidateId, cursusId, promotionId } = req.body;

    if (!candidateId) {
      return res.status(400).json({ error: 'candidateId is required' });
    }

    // Load candidate
    const candidate = await Candidate.findById(candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    if (candidate.stage !== 'admitted') {
      return res.status(400).json({
        error: `Candidate must be at stage "admitted", currently at "${candidate.stage}"`,
      });
    }

    // Resolve cursusId from candidate.program if not provided
    if (!cursusId && candidate.program) {
      const cursusMatch = await Cursus.findOne({
        $or: [
          { name: candidate.program },
          { name: { $regex: new RegExp(`^${candidate.program}$`, 'i') } },
        ],
      });
      if (cursusMatch) {
        cursusId = cursusMatch._id;
      }
    }

    if (!cursusId) {
      return res.status(400).json({
        error: `Impossible de déterminer le cursus. Le candidat a le programme "${candidate.program || '(vide)'}" qui ne correspond à aucun cursus. Vérifiez que le programme est renseigné sur la fiche candidat.`,
      });
    }

    // Check for existing enrollment
    const existing = await Enrollment.findOne({
      candidateId,
      status: { $nin: ['abandoned', 'cancelled'] },
    });
    if (existing) {
      return res.status(400).json({
        error: 'An active enrollment already exists for this candidate',
        enrollmentId: existing._id,
      });
    }

    // Load cursus and get enrollment config
    const cursus = await Cursus.findById(cursusId);
    if (!cursus) {
      return res.status(404).json({ error: 'Cursus not found' });
    }
    const config = cursus.enrollmentConfig || DEFAULT_ENROLLMENT_CONFIG;

    // Determine if candidate is minor
    const candidateBirthDate = candidate.birthDate || candidate.dateOfBirth;
    const candidateIsMinor = isMinor(candidateBirthDate);

    // Build initial steps with auto-skip logic
    const steps = {};
    for (const stepKey of ENROLLMENT_STEP_ORDER) {
      const stepConfig = config.steps?.[stepKey];
      if (!stepConfig) {
        steps[stepKey] = { status: 'skipped', skipReason: 'Step not configured' };
        continue;
      }

      // Auto-skip steps where required === false
      if (stepConfig.required === false) {
        steps[stepKey] = {
          status: 'skipped',
          skipReason: stepConfig.skipReason || 'Not required for this cursus',
          completedAt: new Date(),
        };
        continue;
      }

      // Handle "if_minor" logic
      if (stepConfig.required === 'if_minor' && !candidateIsMinor) {
        steps[stepKey] = {
          status: 'skipped',
          skipReason: 'Candidat majeur - responsable légal non requis',
          completedAt: new Date(),
        };
        continue;
      }

      // Pre-fill from candidate data where possible
      steps[stepKey] = { status: 'pending' };

      if (stepKey === 'personal_info' && candidate.phone && candidate.address) {
        steps[stepKey] = {
          status: 'completed',
          completedAt: new Date(),
          completedBy: 'auto',
          data: {
            firstName: candidate.firstName,
            lastName: candidate.lastName,
            email: candidate.email,
            phone: candidate.phone,
            birthDate: candidateBirthDate,
            birthPlace: candidate.birthPlace,
            nationality: candidate.nationality,
            address: candidate.address,
            city: candidate.city,
            country: candidate.country,
            gender: candidate.gender,
          },
        };
      }

      if (stepKey === 'documents' && candidate.documents?.length > 0) {
        steps[stepKey] = {
          status: 'in_progress',
          uploadedDocuments: candidate.documents.map(doc => ({
            type: doc.type,
            name: doc.name,
            url: doc.url,
            s3Key: doc.s3Key,
            uploadedAt: doc.uploadedAt,
            status: doc.status || 'pending',
          })),
        };
      }

      if (stepKey === 'legal_guardian' && candidate.legalGuardian?.email) {
        steps[stepKey] = {
          status: 'completed',
          completedAt: new Date(),
          completedBy: 'auto',
          data: { ...candidate.legalGuardian },
        };
      }

      if (stepKey === 'financial_guardian' && candidate.financialGuardian?.email) {
        steps[stepKey] = {
          status: 'completed',
          completedAt: new Date(),
          completedBy: 'auto',
          data: { ...candidate.financialGuardian },
        };
      }

      // Set payment deadline
      if (stepKey === 'first_payment' && stepConfig.required) {
        const deadlineDays = stepConfig.deadline_days || 15;
        steps[stepKey] = {
          ...steps[stepKey],
          amount: stepConfig.amount || 500000,
          paidAmount: 0,
          deadline: new Date(Date.now() + deadlineDays * 24 * 60 * 60 * 1000),
        };
      }
    }

    // Create enrollment
    const enrollment = new Enrollment({
      candidateId,
      cursusId,
      promotionId: promotionId || null,
      config,
      status: 'in_progress',
      startedAt: new Date(),
      steps,
      candidateSnapshot: {
        firstName: candidate.firstName,
        lastName: candidate.lastName,
        email: candidate.email,
        phone: candidate.phone,
        program: candidate.program,
        birthDate: candidateBirthDate,
        googleId: candidate.googleId,
      },
      assignedTo: req.user.id,
    });

    await enrollment.save();

    res.status(201).json({
      data: enrollment,
      message: 'Enrollment created successfully',
    });
  } catch (error) {
    console.error('Error creating enrollment:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/enrollments/:id/steps/:step
 * Update a specific enrollment step
 */
router.put('/:id/steps/:step', requireRole('admin', 'director', 'admissions'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        data: { type: "object" },
        status: { type: "string" }
      }
    }}}
  } */
  try {
    const { id, step } = req.params;
    const { data, status: newStatus } = req.body;

    if (!ENROLLMENT_STEP_ORDER.includes(step)) {
      return res.status(400).json({ error: `Invalid step: ${step}` });
    }

    const enrollment = await Enrollment.findById(id);
    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    if (enrollment.status === 'completed' || enrollment.status === 'cancelled') {
      return res.status(400).json({ error: `Cannot modify a ${enrollment.status} enrollment` });
    }

    // Handle final_validation separately
    if (step === 'final_validation') {
      return handleFinalValidation(req, res, enrollment);
    }

    // Update step data
    const stepData = enrollment.steps[step] || {};

    if (data) {
      if (step === 'documents') {
        stepData.uploadedDocuments = data.uploadedDocuments || stepData.uploadedDocuments;
      } else {
        stepData.data = { ...(stepData.data || {}), ...data };
      }
    }

    if (newStatus) {
      stepData.status = newStatus;
      if (newStatus === 'completed') {
        stepData.completedAt = new Date();
        stepData.completedBy = req.user.id;
      }
    }

    enrollment.steps[step] = stepData;
    enrollment.markModified('steps');
    await enrollment.save();

    res.json({
      data: enrollment,
      message: `Step "${step}" updated`,
    });
  } catch (error) {
    console.error('Error updating enrollment step:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * Handle final validation: create Student, User, Parent accounts, Payments
 */
async function handleFinalValidation(req, res, enrollment) {
  try {
    // Verify all required steps are completed
    for (const stepKey of ENROLLMENT_STEP_ORDER) {
      if (stepKey === 'final_validation') continue;
      const stepConfig = enrollment.config?.steps?.[stepKey];
      if (!stepConfig || stepConfig.required === false) continue;
      if (stepConfig.required === 'if_minor') {
        const candidateIsMinor = isMinor(enrollment.candidateSnapshot?.birthDate);
        if (!candidateIsMinor) continue;
      }
      const stepStatus = enrollment.steps?.[stepKey]?.status;
      if (stepStatus !== 'completed' && stepStatus !== 'skipped') {
        return res.status(400).json({
          error: `Step "${stepKey}" must be completed before final validation`,
          stepStatus,
        });
      }
    }

    // Load candidate for full data
    const candidate = await Candidate.findById(enrollment.candidateId);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // Count existing students for matricule generation
    const studentCount = await Student.countDocuments();

    // 1. Create Student
    const personalData = enrollment.steps.personal_info?.data || {};
    const student = new Student({
      matricule: generateMatricule(null, studentCount + 1),
      firstName: personalData.firstName || candidate.firstName,
      lastName: personalData.lastName || candidate.lastName,
      email: personalData.email || candidate.email,
      phone: personalData.phone || candidate.phone,
      birthDate: personalData.birthDate || candidate.birthDate || candidate.dateOfBirth,
      birthPlace: personalData.birthPlace || candidate.birthPlace,
      nationality: personalData.nationality || candidate.nationality,
      address: personalData.address || candidate.address,
      city: personalData.city || candidate.city,
      country: personalData.country || candidate.country,
      gender: personalData.gender || candidate.gender,
      promotionId: enrollment.promotionId?.toString() || '',
      status: 'active',
      candidateId: candidate._id,
      bac: candidate.bac,
      higherEducation: candidate.higherEducation,
      allergies: candidate.allergies,
      sportsPreference: candidate.sportsPreference,
      legalGuardian: enrollment.steps.legal_guardian?.data || candidate.legalGuardian || {},
      financialGuardian: enrollment.steps.financial_guardian?.data || candidate.financialGuardian || {},
      documents: enrollment.steps.documents?.uploadedDocuments?.map(doc => ({
        type: doc.type,
        name: doc.name,
        url: doc.url,
        s3Key: doc.s3Key,
        uploadedAt: doc.uploadedAt,
        status: doc.status,
      })) || [],
    });

    // Set tuition from config
    if (enrollment.config?.payment) {
      student.tuitionTotal = enrollment.config.payment.tuitionTotal || DEFAULT_TUITION_AMOUNT;
      student.tuitionPaid = enrollment.steps.first_payment?.paidAmount || 0;
      student.tuitionStatus = student.tuitionPaid >= student.tuitionTotal ? 'paid' : 'partial';
    } else {
      // Scholarship program - no tuition
      student.tuitionTotal = 0;
      student.tuitionPaid = 0;
      student.tuitionStatus = 'paid';
      student.scholarship = { hasScholarship: true, amount: 0, institution: 'Partenaire' };
    }

    await student.save();

    // 2. Create User account with Google auth (from candidate)
    const existingUser = await User.findOne({ email: candidate.email });
    let user;
    if (existingUser) {
      // Update existing user to student role
      existingUser.role = 'student';
      existingUser.studentId = student._id;
      existingUser.status = 'active';
      if (!existingUser.authProviders) existingUser.authProviders = [];
      if (candidate.googleId && !existingUser.authProviders.find(p => p.provider === 'google')) {
        existingUser.authProviders.push({
          provider: 'google',
          providerId: candidate.googleId,
          email: candidate.email,
          enabled: true,
          linkedAt: new Date(),
          linkedBy: 'enrollment',
        });
      }
      await existingUser.save();
      user = existingUser;
    } else {
      user = new User({
        email: candidate.email,
        firstName: student.firstName,
        lastName: student.lastName,
        role: 'student',
        authMethod: candidate.googleId ? 'google' : 'password',
        studentId: student._id,
        status: 'active',
        authProviders: candidate.googleId ? [{
          provider: 'google',
          providerId: candidate.googleId,
          email: candidate.email,
          enabled: true,
          linkedAt: new Date(),
          linkedBy: 'enrollment',
        }] : [],
      });
      // For non-Google candidates, generate a cryptographically secure temporary password
      if (!candidate.googleId) {
        const bcrypt = await import('bcryptjs');
        const { randomBytes } = await import('crypto');
        const tempPassword = randomBytes(16).toString('hex');
        user.password = await bcrypt.hash(tempPassword, 10);
      }
      await user.save();
    }

    // 3. Create payment schedule if configured
    if (enrollment.config?.payment?.schedule) {
      const schedule = enrollment.config.payment.schedule;
      const baseDate = new Date();
      for (const installment of schedule) {
        const dueDate = new Date(baseDate);
        dueDate.setDate(dueDate.getDate() + (installment.deadline_offset_days || 0));
        const amount = Math.round((installment.percentage / 100) * enrollment.config.payment.tuitionTotal);

        await Payment.create({
          studentId: student._id.toString(),
          promotionId: enrollment.promotionId?.toString(),
          amount,
          currency: enrollment.config.payment.currency || 'FCFA',
          type: 'tuition',
          status: 'pending',
          dueDate,
          description: installment.label,
          reference: `PAY-${student.matricule}-${installment.label.replace(/\s+/g, '-')}`,
        });
      }
    }

    // 4. Update candidate status
    candidate.status = 'converted';
    candidate.stage = 'enrolled';
    await candidate.save();

    // 5. Update enrollment
    enrollment.steps.final_validation = {
      status: 'completed',
      completedAt: new Date(),
      completedBy: req.user.id,
      studentId: student._id,
      userId: user._id,
    };
    enrollment.status = 'completed';
    enrollment.completedAt = new Date();
    enrollment.markModified('steps');
    await enrollment.save();

    // 6. Sync Permify (non-blocking)
    try {
      const { syncStudent, syncUserRole } = await import('../services/permifySync.js');
      await syncUserRole(user._id.toString(), 'student');
      if (enrollment.promotionId) {
        await syncStudent(student._id.toString(), enrollment.promotionId.toString(), user._id.toString());
      }
    } catch (permifyError) {
      console.warn('[Enrollment] Permify sync failed (non-blocking):', permifyError.message);
    }

    res.json({
      data: {
        enrollment,
        student,
        user: { _id: user._id, email: user.email, role: user.role },
      },
      message: 'Enrollment finalized - Student and User accounts created',
    });
  } catch (error) {
    console.error('Error finalizing enrollment:', error);
    res.status(500).json({ error: error.message });
  }
}

/**
 * POST /api/enrollments/:id/abandon
 * Mark enrollment as abandoned
 */
router.post('/:id/abandon', requireRole('admin', 'director', 'admissions'), async (req, res) => {
  /* #swagger.requestBody = {
    required: false,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        reason: { type: "string" }
      }
    }}}
  } */
  try {
    const { reason } = req.body;
    const enrollment = await Enrollment.findById(req.params.id);

    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    if (enrollment.status === 'completed') {
      return res.status(400).json({ error: 'Cannot abandon a completed enrollment' });
    }

    enrollment.status = 'abandoned';
    enrollment.abandonedAt = new Date();
    enrollment.abandonReason = reason || 'No reason provided';
    enrollment.notes.push({
      content: `Inscription abandonnée: ${reason || 'Aucune raison fournie'}`,
      author: req.user.id,
    });
    await enrollment.save();

    res.json({
      data: enrollment,
      message: 'Enrollment abandoned',
    });
  } catch (error) {
    console.error('Error abandoning enrollment:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/enrollments/:id/notes
 * Add a note to an enrollment
 */
router.post('/:id/notes', requireRole('admin', 'director', 'admissions', 'pedagogy'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        content: { type: "string" }
      },
      required: ["content"]
    }}}
  } */
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: 'Note content is required' });
    }

    const enrollment = await Enrollment.findById(req.params.id);
    if (!enrollment) {
      return res.status(404).json({ error: 'Enrollment not found' });
    }

    enrollment.notes.push({
      content,
      author: req.user.id,
    });
    await enrollment.save();

    res.json({
      data: enrollment,
      message: 'Note added',
    });
  } catch (error) {
    console.error('Error adding note:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
