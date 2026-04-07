import express from 'express';
import ClassCouncil from '../models/ClassCouncil.js';
import PedagogicalRecord from '../models/PedagogicalRecord.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

// All class council routes require authentication and pedagogical roles
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff'));
router.use(requirePageAccess('class-councils'));

/**
 * Récupérer tous les conseils de classe
 * GET /api/class-councils
 * Query params: status, promotionId, academicYear
 */
router.get('/', async (req, res) => {
  try {
    const { status, promotionId, academicYear } = req.query;

    const query = {};
    if (status) query.status = status;
    if (promotionId) query.promotionId = promotionId;
    if (academicYear) query.academicYear = academicYear;

    const councils = await ClassCouncil.find(query)
      .sort({ scheduledDate: -1 })
      .limit(100);

    res.json({
      success: true,
      councils,
      count: councils.length,
    });

  } catch (error) {
    console.error('[ClassCouncils] List error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des conseils' });
  }
});

/**
 * Récupérer un conseil de classe par ID
 * GET /api/class-councils/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const council = await ClassCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de classe non trouvé' });
    }

    res.json({
      success: true,
      council,
    });

  } catch (error) {
    console.error('[ClassCouncils] Get error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du conseil' });
  }
});

/**
 * Créer un conseil de classe
 * POST /api/class-councils
 */
router.post('/', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        academicYear: { type: "string" },
        semester: { type: "string" },
        promotionId: { type: "string" },
        promotionName: { type: "string" },
        program: { type: "string" },
        scheduledDate: { type: "string", format: "date-time" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        location: { type: "string" },
        president: { type: "string" },
        attendees: { type: "array", items: { type: "object" } },
        studentIds: { type: "array", items: { type: "string" } }
      },
      required: ["academicYear", "semester", "scheduledDate"]
    }}}
  } */
  try {
    const {
      academicYear, semester, promotionId, promotionName, program,
      scheduledDate, startTime, endTime, location,
      president, attendees, studentIds
    } = req.body;

    if (!academicYear || !semester || !scheduledDate) {
      return res.status(400).json({ error: 'Année académique, semestre et date requis' });
    }

    // Préparer les cas étudiants si des IDs sont fournis
    let studentCases = [];
    if (studentIds && studentIds.length > 0) {
      const students = await Student.find({ _id: { $in: studentIds } });
      studentCases = students.map(s => ({
        studentId: s._id,
        matricule: s.matricule,
        name: `${s.firstName} ${s.lastName}`,
        status: 'pending',
      }));
    }

    const council = new ClassCouncil({
      academicYear,
      semester,
      promotionId,
      promotionName,
      program,
      scheduledDate,
      startTime,
      endTime,
      location,
      president,
      attendees: attendees || [],
      studentCases,
      status: 'scheduled',
      createdBy: req.user?.name || req.user?.email,
      createdById: req.user?.id,
    });

    await council.save();

    console.log(`[ClassCouncils] Created: ${council.sessionCode}`);

    res.status(201).json({
      success: true,
      message: 'Conseil de classe créé',
      council,
    });

  } catch (error) {
    console.error('[ClassCouncils] Create error:', error);
    res.status(500).json({ error: 'Erreur lors de la création du conseil' });
  }
});

/**
 * Modifier un conseil de classe
 * PUT /api/class-councils/:id
 */
router.put('/:id', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        academicYear: { type: "string" },
        semester: { type: "string" },
        promotionId: { type: "string" },
        promotionName: { type: "string" },
        program: { type: "string" },
        scheduledDate: { type: "string", format: "date-time" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        location: { type: "string" },
        president: { type: "string" },
        attendees: { type: "array", items: { type: "object" } }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    const updates = req.body;

    const council = await ClassCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de classe non trouvé' });
    }

    // Ne pas permettre la modification si le conseil est terminé
    if (council.status === 'completed') {
      return res.status(400).json({ error: 'Impossible de modifier un conseil terminé' });
    }

    Object.assign(council, updates);
    await council.save();

    res.json({
      success: true,
      message: 'Conseil mis à jour',
      council,
    });

  } catch (error) {
    console.error('[ClassCouncils] Update error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du conseil' });
  }
});

/**
 * Ajouter des étudiants au conseil
 * POST /api/class-councils/:id/students
 */
router.post('/:id/students', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentIds: { type: "array", items: { type: "string" } }
      },
      required: ["studentIds"]
    }}}
  } */
  try {
    const { id } = req.params;
    const { studentIds } = req.body;

    if (!studentIds || studentIds.length === 0) {
      return res.status(400).json({ error: 'Liste d\'étudiants requise' });
    }

    const council = await ClassCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de classe non trouvé' });
    }

    const students = await Student.find({ _id: { $in: studentIds } });
    const newCases = students
      .filter(s => !council.studentCases.some(c => c.studentId.equals(s._id)))
      .map(s => ({
        studentId: s._id,
        matricule: s.matricule,
        name: `${s.firstName} ${s.lastName}`,
        status: 'pending',
      }));

    council.studentCases.push(...newCases);
    await council.save();

    res.json({
      success: true,
      message: `${newCases.length} étudiant(s) ajouté(s)`,
      council,
    });

  } catch (error) {
    console.error('[ClassCouncils] Add students error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout des étudiants' });
  }
});

/**
 * Démarrer un conseil de classe
 * PUT /api/class-councils/:id/start
 */
router.put('/:id/start', async (req, res) => {
  try {
    const { id } = req.params;

    const council = await ClassCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de classe non trouvé' });
    }

    if (council.status !== 'scheduled') {
      return res.status(400).json({ error: 'Le conseil ne peut pas être démarré' });
    }

    council.status = 'in_progress';
    council.startedAt = new Date();
    await council.save();

    console.log(`[ClassCouncils] Started: ${council.sessionCode}`);

    res.json({
      success: true,
      message: 'Conseil démarré',
      council,
    });

  } catch (error) {
    console.error('[ClassCouncils] Start error:', error);
    res.status(500).json({ error: 'Erreur lors du démarrage du conseil' });
  }
});

/**
 * Ajouter un commentaire enseignant pour un étudiant
 * POST /api/class-councils/:id/case/:studentId/comment
 */
router.post('/:id/case/:studentId/comment', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        teacher: { type: "string" },
        teacherId: { type: "string" },
        comment: { type: "string" },
        subject: { type: "string" }
      },
      required: ["teacher", "comment"]
    }}}
  } */
  try {
    const { id, studentId } = req.params;
    const { teacher, teacherId, comment, subject } = req.body;

    const council = await ClassCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de classe non trouvé' });
    }

    const studentCase = council.studentCases.find(c => c.studentId.toString() === studentId);
    if (!studentCase) {
      return res.status(404).json({ error: 'Étudiant non trouvé dans ce conseil' });
    }

    studentCase.teacherComments.push({
      teacher,
      teacherId,
      comment,
      subject,
    });

    await council.save();

    res.json({
      success: true,
      message: 'Commentaire ajouté',
      studentCase,
    });

  } catch (error) {
    console.error('[ClassCouncils] Add comment error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout du commentaire' });
  }
});

/**
 * Enregistrer une décision pour un étudiant
 * PUT /api/class-councils/:id/case/:studentId
 */
router.put('/:id/case/:studentId', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        decision: { type: "string" },
        decisionDetails: { type: "string" },
        conditions: { type: "array", items: { type: "string" } },
        votingResult: { type: "object" }
      },
      required: ["decision"]
    }}}
  } */
  try {
    const { id, studentId } = req.params;
    const { decision, decisionDetails, conditions, votingResult } = req.body;

    if (!decision) {
      return res.status(400).json({ error: 'Décision requise' });
    }

    const council = await ClassCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de classe non trouvé' });
    }

    const studentCase = council.studentCases.find(c => c.studentId.toString() === studentId);
    if (!studentCase) {
      return res.status(404).json({ error: 'Étudiant non trouvé dans ce conseil' });
    }

    studentCase.decision = decision;
    studentCase.decisionDetails = decisionDetails;
    studentCase.conditions = conditions || [];
    studentCase.votingResult = votingResult;
    studentCase.status = 'decided';
    studentCase.decidedAt = new Date();

    await council.save();

    // Créer l'entrée dans le carnet pédagogique de l'étudiant
    let record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      record = new PedagogicalRecord({ studentId });
    }

    record.councilDecisions.push({
      councilType: 'class_council',
      sessionId: council._id,
      sessionCode: council.sessionCode,
      sessionDate: council.scheduledDate,
      decision,
      details: decisionDetails,
      conditions: conditions || [],
      decidedBy: council.attendees.filter(a => a.present).map(a => a.name),
      votingResult,
    });

    await record.save();

    console.log(`[ClassCouncils] Decision recorded for student ${studentId}: ${decision}`);

    res.json({
      success: true,
      message: 'Décision enregistrée',
      studentCase,
    });

  } catch (error) {
    console.error('[ClassCouncils] Record decision error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement de la décision' });
  }
});

/**
 * Marquer la présence d'un participant
 * PUT /api/class-councils/:id/attendee/:attendeeId/presence
 */
router.put('/:id/attendee/:attendeeId/presence', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        present: { type: "boolean" }
      },
      required: ["present"]
    }}}
  } */
  try {
    const { id, attendeeId } = req.params;
    const { present } = req.body;

    const council = await ClassCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de classe non trouvé' });
    }

    const attendee = council.attendees.id(attendeeId);
    if (!attendee) {
      return res.status(404).json({ error: 'Participant non trouvé' });
    }

    attendee.present = present;
    if (present) {
      attendee.arrivedAt = new Date();
    }

    await council.save();

    res.json({
      success: true,
      message: 'Présence mise à jour',
      attendee,
    });

  } catch (error) {
    console.error('[ClassCouncils] Update presence error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la présence' });
  }
});

/**
 * Clôturer un conseil avec le procès-verbal
 * PUT /api/class-councils/:id/complete
 */
router.put('/:id/complete', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        summary: { type: "string" },
        generalObservations: { type: "string" },
        recommendations: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    const { summary, generalObservations, recommendations, yearReview, miscTopics } = req.body;

    const council = await ClassCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de classe non trouvé' });
    }

    // Calculer les statistiques
    const stats = {
      totalStudents: council.studentCases.length,
      passed: council.studentCases.filter(c => c.decision === 'pass').length,
      repeated: council.studentCases.filter(c => c.decision === 'repeat').length,
      conditionalPass: council.studentCases.filter(c => c.decision === 'conditional_pass').length,
      honors: council.studentCases.filter(c => c.decision === 'honors').length,
      warnings: council.studentCases.filter(c => c.decision === 'warning_academic').length,
      excluded: council.studentCases.filter(c => c.decision === 'exclusion').length,
    };

    council.minutes = {
      summary,
      generalObservations,
      recommendations: recommendations || [],
      yearReview: yearReview || [],
      miscTopics: miscTopics || [],
      promotionStats: stats,
      recordedBy: req.user?.name || req.user?.email,
      recordedById: req.user?.id,
      recordedAt: new Date(),
    };

    council.status = 'completed';
    council.completedAt = new Date();

    await council.save();

    console.log(`[ClassCouncils] Completed: ${council.sessionCode}`);

    res.json({
      success: true,
      message: 'Conseil clôturé',
      council,
    });

  } catch (error) {
    console.error('[ClassCouncils] Complete error:', error);
    res.status(500).json({ error: 'Erreur lors de la clôture du conseil' });
  }
});

/**
 * Annuler un conseil de classe
 * DELETE /api/class-councils/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const council = await ClassCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de classe non trouvé' });
    }

    if (council.status === 'completed') {
      return res.status(400).json({ error: 'Impossible d\'annuler un conseil terminé' });
    }

    council.status = 'cancelled';
    council.cancelledAt = new Date();
    council.cancellationReason = reason;
    await council.save();

    console.log(`[ClassCouncils] Cancelled: ${council.sessionCode}`);

    res.json({
      success: true,
      message: 'Conseil annulé',
      council,
    });

  } catch (error) {
    console.error('[ClassCouncils] Cancel error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'annulation du conseil' });
  }
});

export default router;
