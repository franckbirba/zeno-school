import express from 'express';
import PedagogicalRecord from '../models/PedagogicalRecord.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

// All pedagogical record routes require authentication and staff roles
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff'));
router.use(requirePageAccess('grades'));

/**
 * Récupérer le carnet pédagogique d'un étudiant
 * GET /api/pedagogical-records/:studentId
 */
router.get('/:studentId', async (req, res) => {
  try {
    const { studentId } = req.params;

    let record = await PedagogicalRecord.findOne({ studentId });

    // Créer un carnet vide si n'existe pas
    if (!record) {
      record = new PedagogicalRecord({
        studentId,
        comments: [],
        sanctions: [],
        convocations: [],
        alerts: [],
        tracking: [],
        recommendations: {},
      });
      await record.save();
    }

    res.json({
      success: true,
      record,
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Get error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération du carnet pédagogique' });
  }
});

/**
 * Ajouter un commentaire
 * POST /api/pedagogical-records/:studentId/comments
 */
router.post('/:studentId/comments', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        content: { type: "string" },
        author: { type: "string" },
        authorId: { type: "string" },
        category: { type: "string" },
        visibility: { type: "string" }
      },
      required: ["content", "author"]
    }}}
  } */
  try {
    const { studentId } = req.params;
    const { content, author, authorId, category, visibility } = req.body;

    if (!content || !author) {
      return res.status(400).json({ error: 'Contenu et auteur requis' });
    }

    let record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      record = new PedagogicalRecord({ studentId });
    }

    record.comments.push({
      content,
      author,
      authorId,
      category: category || 'general',
      visibility: visibility || 'staff',
    });

    record.lastUpdatedBy = author;
    await record.save();

    res.json({
      success: true,
      message: 'Commentaire ajouté',
      comment: record.comments[record.comments.length - 1],
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Add comment error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout du commentaire' });
  }
});

/**
 * Ajouter une sanction
 * POST /api/pedagogical-records/:studentId/sanctions
 */
router.post('/:studentId/sanctions', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        type: { type: "string" },
        reason: { type: "string" },
        description: { type: "string" },
        startDate: { type: "string", format: "date" },
        endDate: { type: "string", format: "date" },
        duration: { type: "string" },
        author: { type: "string" },
        authorId: { type: "string" },
        notifiedStudent: { type: "boolean" },
        notifiedParents: { type: "boolean" }
      },
      required: ["type", "reason", "startDate", "author"]
    }}}
  } */
  try {
    const { studentId } = req.params;
    const { type, reason, description, startDate, endDate, duration, author, authorId, notifiedStudent, notifiedParents } = req.body;

    if (!type || !reason || !startDate || !author) {
      return res.status(400).json({ error: 'Type, raison, date de début et auteur requis' });
    }

    let record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      record = new PedagogicalRecord({ studentId });
    }

    record.sanctions.push({
      type,
      reason,
      description,
      startDate,
      endDate,
      duration,
      author,
      authorId,
      notifiedStudent: notifiedStudent || false,
      notifiedParents: notifiedParents || false,
      status: 'active',
    });

    record.lastUpdatedBy = author;
    await record.save();

    // TODO: Envoyer email à l'étudiant et parents si notifié
    console.log(`[PedagogicalRecords] Sanction added for student ${studentId}: ${type}`);

    res.json({
      success: true,
      message: 'Sanction ajoutée',
      sanction: record.sanctions[record.sanctions.length - 1],
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Add sanction error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout de la sanction' });
  }
});

/**
 * Ajouter une convocation
 * POST /api/pedagogical-records/:studentId/convocations
 */
router.post('/:studentId/convocations', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        reason: { type: "string" },
        type: { type: "string" },
        date: { type: "string", format: "date-time" },
        time: { type: "string" },
        location: { type: "string" },
        organizer: { type: "string" },
        organizerId: { type: "string" },
        attendees: { type: "array", items: { type: "object" } },
        notifiedStudent: { type: "boolean" }
      },
      required: ["reason", "type", "date", "organizer"]
    }}}
  } */
  try {
    const { studentId } = req.params;
    const { reason, type, date, time, location, organizer, organizerId, attendees, notifiedStudent } = req.body;

    if (!reason || !type || !date || !organizer) {
      return res.status(400).json({ error: 'Raison, type, date et organisateur requis' });
    }

    let record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      record = new PedagogicalRecord({ studentId });
    }

    record.convocations.push({
      reason,
      type,
      date,
      time,
      location,
      organizer,
      organizerId,
      attendees: attendees || [],
      status: 'scheduled',
      notifiedStudent: notifiedStudent || false,
    });

    record.lastUpdatedBy = organizer;
    await record.save();

    // TODO: Envoyer email à l'étudiant
    console.log(`[PedagogicalRecords] Convocation added for student ${studentId}: ${type}`);

    res.json({
      success: true,
      message: 'Convocation ajoutée',
      convocation: record.convocations[record.convocations.length - 1],
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Add convocation error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout de la convocation' });
  }
});

/**
 * Mettre à jour le statut d'une convocation
 * PUT /api/pedagogical-records/:studentId/convocations/:convocationId
 */
router.put('/:studentId/convocations/:convocationId', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        status: { type: "string" },
        outcome: { type: "string" },
        actionPlan: { type: "string" },
        nextSteps: { type: "string" }
      }
    }}}
  } */
  try {
    const { studentId, convocationId } = req.params;
    const { status, outcome, actionPlan, nextSteps } = req.body;

    const record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      return res.status(404).json({ error: 'Carnet pédagogique non trouvé' });
    }

    const convocation = record.convocations.id(convocationId);
    if (!convocation) {
      return res.status(404).json({ error: 'Convocation non trouvée' });
    }

    if (status) convocation.status = status;
    if (outcome) convocation.outcome = outcome;
    if (actionPlan) convocation.actionPlan = actionPlan;
    if (nextSteps) convocation.nextSteps = nextSteps;

    await record.save();

    res.json({
      success: true,
      message: 'Convocation mise à jour',
      convocation,
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Update convocation error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de la convocation' });
  }
});

/**
 * Ajouter une alerte / point d'attention
 * POST /api/pedagogical-records/:studentId/alerts
 */
router.post('/:studentId/alerts', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        type: { type: "string" },
        severity: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        author: { type: "string" },
        authorId: { type: "string" },
        assignedTo: { type: "string" }
      },
      required: ["type", "title", "author"]
    }}}
  } */
  try {
    const { studentId } = req.params;
    const { type, severity, title, description, author, authorId, assignedTo } = req.body;

    if (!type || !title || !author) {
      return res.status(400).json({ error: 'Type, titre et auteur requis' });
    }

    let record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      record = new PedagogicalRecord({ studentId });
    }

    record.alerts.push({
      type,
      severity: severity || 'medium',
      title,
      description,
      author,
      authorId,
      assignedTo,
      status: 'open',
    });

    record.lastUpdatedBy = author;
    await record.save();

    // TODO: Envoyer email au responsable assigné
    console.log(`[PedagogicalRecords] Alert added for student ${studentId}: ${title}`);

    res.json({
      success: true,
      message: 'Alerte ajoutée',
      alert: record.alerts[record.alerts.length - 1],
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Add alert error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout de l\'alerte' });
  }
});

/**
 * Mettre à jour une alerte
 * PUT /api/pedagogical-records/:studentId/alerts/:alertId
 */
router.put('/:studentId/alerts/:alertId', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        status: { type: "string" },
        resolution: { type: "string" },
        assignedTo: { type: "string" }
      }
    }}}
  } */
  try {
    const { studentId, alertId } = req.params;
    const { status, resolution, assignedTo } = req.body;

    const record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      return res.status(404).json({ error: 'Carnet pédagogique non trouvé' });
    }

    const alert = record.alerts.id(alertId);
    if (!alert) {
      return res.status(404).json({ error: 'Alerte non trouvée' });
    }

    if (status) alert.status = status;
    if (resolution) {
      alert.resolution = resolution;
      alert.resolvedAt = new Date();
    }
    if (assignedTo) alert.assignedTo = assignedTo;

    await record.save();

    res.json({
      success: true,
      message: 'Alerte mise à jour',
      alert,
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Update alert error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour de l\'alerte' });
  }
});

/**
 * Ajouter un suivi individualisé
 * POST /api/pedagogical-records/:studentId/tracking
 */
router.post('/:studentId/tracking', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        type: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        participants: { type: "array", items: { type: "object" } },
        outcomes: { type: "string" },
        recommendations: { type: "string" },
        nextMeeting: { type: "string", format: "date-time" },
        author: { type: "string" },
        authorId: { type: "string" }
      },
      required: ["type", "author"]
    }}}
  } */
  try {
    const { studentId } = req.params;
    const { type, title, description, participants, outcomes, recommendations, nextMeeting, author, authorId } = req.body;

    if (!type || !author) {
      return res.status(400).json({ error: 'Type et auteur requis' });
    }

    let record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      record = new PedagogicalRecord({ studentId });
    }

    record.tracking.push({
      type,
      title,
      description,
      participants: participants || [],
      outcomes,
      recommendations,
      nextMeeting,
      author,
      authorId,
    });

    record.lastUpdatedBy = author;
    record.lastReviewDate = new Date();
    await record.save();

    res.json({
      success: true,
      message: 'Suivi ajouté',
      tracking: record.tracking[record.tracking.length - 1],
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Add tracking error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout du suivi' });
  }
});

/**
 * Récupérer tous les étudiants avec des alertes actives
 * GET /api/pedagogical-records/alerts/active
 */
router.get('/alerts/active', async (req, res) => {
  try {
    const records = await PedagogicalRecord.find({
      'alerts.status': { $in: ['open', 'in_progress'] },
    }).populate('studentId', 'firstName lastName matricule email');

    const activeAlerts = records.map(record => ({
      student: record.studentId,
      alerts: record.alerts.filter(a => ['open', 'in_progress'].includes(a.status)),
    }));

    res.json({
      success: true,
      activeAlerts,
      count: activeAlerts.reduce((sum, item) => sum + item.alerts.length, 0),
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Get active alerts error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des alertes' });
  }
});

// ============================================
// TIG (Travaux d'Intérêt Général) Routes
// ============================================

/**
 * Récupérer tous les TIG en cours (vue admin)
 * GET /api/pedagogical-records/tig/pending
 */
router.get('/tig/pending', async (req, res) => {
  try {
    const records = await PedagogicalRecord.find({
      'tig.status': { $in: ['assigned', 'in_progress'] },
    }).populate('studentId', 'firstName lastName matricule email promotionId');

    const pendingTig = records.flatMap(record =>
      record.tig
        .filter(t => ['assigned', 'in_progress'].includes(t.status))
        .map(t => ({
          ...t.toObject(),
          student: record.studentId,
          pedagogicalRecordId: record._id,
        }))
    );

    res.json({
      success: true,
      tig: pendingTig,
      count: pendingTig.length,
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Get pending TIG error:', error);
    res.status(500).json({ error: 'Erreur lors de la récupération des TIG' });
  }
});

/**
 * Créer un TIG pour un étudiant
 * POST /api/pedagogical-records/:studentId/tig
 */
router.post('/:studentId/tig', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        reason: { type: "string" },
        hoursRequired: { type: "number" },
        tigType: { type: "string" },
        startDate: { type: "string", format: "date" },
        deadline: { type: "string", format: "date" },
        notes: { type: "string" },
        sanctionId: { type: "string" },
        assignedBy: { type: "string" },
        assignedById: { type: "string" }
      },
      required: ["reason", "hoursRequired", "assignedBy"]
    }}}
  } */
  try {
    const { studentId } = req.params;
    const { reason, hoursRequired, tigType, startDate, deadline, notes, sanctionId, assignedBy, assignedById } = req.body;

    if (!reason || !hoursRequired || !assignedBy) {
      return res.status(400).json({ error: 'Raison, heures requises et auteur requis' });
    }

    let record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      record = new PedagogicalRecord({ studentId });
    }

    record.tig.push({
      reason,
      hoursRequired,
      hoursCompleted: 0,
      tigType,
      startDate: startDate || new Date(),
      deadline,
      notes,
      sanctionId,
      assignedBy,
      assignedById,
      status: 'assigned',
      activities: [],
    });

    record.lastUpdatedBy = assignedBy;
    await record.save();

    console.log(`[PedagogicalRecords] TIG created for student ${studentId}: ${hoursRequired}h`);

    res.json({
      success: true,
      message: 'TIG créé',
      tig: record.tig[record.tig.length - 1],
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Create TIG error:', error);
    res.status(500).json({ error: 'Erreur lors de la création du TIG' });
  }
});

/**
 * Modifier un TIG
 * PUT /api/pedagogical-records/:studentId/tig/:tigId
 */
router.put('/:studentId/tig/:tigId', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        hoursRequired: { type: "number" },
        tigType: { type: "string" },
        deadline: { type: "string", format: "date" },
        notes: { type: "string" },
        status: { type: "string" }
      }
    }}}
  } */
  try {
    const { studentId, tigId } = req.params;
    const { hoursRequired, tigType, deadline, notes, status } = req.body;

    const record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      return res.status(404).json({ error: 'Carnet pédagogique non trouvé' });
    }

    const tig = record.tig.id(tigId);
    if (!tig) {
      return res.status(404).json({ error: 'TIG non trouvé' });
    }

    if (hoursRequired !== undefined) tig.hoursRequired = hoursRequired;
    if (tigType !== undefined) tig.tigType = tigType;
    if (deadline !== undefined) tig.deadline = deadline;
    if (notes !== undefined) tig.notes = notes;
    if (status !== undefined) {
      tig.status = status;
      if (status === 'completed') {
        tig.completedAt = new Date();
      }
    }

    await record.save();

    res.json({
      success: true,
      message: 'TIG mis à jour',
      tig,
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Update TIG error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour du TIG' });
  }
});

/**
 * Ajouter une activité TIG (heures effectuées)
 * POST /api/pedagogical-records/:studentId/tig/:tigId/activity
 */
router.post('/:studentId/tig/:tigId/activity', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        date: { type: "string", format: "date" },
        hoursWorked: { type: "number" },
        description: { type: "string" },
        supervisor: { type: "string" },
        supervisorId: { type: "string" }
      },
      required: ["hoursWorked", "supervisor"]
    }}}
  } */
  try {
    const { studentId, tigId } = req.params;
    const { date, hoursWorked, description, supervisor, supervisorId } = req.body;

    if (!hoursWorked || !supervisor) {
      return res.status(400).json({ error: 'Heures travaillées et superviseur requis' });
    }

    const record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      return res.status(404).json({ error: 'Carnet pédagogique non trouvé' });
    }

    const tig = record.tig.id(tigId);
    if (!tig) {
      return res.status(404).json({ error: 'TIG non trouvé' });
    }

    tig.activities.push({
      date: date || new Date(),
      hoursWorked,
      description,
      supervisor,
      supervisorId,
      validated: false,
    });

    // Mettre à jour les heures complétées
    tig.hoursCompleted = tig.activities.reduce((sum, a) => sum + (a.hoursWorked || 0), 0);

    // Mettre à jour le statut si nécessaire
    if (tig.status === 'assigned') {
      tig.status = 'in_progress';
    }

    // Vérifier si le TIG est complet
    if (tig.hoursCompleted >= tig.hoursRequired) {
      tig.status = 'completed';
      tig.completedAt = new Date();
    }

    await record.save();

    console.log(`[PedagogicalRecords] TIG activity added for student ${studentId}: ${hoursWorked}h`);

    res.json({
      success: true,
      message: 'Activité ajoutée',
      activity: tig.activities[tig.activities.length - 1],
      tig,
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Add TIG activity error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout de l\'activité' });
  }
});

/**
 * Valider une activité TIG
 * PUT /api/pedagogical-records/:studentId/tig/:tigId/activity/:activityId/validate
 */
router.put('/:studentId/tig/:tigId/activity/:activityId/validate', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        validated: { type: "boolean" }
      }
    }}}
  } */
  try {
    const { studentId, tigId, activityId } = req.params;
    const { validated } = req.body;

    const record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      return res.status(404).json({ error: 'Carnet pédagogique non trouvé' });
    }

    const tig = record.tig.id(tigId);
    if (!tig) {
      return res.status(404).json({ error: 'TIG non trouvé' });
    }

    const activity = tig.activities.id(activityId);
    if (!activity) {
      return res.status(404).json({ error: 'Activité non trouvée' });
    }

    activity.validated = validated !== undefined ? validated : true;
    await record.save();

    res.json({
      success: true,
      message: 'Activité validée',
      activity,
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Validate TIG activity error:', error);
    res.status(500).json({ error: 'Erreur lors de la validation de l\'activité' });
  }
});

/**
 * Marquer un TIG comme complet
 * PUT /api/pedagogical-records/:studentId/tig/:tigId/complete
 */
router.put('/:studentId/tig/:tigId/complete', async (req, res) => {
  try {
    const { studentId, tigId } = req.params;

    const record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      return res.status(404).json({ error: 'Carnet pédagogique non trouvé' });
    }

    const tig = record.tig.id(tigId);
    if (!tig) {
      return res.status(404).json({ error: 'TIG non trouvé' });
    }

    tig.status = 'completed';
    tig.completedAt = new Date();

    await record.save();

    console.log(`[PedagogicalRecords] TIG completed for student ${studentId}`);

    res.json({
      success: true,
      message: 'TIG marqué comme complet',
      tig,
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Complete TIG error:', error);
    res.status(500).json({ error: 'Erreur lors de la complétion du TIG' });
  }
});

// ============================================
// Council Decisions Routes
// ============================================

/**
 * Ajouter une décision de conseil pour un étudiant
 * POST /api/pedagogical-records/:studentId/council-decisions
 */
router.post('/:studentId/council-decisions', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        councilType: { type: "string" },
        sessionId: { type: "string" },
        sessionCode: { type: "string" },
        sessionDate: { type: "string", format: "date-time" },
        decision: { type: "string" },
        details: { type: "string" },
        conditions: { type: "array", items: { type: "string" } },
        duration: { type: "string" },
        comments: { type: "string" },
        decidedBy: { type: "array", items: { type: "string" } },
        votingResult: { type: "object" }
      },
      required: ["councilType", "decision"]
    }}}
  } */
  try {
    const { studentId } = req.params;
    const {
      councilType, sessionId, sessionCode, sessionDate, decision,
      details, conditions, duration, comments, decidedBy, votingResult
    } = req.body;

    if (!councilType || !decision) {
      return res.status(400).json({ error: 'Type de conseil et décision requis' });
    }

    let record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      record = new PedagogicalRecord({ studentId });
    }

    record.councilDecisions.push({
      councilType,
      sessionId,
      sessionCode,
      sessionDate: sessionDate || new Date(),
      decision,
      details,
      conditions: conditions || [],
      duration,
      comments,
      decidedBy: decidedBy || [],
      votingResult,
      notifiedStudent: false,
      notifiedParents: false,
    });

    await record.save();

    console.log(`[PedagogicalRecords] Council decision added for student ${studentId}: ${decision}`);

    res.json({
      success: true,
      message: 'Décision de conseil enregistrée',
      councilDecision: record.councilDecisions[record.councilDecisions.length - 1],
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Add council decision error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'ajout de la décision' });
  }
});

/**
 * Mettre à jour le statut de notification d'une décision
 * PUT /api/pedagogical-records/:studentId/council-decisions/:decisionId/notify
 */
router.put('/:studentId/council-decisions/:decisionId/notify', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        notifiedStudent: { type: "boolean" },
        notifiedParents: { type: "boolean" }
      }
    }}}
  } */
  try {
    const { studentId, decisionId } = req.params;
    const { notifiedStudent, notifiedParents } = req.body;

    const record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      return res.status(404).json({ error: 'Carnet pédagogique non trouvé' });
    }

    const decision = record.councilDecisions.id(decisionId);
    if (!decision) {
      return res.status(404).json({ error: 'Décision non trouvée' });
    }

    if (notifiedStudent !== undefined) decision.notifiedStudent = notifiedStudent;
    if (notifiedParents !== undefined) decision.notifiedParents = notifiedParents;

    await record.save();

    res.json({
      success: true,
      message: 'Statut de notification mis à jour',
      councilDecision: decision,
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Update notification status error:', error);
    res.status(500).json({ error: 'Erreur lors de la mise à jour' });
  }
});

/**
 * Enregistrer un appel contre une décision
 * POST /api/pedagogical-records/:studentId/council-decisions/:decisionId/appeal
 */
router.post('/:studentId/council-decisions/:decisionId/appeal', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        reason: { type: "string" }
      },
      required: ["reason"]
    }}}
  } */
  try {
    const { studentId, decisionId } = req.params;
    const { reason } = req.body;

    if (!reason) {
      return res.status(400).json({ error: 'Motif de l\'appel requis' });
    }

    const record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      return res.status(404).json({ error: 'Carnet pédagogique non trouvé' });
    }

    const decision = record.councilDecisions.id(decisionId);
    if (!decision) {
      return res.status(404).json({ error: 'Décision non trouvée' });
    }

    decision.appeal = {
      requested: true,
      date: new Date(),
      reason,
      status: 'pending',
    };

    await record.save();

    console.log(`[PedagogicalRecords] Appeal registered for student ${studentId}`);

    res.json({
      success: true,
      message: 'Appel enregistré',
      councilDecision: decision,
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Register appeal error:', error);
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement de l\'appel' });
  }
});

/**
 * Traiter un appel
 * PUT /api/pedagogical-records/:studentId/council-decisions/:decisionId/appeal
 */
router.put('/:studentId/council-decisions/:decisionId/appeal', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        status: { type: "string" },
        outcome: { type: "string" }
      },
      required: ["status"]
    }}}
  } */
  try {
    const { studentId, decisionId } = req.params;
    const { status, outcome } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Statut de l\'appel requis' });
    }

    const record = await PedagogicalRecord.findOne({ studentId });
    if (!record) {
      return res.status(404).json({ error: 'Carnet pédagogique non trouvé' });
    }

    const decision = record.councilDecisions.id(decisionId);
    if (!decision || !decision.appeal) {
      return res.status(404).json({ error: 'Appel non trouvé' });
    }

    decision.appeal.status = status;
    if (outcome) decision.appeal.outcome = outcome;

    await record.save();

    res.json({
      success: true,
      message: 'Appel traité',
      councilDecision: decision,
    });

  } catch (error) {
    console.error('[PedagogicalRecords] Process appeal error:', error);
    res.status(500).json({ error: 'Erreur lors du traitement de l\'appel' });
  }
});

export default router;
