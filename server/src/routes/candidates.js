import express from 'express';
import Candidate from '../models/Candidate.js';
import InterviewSlot from '../models/InterviewSlot.js';
import MessageTemplate from '../models/MessageTemplate.js';
import IntegrationConfig from '../models/IntegrationConfig.js';
import AppSettings from '../models/AppSettings.js';
import { authenticateToken, requireRole, optionalAuth, requirePageAccess, requirePageAccessOrSelf } from '../middleware/auth.js';
import { replaceTemplateVariables } from '../utils/templateUtils.js';
import { sendEmailWithTemplate } from '../utils/emailService.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { triggerAutomations } from '../services/automationExecutor.js';
import Alumni from '../models/Alumni.js';
import Student from '../models/Student.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('admissions-pipeline'));

// GET all candidates
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { stage, program, year, search, campaignId } = req.query;
    const userRole = req.user.role;

    // Si c'est un candidat, ne retourner que ses propres données
    if (userRole === 'candidate') {
      const candidate = await Candidate.findOne({ email: req.user.email });
      if (!candidate) {
        return res.status(404).json({ error: 'Candidate not found' });
      }
      return res.json([candidate]); // Retourner un array pour cohérence avec l'interface
    }

    // Pour staff et admin, retourner tous les candidats avec filtres
    if (!['admin', 'director', 'pedagogy', 'staff', 'admissions'].includes(userRole)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const filter = {};
    if (stage) filter.stage = stage;
    if (program) filter.program = program;
    if (year) filter.year = parseInt(year);
    if (campaignId) filter.campaignId = campaignId;

    const pag = getPagination(req.query);

    let query = Candidate.find(filter);

    if (search) {
      query = query.or([
        { firstName: new RegExp(escapeRegex(search), 'i') },
        { lastName: new RegExp(escapeRegex(search), 'i') },
        { email: new RegExp(escapeRegex(search), 'i') },
      ]);
    }

    // Run count and paginated fetch in parallel
    const countFilter = { ...filter };
    if (search) {
      countFilter.$or = [
        { firstName: new RegExp(escapeRegex(search), 'i') },
        { lastName: new RegExp(escapeRegex(search), 'i') },
        { email: new RegExp(escapeRegex(search), 'i') },
      ];
    }

    const [candidates, total] = await Promise.all([
      query.sort({ createdAt: -1 }).skip(pag.skip).limit(pag.limit).lean(),
      Candidate.countDocuments(countFilter),
    ]);

    // Batch fetch interview slots instead of N+1 queries
    const candidateIds = candidates.map(c => c._id);
    const interviewSlots = await InterviewSlot.find({
      candidateId: { $in: candidateIds },
      interviewNotes: { $exists: true, $ne: null },
    }).sort({ date: -1 }).lean();

    // Build a lookup map (keep only the most recent slot per candidate)
    const slotMap = {};
    for (const slot of interviewSlots) {
      const key = slot.candidateId.toString();
      if (!slotMap[key]) {
        slotMap[key] = slot;
      }
    }

    // Merge interview notes into candidates
    const enrichedCandidates = candidates.map(candidate => {
      const slot = slotMap[candidate._id.toString()];
      if (slot && slot.interviewNotes) {
        candidate.interviewNotes = slot.interviewNotes;
      }
      return candidate;
    });

    res.json(paginatedResponse(enrichedCandidates, total, pag));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET candidate by ID (staff only)
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }
    // Candidates can only view their own record
    if (req.user.role === 'candidate' && candidate.email !== req.user.email) {
      return res.status(403).json({ error: 'Access denied' });
    }
    res.json(candidate);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create candidate (public for registration, but we'll track it)
router.post('/', optionalAuth, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        firstName: { type: "string" },
        lastName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        gender: { type: "string" },
        age: { type: "number" },
        stage: { type: "string" },
        program: { type: "string" },
        year: { type: "number" },
        source: { type: "string" },
        address: { type: "string" },
        city: { type: "string" },
        country: { type: "string" },
        nationality: { type: "string" },
        bac: { type: "object" },
        higherEducation: { type: "object" },
        legalGuardian: { type: "object" },
        financialGuardian: { type: "object" }
      }
    }}}
  } */
  try {
    const data = { ...req.body };
    // Auto-assign persona if not specified
    if (!data.persona) {
      if (data.source === 'candidate_portal') data.persona = 'student';
      else if (data.source === 'partner') data.persona = 'partner';
      else if (data.source === 'social' && data.utm?.utm_source === 'linkedin') data.persona = 'b2b';
      else data.persona = 'student'; // default
    }
    // Auto-resolve referral code to prescriptor
    if (data.referralCode && !data.prescriptorId) {
      const alumni = await Alumni.findOne({ referralCode: data.referralCode });
      if (alumni) {
        data.prescriptorId = alumni._id;
        data.prescriptorType = 'Alumni';
        if (!data.source) data.source = 'referral';
      } else {
        const student = await Student.findOne({ referralCode: data.referralCode });
        if (student) {
          data.prescriptorId = student._id;
          data.prescriptorType = 'Student';
          if (!data.source) data.source = 'referral';
        }
      }
    }
    const candidate = new Candidate(data);
    await candidate.save();
    res.status(201).json(candidate);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST batch sync candidates (upsert: create new, update existing)
router.post('/batch-sync', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        creates: { type: "array", items: { type: "object" } },
        updates: { type: "array", items: { type: "object" } }
      }
    }}}
  } */
  try {
    const { creates = [], updates = [] } = req.body;

    // Batch create new candidates
    let created = [];
    if (creates.length > 0) {
      created = await Candidate.insertMany(creates, { ordered: false, rawResult: false });
    }

    // Batch update existing candidates using bulkWrite
    let updatedCount = 0;
    if (updates.length > 0) {
      const ops = updates.map(({ id, data }) => ({
        updateOne: {
          filter: { _id: id },
          update: { $set: data },
        },
      }));
      const result = await Candidate.bulkWrite(ops, { ordered: false });
      updatedCount = result.modifiedCount;
    }

    // Return refreshed candidate list
    const candidates = await Candidate.find().sort({ createdAt: -1 });
    res.json({ created: created.length, updated: updatedCount, candidates });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update candidate (staff only)
router.put('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        firstName: { type: "string" },
        lastName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        gender: { type: "string" },
        age: { type: "number" },
        stage: { type: "string" },
        program: { type: "string" },
        year: { type: "number" },
        score: { type: "number" },
        priority: { type: "string" },
        assignedTo: { type: "string" },
        decision: { type: "string" },
        bac: { type: "object" },
        higherEducation: { type: "object" },
        legalGuardian: { type: "object" },
        financialGuardian: { type: "object" }
      }
    }}}
  } */
  try {
    // Capture previous stage and score before update for automation triggers
    const previousCandidate = await Candidate.findById(req.params.id).lean();
    const fromStatus = previousCandidate?.stage;

    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    // Trigger automations on stage change
    if (fromStatus && candidate.stage && fromStatus !== candidate.stage) {
      triggerAutomations('status_change', { fromStatus, toStatus: candidate.stage }, candidate, 'candidate')
        .catch(err => console.error('[Candidates] Automation trigger error:', err.message));
    }

    // Trigger automations on score change
    if (req.body.score !== undefined && req.body.score !== previousCandidate?.score) {
      triggerAutomations('score_threshold', { value: candidate.score }, candidate, 'candidate')
        .catch(err => console.error('[Candidates] Automation trigger error (score):', err.message));
    }

    // Trigger automations for field updates (generic)
    const changedFields = Object.keys(req.body).filter(k =>
      req.body[k] !== undefined && String(req.body[k]) !== String(previousCandidate?.[k])
    );
    if (changedFields.length > 0) {
      for (const fieldName of changedFields) {
        if (['stage', 'score'].includes(fieldName)) continue; // Already handled
        triggerAutomations('field_updated', { fieldName, newValue: req.body[fieldName] }, candidate, 'candidate')
          .catch(err => console.error('[Candidates] Automation trigger error (field):', err.message));
      }
    }

    res.json(candidate);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE all candidates (admin only)
router.delete('/', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await Candidate.deleteMany({});
    res.json({
      message: `${result.deletedCount} candidate(s) deleted successfully`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE candidate by ID (admin/director only)
router.delete('/:id', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);

    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    res.json({ message: 'Candidate deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST add note to candidate (staff only)
router.post('/:id/notes', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        content: { type: "string" },
        author: { type: "string" }
      }
    }}}
  } */
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    candidate.notes.push(req.body);
    await candidate.save();

    res.json(candidate);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST add test to candidate (staff only)
router.post('/:id/tests', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        moduleId: { type: "string" },
        moduleName: { type: "string" },
        score: { type: "number" },
        status: { type: "string" }
      }
    }}}
  } */
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    candidate.testsSent.push(req.body);
    await candidate.save();

    res.json(candidate);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST update candidate after quiz completion (candidate portal)
router.post('/quiz-completed', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        email: { type: "string" },
        quizType: { type: "string" },
        quizId: { type: "string" },
        score: { type: "number" },
        passed: { type: "boolean" },
        resultId: { type: "string" },
        timeSpent: { type: "number" }
      }
    }}}
  } */
  try {
    const { email, quizType, quizId, score, passed, resultId, timeSpent } = req.body;

    // Trouver le candidat par email
    const candidate = await Candidate.findOne({ email });

    if (!candidate) {
      return res.status(404).json({ error: 'Candidat non trouvé' });
    }

    const fromStatus = candidate.stage;

    // Ajouter le résultat du quiz
    candidate.quizResults.push({
      quizId,
      completedAt: new Date(),
      score,
      passed,
      timeSpent: timeSpent || 0,
      data: { quizType, resultId }
    });

    // Mettre à jour le stage selon le type de test et le résultat
    if (quizType === 'english') {
      if (passed) {
        // Anglais réussi -> passer au test technique
        candidate.stage = 'tests_sent'; // En attente du test technique
        candidate.englishLevel = score >= 90 ? 'advanced' : score >= 70 ? 'intermediate' : 'basic';
      } else {
        // Anglais échoué
        candidate.stage = 'tests_failed';
      }
    } else if (quizType === 'technical') {
      if (passed) {
        // Test technique réussi -> passer à l'entretien
        candidate.stage = 'tests_passed';
      } else {
        // Test technique échoué
        candidate.stage = 'tests_failed';
      }
    }

    await candidate.save();

    // Trigger automations on stage change
    if (fromStatus !== candidate.stage) {
      triggerAutomations('status_change', { fromStatus, toStatus: candidate.stage }, candidate, 'candidate')
        .catch(err => console.error('[Candidates] Automation trigger error (quiz):', err.message));
    }

    res.status(200).json({
      success: true,
      message: 'Résultat enregistré',
      candidate: {
        id: candidate._id,
        email: candidate.email,
        stage: candidate.stage,
      },
    });
  } catch (error) {
    console.error('Error updating candidate after quiz:', error);
    res.status(400).json({ error: error.message });
  }
});

// POST admission form submission (candidate portal)
router.post('/admission-form', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        firstName: { type: "string" },
        lastName: { type: "string" },
        preferredName: { type: "string" },
        email: { type: "string" },
        phone: { type: "string" },
        dateOfBirth: { type: "string" },
        birthPlace: { type: "string" },
        nationality: { type: "string" },
        gender: { type: "string" },
        age: { type: "number" },
        address: { type: "string" },
        city: { type: "string" },
        country: { type: "string" },
        program: { type: "string" },
        bac: { type: "object" },
        higherEducation: { type: "object" },
        allergies: { type: "string" },
        sportsPreference: { type: "string" },
        financialGuardian: { type: "object" },
        legalGuardian: { type: "object" }
      }
    }}}
  } */
  try {
    const candidateData = req.body;

    // Check if candidate already exists with this email
    let candidate = await Candidate.findOne({ email: candidateData.email });

    const fromStatus = candidate?.stage;

    if (candidate) {
      // Update existing candidate with form data
      Object.assign(candidate, {
        firstName: candidateData.firstName,
        lastName: candidateData.lastName,
        preferredName: candidateData.preferredName,
        dateOfBirth: candidateData.dateOfBirth,
        birthPlace: candidateData.birthPlace,
        nationality: candidateData.nationality,
        gender: candidateData.gender,
        age: candidateData.age,
        phone: candidateData.phone,
        address: candidateData.address,
        city: candidateData.city,
        country: candidateData.country,
        bac: candidateData.bac,
        higherEducation: candidateData.higherEducation,
        allergies: candidateData.allergies,
        sportsPreference: candidateData.sportsPreference,
        program: candidateData.program,
        financialGuardian: candidateData.financialGuardian,
        legalGuardian: candidateData.legalGuardian,
      });

      // Stage reste "lead" après le formulaire
      if (!candidate.stage || candidate.stage === 'new') {
        candidate.stage = 'lead';
      }

      // Auto-assign persona if not already set
      if (!candidate.persona) {
        candidate.persona = candidateData.persona || 'student';
      }
    } else {
      // Create new candidate
      candidate = new Candidate({
        ...candidateData,
        stage: 'lead', // Lead après le formulaire
        source: 'candidate_portal',
        persona: candidateData.persona || 'student', // Default persona for portal registrations
        year: new Date().getFullYear(),
      });
    }

    await candidate.save();

    // Trigger automations on stage change or form submission
    if (fromStatus !== candidate.stage) {
      triggerAutomations('status_change', { fromStatus: fromStatus || null, toStatus: candidate.stage }, candidate, 'candidate')
        .catch(err => console.error('[Candidates] Automation trigger error (form):', err.message));
    }
    triggerAutomations('form_submitted', { formId: 'admission-form' }, candidate, 'candidate')
      .catch(err => console.error('[Candidates] Automation trigger error (form_submitted):', err.message));

    res.status(200).json({
      success: true,
      message: 'Formulaire enregistré avec succès',
      candidate: {
        id: candidate._id,
        email: candidate.email,
        stage: candidate.stage,
      },
    });
  } catch (error) {
    console.error('Error saving admission form:', error);

    // Return user-friendly Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ error: `Erreur de validation : ${messages.join(', ')}` });
    }

    if (error.code === 11000) {
      return res.status(400).json({ error: 'Un compte avec cet email existe deja.' });
    }

    res.status(400).json({ error: error.message });
  }
});

// POST - Submit candidate application (with email notification)
router.post('/:id/submit', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    // Only the candidate can submit their own application
    const candidate = await Candidate.findById(id);
    if (!candidate) {
      return res.status(404).json({ error: 'Candidat non trouvé' });
    }

    if (req.user.type === 'candidate' && req.user.id !== id) {
      return res.status(403).json({ error: 'Accès refusé' });
    }

    // Update candidate stage to "preregistered" (application submitted and complete)
    const fromStatus = candidate.stage;
    candidate.stage = 'preregistered';
    candidate.submittedAt = new Date();
    await candidate.save();

    // Trigger automations on stage change
    if (fromStatus !== candidate.stage) {
      triggerAutomations('status_change', { fromStatus, toStatus: candidate.stage }, candidate, 'candidate')
        .catch(err => console.error('[Candidates] Automation trigger error (submit):', err.message));
    }

    // Send confirmation email via template
    try {
      // Get template ID from settings
      const settings = await AppSettings.findOne({ key: 'default' });
      const templateId = settings?.admission?.submissionEmailTemplateId;

      if (!templateId) {
        console.warn('[Candidate Submit] No submission email template configured in settings');
      } else {
        // Get the email template
        const template = await MessageTemplate.findById(templateId);

        if (!template || !template.active) {
          console.warn('[Candidate Submit] Email template not found or inactive');
        } else {
        // Get Resend config
        const resendConfig = await IntegrationConfig.findOne({ key: 'resend', active: true });

        if (!resendConfig || !resendConfig.configured) {
          console.warn('[Candidate Submit] Resend is not configured');
        } else {
          const { apiKey, fromName } = resendConfig.config;

          // Use admission-specific email if configured, otherwise fall back to global fromEmail
          const fromEmail = settings?.admission?.resendFromEmail || resendConfig.config.fromEmail;

          // Replace template variables using universal template utility
          // This supports ALL candidate fields including nested objects like bac.year, legalGuardian.name, etc.
          const subject = replaceTemplateVariables(template.subject, candidate);
          const body = replaceTemplateVariables(template.body, candidate);

          // Send email via Resend
          const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: fromName ? `${fromName} <${fromEmail}>` : fromEmail,
              to: [candidate.email],
              subject,
              html: body,
              tags: [
                { name: 'type', value: 'candidate_submission' },
                { name: 'candidate_id', value: candidate._id.toString() },
              ],
            }),
          });

          if (response.ok) {
            const emailData = await response.json();
            console.log(`[Candidate Submit] Email sent successfully to ${candidate.email}, ID: ${emailData.id}`);
          } else {
            const error = await response.json();
            console.error('[Candidate Submit] Failed to send email:', error);
          }
        }
        }
      }
    } catch (emailError) {
      console.error('[Candidate Submit] Email sending error:', emailError);
      // Don't fail the whole request if email fails
    }

    res.json({
      success: true,
      message: 'Candidature soumise avec succès',
      candidate: {
        id: candidate._id,
        stage: candidate.stage,
        submittedAt: candidate.submittedAt,
      },
    });

  } catch (error) {
    console.error('[Candidate Submit] Error:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST - Invite candidates to interview slots (admin/staff)
router.post('/invite-to-interview', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        candidateIds: { type: "array", items: { type: "string" } },
        sessionId: { type: "string" },
        emailTemplateId: { type: "string" },
        emailOptions: { type: "object" }
      }
    }}}
  } */
  try {
    const { candidateIds, sessionId, emailTemplateId, emailOptions } = req.body;

    if (!candidateIds || !Array.isArray(candidateIds) || candidateIds.length === 0) {
      return res.status(400).json({ error: 'candidateIds array is required' });
    }

    const results = {
      success: [],
      failed: [],
    };

    // Use provided templateId or fall back to settings
    let templateId = emailTemplateId;
    if (!templateId) {
      const settings = await AppSettings.findOne({ key: 'default' });
      templateId = settings?.admission?.interviewInvitationTemplateId;
    }

    for (const candidateId of candidateIds) {
      try {
        const candidate = await Candidate.findById(candidateId);

        if (!candidate) {
          results.failed.push({ candidateId, error: 'Candidate not found' });
          continue;
        }

        // Mettre à jour le candidat pour débloquer l'étape 6
        candidate.interviewSlotsAvailable = true;
        candidate.interviewInvitedAt = new Date();
        candidate.interviewInvitedBy = req.user.email || req.user.username;

        // Si une session est fournie, l'associer
        if (sessionId) {
          candidate.interviewSessionId = sessionId;
        }

        await candidate.save();

        results.success.push({
          candidateId: candidate._id,
          email: candidate.email,
          name: `${candidate.firstName} ${candidate.lastName}`,
        });

        // Envoyer l'email d'invitation avec le nouvel utilitaire
        if (templateId) {
          const emailResult = await sendEmailWithTemplate({
            templateId,
            to: candidate.email,
            variables: candidate,
            from: emailOptions?.from,
            fromName: emailOptions?.fromName,
            tags: [
              { name: 'type', value: 'interview_invitation' },
              { name: 'candidate', value: candidate._id.toString().replace(/[^a-zA-Z0-9_-]/g, '') },
            ]
          });

          if (!emailResult.success) {
            console.warn(`[Interview Invitation] Email failed for ${candidate.email}:`, emailResult.error);
          }
        }
      } catch (error) {
        results.failed.push({ candidateId, error: error.message });
      }
    }

    res.json({
      success: true,
      message: `${results.success.length} candidate(s) invited to interview`,
      results,
    });
  } catch (error) {
    console.error('[Invite to Interview] Error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
