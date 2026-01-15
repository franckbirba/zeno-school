import express from 'express';
import PedagogicalRecord from '../models/PedagogicalRecord.js';
import Student from '../models/Student.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All pedagogical record routes require authentication and staff roles
router.use(authenticateToken);
router.use(requireRole('admin', 'director', 'pedagogy', 'staff'));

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

export default router;
