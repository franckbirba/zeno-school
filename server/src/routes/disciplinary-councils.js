import express from 'express';
import DisciplinaryCouncil from '../models/DisciplinaryCouncil.js';
import PedagogicalRecord from '../models/PedagogicalRecord.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

// All disciplinary council routes require authentication
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff'));
router.use(requirePageAccess('disciplinary-councils'));

/**
 * Récupérer tous les conseils de discipline
 * GET /api/disciplinary-councils
 * Query params: status, studentId, category
 */
router.get('/', async (req, res) => {
  try {
    const { status, studentId, category } = req.query;

    const query = {};
    if (status) query.status = status;
    if (studentId) query['student.studentId'] = studentId;
    if (category) query['incident.category'] = category;

    const councils = await DisciplinaryCouncil.find(query)
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({
      success: true,
      councils,
      count: councils.length,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] List error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des conseils' });
  }
});

/**
 * Récupérer un conseil de discipline par ID
 * GET /api/disciplinary-councils/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    res.json({
      success: true,
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Get error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du conseil' });
  }
});

/**
 * Signaler un incident (crée un conseil en statut incident_reported)
 * POST /api/disciplinary-councils
 */
router.post('/', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" },
        incident: { type: "object", properties: {
          description: { type: "string" },
          category: { type: "string" },
          date: { type: "string", format: "date-time" }
        }}
      },
      required: ["studentId", "incident"]
    }}}
  } */
  try {
    const { incident, studentId } = req.body;

    if (!incident || !incident.description || !incident.category || !studentId) {
      return res.status(400).json({ error: 'Description de l\'incident, catégorie et étudiant requis' });
    }

    // Récupérer les infos de l'étudiant
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ error: 'Étudiant non trouvé' });
    }

    const council = new DisciplinaryCouncil({
      incident: {
        ...incident,
        date: incident.date || new Date(),
        reportedBy: req.user?.name || req.user?.email,
        reportedById: req.user?.id,
      },
      student: {
        studentId: student._id,
        matricule: student.matricule,
        name: `${student.firstName} ${student.lastName}`,
        email: student.email,
        phone: student.phone,
        program: student.program,
        promotion: student.promotionName,
        promotionId: student.promotionId,
      },
      status: 'incident_reported',
      createdBy: req.user?.name || req.user?.email,
      createdById: req.user?.id,
    });

    await council.save();

    console.log(`[DisciplinaryCouncils] Incident reported: ${council.sessionCode}`);

    res.status(201).json({
      success: true,
      message: 'Incident signalé',
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Report incident error:', error);
    res.status(500).json({ error: 'Erreur lors du signalement de l\'incident' });
  }
});

/**
 * Planifier le conseil de discipline
 * PUT /api/disciplinary-councils/:id/schedule
 */
router.put('/:id/schedule', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        scheduledDate: { type: "string", format: "date-time" },
        startTime: { type: "string" },
        location: { type: "string" },
        commission: { type: "array", items: { type: "object" } }
      },
      required: ["scheduledDate", "location"]
    }}}
  } */
  try {
    const { id } = req.params;
    const { scheduledDate, startTime, location, commission } = req.body;

    if (!scheduledDate || !location) {
      return res.status(400).json({ error: 'Date et lieu requis' });
    }

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    council.scheduledDate = scheduledDate;
    council.startTime = startTime;
    council.location = location;
    council.commission = commission || [];
    council.status = 'scheduled';

    // Calculer la date limite d'appel (15 jours après la date prévue)
    const deadline = new Date(scheduledDate);
    deadline.setDate(deadline.getDate() + 15);
    council.appeal = council.appeal || {};
    council.appeal.deadline = deadline;

    await council.save();

    console.log(`[DisciplinaryCouncils] Scheduled: ${council.sessionCode}`);

    res.json({
      success: true,
      message: 'Conseil planifié',
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Schedule error:', error);
    res.status(500).json({ error: 'Erreur lors de la planification' });
  }
});

/**
 * Ajouter une convocation
 * POST /api/disciplinary-councils/:id/convocations
 */
router.post('/:id/convocations', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        convocations: { type: "array", items: { type: "object" } }
      },
      required: ["convocations"]
    }}}
  } */
  try {
    const { id } = req.params;
    const { convocations } = req.body;

    if (!convocations || convocations.length === 0) {
      return res.status(400).json({ error: 'Convocations requises' });
    }

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    convocations.forEach(c => {
      council.convocations.push({
        ...c,
        sentAt: new Date(),
        confirmed: false,
        attended: false,
      });
    });

    if (council.status === 'scheduled') {
      council.status = 'convocations_sent';
    }

    await council.save();

    res.json({
      success: true,
      message: `${convocations.length} convocation(s) ajoutée(s)`,
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Add convocations error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout des convocations' });
  }
});

/**
 * Confirmer une convocation
 * PUT /api/disciplinary-councils/:id/convocations/:convocationId/confirm
 */
router.put('/:id/convocations/:convocationId/confirm', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        confirmed: { type: "boolean" },
        notes: { type: "string" }
      },
      required: ["confirmed"]
    }}}
  } */
  try {
    const { id, convocationId } = req.params;
    const { confirmed, notes } = req.body;

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    const convocation = council.convocations.id(convocationId);
    if (!convocation) {
      return res.status(404).json({ error: 'Convocation non trouvée' });
    }

    convocation.confirmed = confirmed;
    convocation.confirmedAt = new Date();
    if (notes) convocation.notes = notes;

    await council.save();

    res.json({
      success: true,
      message: 'Convocation mise à jour',
      convocation,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Confirm convocation error:', error);
    res.status(500).json({ error: 'Erreur lors de la confirmation' });
  }
});

/**
 * Démarrer le conseil
 * PUT /api/disciplinary-councils/:id/start
 */
router.put('/:id/start', async (req, res) => {
  try {
    const { id } = req.params;

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    council.status = 'in_progress';

    await council.save();

    console.log(`[DisciplinaryCouncils] Started: ${council.sessionCode}`);

    res.json({
      success: true,
      message: 'Conseil démarré',
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Start error:', error);
    res.status(500).json({ error: 'Erreur lors du démarrage' });
  }
});

/**
 * Marquer la présence à la convocation
 * PUT /api/disciplinary-councils/:id/convocations/:convocationId/attendance
 */
router.put('/:id/convocations/:convocationId/attendance', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        attended: { type: "boolean" }
      },
      required: ["attended"]
    }}}
  } */
  try {
    const { id, convocationId } = req.params;
    const { attended } = req.body;

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    const convocation = council.convocations.id(convocationId);
    if (!convocation) {
      return res.status(404).json({ error: 'Convocation non trouvée' });
    }

    convocation.attended = attended;

    await council.save();

    res.json({
      success: true,
      message: 'Présence mise à jour',
      convocation,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Mark attendance error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la présence' });
  }
});

/**
 * Enregistrer la délibération
 * PUT /api/disciplinary-councils/:id/deliberation
 */
router.put('/:id/deliberation', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        deliberation: { type: "object" }
      },
      required: ["deliberation"]
    }}}
  } */
  try {
    const { id } = req.params;
    const { deliberation } = req.body;

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    council.deliberation = deliberation;
    council.status = 'deliberation';

    await council.save();

    res.json({
      success: true,
      message: 'Délibération enregistrée',
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Record deliberation error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement de la délibération' });
  }
});

/**
 * Enregistrer la décision
 * PUT /api/disciplinary-councils/:id/decision
 */
router.put('/:id/decision', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        decision: { type: "object", properties: {
          type: { type: "string" },
          details: { type: "string" },
          duration: { type: "string" },
          conditions: { type: "array", items: { type: "string" } },
          tigHours: { type: "number" },
          tigType: { type: "string" },
          effectiveDate: { type: "string", format: "date" },
          endDate: { type: "string", format: "date" },
          votingResult: { type: "object" }
        }}
      },
      required: ["decision"]
    }}}
  } */
  try {
    const { id } = req.params;
    const { decision } = req.body;

    if (!decision || !decision.type) {
      return res.status(400).json({ error: 'Type de décision requis' });
    }

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    council.decision = {
      ...decision,
      decidedAt: new Date(),
      decidedBy: council.commission.filter(m => m.present).map(m => m.name),
    };
    council.status = 'decided';

    // Calculer la date limite d'appel (15 jours après décision)
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 15);
    council.appeal.deadline = deadline;

    await council.save();

    // Créer l'entrée dans le carnet pédagogique
    const studentId = council.student.studentId;
    let record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      record = new PedagogicalRecord({ studentId });
    }

    record.councilDecisions.push({
      councilType: 'disciplinary_council',
      sessionId: council._id,
      sessionCode: council.sessionCode,
      sessionDate: council.scheduledDate,
      decision: decision.type,
      details: decision.details,
      duration: decision.duration,
      conditions: decision.conditions || [],
      decidedBy: council.commission.filter(m => m.present).map(m => m.name),
      votingResult: decision.votingResult,
    });

    // Si la décision est un TIG, créer l'entrée TIG
    if (decision.type === 'tig' && decision.tigHours) {
      record.tig.push({
        reason: `Suite au conseil de discipline ${council.sessionCode}`,
        hoursRequired: decision.tigHours,
        hoursCompleted: 0,
        tigType: decision.tigType,
        startDate: decision.effectiveDate || new Date(),
        deadline: decision.endDate,
        assignedBy: 'Conseil de discipline',
        status: 'assigned',
      });
    }

    await record.save();

    console.log(`[DisciplinaryCouncils] Decision recorded: ${council.sessionCode} - ${decision.type}`);

    res.json({
      success: true,
      message: 'Décision enregistrée',
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Record decision error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement de la décision' });
  }
});

/**
 * Enregistrer le procès-verbal
 * PUT /api/disciplinary-councils/:id/minutes
 */
router.put('/:id/minutes', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        content: { type: "string" },
        attachments: { type: "array", items: { type: "object" } }
      },
      required: ["content"]
    }}}
  } */
  try {
    const { id } = req.params;
    const { content, attachments } = req.body;

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    council.minutes = {
      content,
      attachments: attachments || [],
      signedBy: [],
      finalized: false,
    };
    council.status = 'minutes_pending';

    await council.save();

    res.json({
      success: true,
      message: 'Procès-verbal enregistré',
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Record minutes error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement du PV' });
  }
});

/**
 * Signer le procès-verbal
 * POST /api/disciplinary-councils/:id/minutes/sign
 */
router.post('/:id/minutes/sign', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        role: { type: "string" }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    const { name, role } = req.body;

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    if (!council.minutes) {
      return res.status(400).json({ error: 'Procès-verbal non enregistré' });
    }

    council.minutes.signedBy.push({
      name: name || req.user?.name,
      role: role || 'member',
      signedAt: new Date(),
    });

    await council.save();

    res.json({
      success: true,
      message: 'Signature ajoutée',
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Sign minutes error:', error);
    res.status(500).json({ error: 'Erreur lors de la signature' });
  }
});

/**
 * Finaliser le procès-verbal
 * PUT /api/disciplinary-councils/:id/minutes/finalize
 */
router.put('/:id/minutes/finalize', async (req, res) => {
  try {
    const { id } = req.params;

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    if (!council.minutes) {
      return res.status(400).json({ error: 'Procès-verbal non enregistré' });
    }

    council.minutes.finalized = true;
    council.minutes.finalizedAt = new Date();
    council.minutes.finalizedBy = req.user?.name || req.user?.email;
    council.status = 'closed';

    await council.save();

    console.log(`[DisciplinaryCouncils] Finalized: ${council.sessionCode}`);

    res.json({
      success: true,
      message: 'Procès-verbal finalisé, conseil clôturé',
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Finalize minutes error:', error);
    res.status(500).json({ error: 'Erreur lors de la finalisation' });
  }
});

/**
 * Enregistrer un appel
 * POST /api/disciplinary-councils/:id/appeal
 */
router.post('/:id/appeal', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        reason: { type: "string" },
        documents: { type: "array", items: { type: "object" } }
      },
      required: ["reason"]
    }}}
  } */
  try {
    const { id } = req.params;
    const { reason, documents } = req.body;

    if (!reason) {
      return res.status(400).json({ error: 'Motif de l\'appel requis' });
    }

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    // Vérifier si l'appel est encore possible
    if (council.appeal?.deadline && new Date() > new Date(council.appeal.deadline)) {
      return res.status(400).json({ error: 'Date limite d\'appel dépassée' });
    }

    council.appeal = {
      ...council.appeal,
      requested: true,
      requestDate: new Date(),
      reason,
      documents: documents || [],
      outcome: 'pending',
    };
    council.status = 'appealed';

    await council.save();

    // Mettre à jour le carnet pédagogique
    const studentId = council.student.studentId;
    const record = await PedagogicalRecord.findOne({ studentId });
    if (record) {
      const decision = record.councilDecisions.find(
        d => d.sessionId?.toString() === council._id.toString()
      );
      if (decision) {
        decision.appeal = {
          requested: true,
          date: new Date(),
          reason,
          status: 'pending',
        };
        await record.save();
      }
    }

    console.log(`[DisciplinaryCouncils] Appeal registered: ${council.sessionCode}`);

    res.json({
      success: true,
      message: 'Appel enregistré',
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Register appeal error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement de l\'appel' });
  }
});

/**
 * Traiter un appel
 * PUT /api/disciplinary-councils/:id/appeal
 */
router.put('/:id/appeal', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        outcome: { type: "string" },
        newDecision: { type: "string" },
        newDecisionDetails: { type: "string" },
        reviewCommission: { type: "array", items: { type: "object" } }
      },
      required: ["outcome"]
    }}}
  } */
  try {
    const { id } = req.params;
    const { outcome, newDecision, newDecisionDetails, reviewCommission } = req.body;

    if (!outcome) {
      return res.status(400).json({ error: 'Résultat de l\'appel requis' });
    }

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    council.appeal.outcome = outcome;
    council.appeal.reviewDate = new Date();
    council.appeal.reviewCommission = reviewCommission || [];
    council.appeal.closedAt = new Date();
    council.appeal.closedBy = req.user?.name || req.user?.email;

    if (outcome === 'modified' || outcome === 'overturned') {
      council.appeal.newDecision = newDecision;
      council.appeal.newDecisionDetails = newDecisionDetails;
    }

    council.status = 'closed';

    await council.save();

    // Mettre à jour le carnet pédagogique
    const studentId = council.student.studentId;
    const record = await PedagogicalRecord.findOne({ studentId });
    if (record) {
      const decision = record.councilDecisions.find(
        d => d.sessionId?.toString() === council._id.toString()
      );
      if (decision) {
        decision.appeal.status = outcome === 'upheld' ? 'rejected' : 'accepted';
        decision.appeal.outcome = newDecisionDetails || outcome;
        await record.save();
      }
    }

    console.log(`[DisciplinaryCouncils] Appeal processed: ${council.sessionCode} - ${outcome}`);

    res.json({
      success: true,
      message: 'Appel traité',
      council,
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Process appeal error:', error);
    res.status(500).json({ error: 'Erreur lors du traitement de l\'appel' });
  }
});

/**
 * Annuler un conseil de discipline
 * DELETE /api/disciplinary-councils/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const council = await DisciplinaryCouncil.findById(id);
    if (!council) {
      return res.status(404).json({ error: 'Conseil de discipline non trouvé' });
    }

    if (['decided', 'closed'].includes(council.status)) {
      return res.status(400).json({ error: 'Impossible d\'annuler un conseil avec décision' });
    }

    await DisciplinaryCouncil.findByIdAndDelete(id);

    console.log(`[DisciplinaryCouncils] Deleted: ${council.sessionCode}`);

    res.json({
      success: true,
      message: 'Conseil de discipline supprimé',
    });

  } catch (error) {
    console.error('[DisciplinaryCouncils] Delete error:', error);
    res.status(500).json({ error: 'Erreur lors de la suppression' });
  }
});

export default router;
