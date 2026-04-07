import express from 'express';
import InterviewSlot from '../models/InterviewSlot.js';
import InterviewSession from '../models/InterviewSession.js';
import Candidate from '../models/Candidate.js';
import { authenticateToken, requireRole, optionalAuth, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccess('interview-slots'));

/**
 * GET /api/interview-slots
 * Récupérer les créneaux disponibles (public pour les candidats)
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const { type, status, date, candidateId } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (candidateId) filter.candidateId = candidateId;
    if (date) {
      // Filtrer par date (jour entier)
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      filter.date = { $gte: startDate, $lte: endDate };
    }

    const slots = await InterviewSlot.find(filter)
      .sort({ date: 1, startTime: 1 })
      .populate('candidateId', 'firstName lastName email');

    res.json({ success: true, slots });
  } catch (error) {
    console.error('[InterviewSlots] Get error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/interview-slots/available
 * Récupérer uniquement les créneaux disponibles (pour les candidats)
 */
router.get('/available', async (req, res) => {
  try {
    const { type = 'motivation', program } = req.query;

    const filter = {
      status: 'available',
      type,
      date: { $gte: new Date() }, // Seulement les créneaux futurs
    };

    if (program) {
      filter.$or = [
        { program },
        { program: { $exists: false } }, // Créneaux sans programme spécifique
        { program: null },
      ];
    }

    const slots = await InterviewSlot.find(filter)
      .sort({ date: 1, startTime: 1 })
      .select('date startTime endTime interviewer location meetingLink type');

    // Grouper par date
    const slotsByDate = slots.reduce((acc, slot) => {
      const dateKey = slot.date.toISOString().split('T')[0];
      if (!acc[dateKey]) {
        acc[dateKey] = [];
      }
      acc[dateKey].push(slot);
      return acc;
    }, {});

    res.json({ success: true, slots, slotsByDate });
  } catch (error) {
    console.error('[InterviewSlots] Get available error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/interview-slots
 * Créer un créneau (staff uniquement)
 */
router.post('/', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        sessionId: { type: "string" },
        title: { type: "string" },
        date: { type: "string" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        location: { type: "string" },
        type: { type: "string" },
        status: { type: "string" },
        program: { type: "string" },
        meetingLink: { type: "string" },
        maxCapacity: { type: "number" },
        interviewers: { type: "array", items: { type: "object" } }
      }
    }}}
  } */
  try {
    const slot = new InterviewSlot(req.body);
    await slot.save();
    res.status(201).json({ success: true, slot });
  } catch (error) {
    console.error('[InterviewSlots] Create error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/interview-slots/bulk
 * Créer plusieurs créneaux en masse (staff uniquement)
 * Body: { title: 'Entretien SN5', dates: ['2025-01-20'], startTimes: ['09:00', '10:00'], duration: 30, location: 'Salle A', type: 'motivation' }
 */
router.post('/bulk', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        dates: { type: "array", items: { type: "string" } },
        startTimes: { type: "array", items: { type: "string" } },
        duration: { type: "number" },
        location: { type: "string" },
        type: { type: "string" },
        program: { type: "string" },
        sessionId: { type: "string" },
        startTime: { type: "string" },
        endTime: { type: "string" }
      }
    }}}
  } */
  try {
    const { title, dates, startTimes, duration = 30, location, type = 'motivation', program, sessionId, startTime: formStartTime, endTime: formEndTime } = req.body;

    if (!title || !dates || !Array.isArray(dates) || dates.length === 0 || !startTimes || !Array.isArray(startTimes) || startTimes.length === 0 || !location) {
      return res.status(400).json({ error: 'title, dates, startTimes et location sont requis' });
    }

    // Créer ou récupérer la session
    let session;
    if (sessionId) {
      // Récupérer session existante
      session = await InterviewSession.findById(sessionId);
    } else {
      // Créer ou trouver une session avec le même titre
      session = await InterviewSession.findOne({ title, type, isActive: true });

      if (!session) {
        // Créer nouvelle session
        session = new InterviewSession({
          title,
          type,
          defaultDuration: duration,
          defaultLocation: location,
          defaultTimeRange: formStartTime && formEndTime ? { startTime: formStartTime, endTime: formEndTime } : undefined,
          program,
          createdBy: req.user.email || req.user.username,
          year: new Date().getFullYear(),
        });
        await session.save();
      }
    }

    const slots = [];

    for (const dateStr of dates) {
      for (const startTime of startTimes) {
        // Calculer endTime
        const [hours, minutes] = startTime.split(':').map(Number);
        const endDate = new Date();
        endDate.setHours(hours, minutes + duration, 0, 0);
        const endTime = `${String(endDate.getHours()).padStart(2, '0')}:${String(endDate.getMinutes()).padStart(2, '0')}`;

        const slot = new InterviewSlot({
          sessionId: session._id,
          title,
          date: new Date(dateStr),
          startTime,
          endTime,
          location,
          type,
          program,
          status: 'available',
          interviewers: [], // Vide par défaut, les pédagos s'inscriront
        });

        slots.push(slot);
      }
    }

    const savedSlots = await InterviewSlot.insertMany(slots);

    // Mettre à jour les stats de la session
    session.totalSlotsCreated += savedSlots.length;
    await session.save();

    res.status(201).json({
      success: true,
      message: `${savedSlots.length} créneaux créés`,
      count: savedSlots.length,
      slots: savedSlots,
      session: {
        id: session._id,
        title: session.title,
        totalSlotsCreated: session.totalSlotsCreated,
      },
    });
  } catch (error) {
    console.error('[InterviewSlots] Bulk create error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/interview-slots/:id/book
 * Réserver un créneau (candidat)
 */
router.post('/:id/book', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        candidateEmail: { type: "string" }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    const { candidateEmail } = req.body;

    const slot = await InterviewSlot.findById(id);

    if (!slot) {
      return res.status(404).json({ error: 'Créneau non trouvé' });
    }

    if (slot.status !== 'available') {
      return res.status(400).json({ error: 'Ce créneau n\'est plus disponible' });
    }

    // Vérifier que le candidat existe
    const candidate = await Candidate.findOne({ email: candidateEmail });
    if (!candidate) {
      return res.status(404).json({ error: 'Candidat non trouvé' });
    }

    // Vérifier que le candidat n'a pas déjà un créneau pour ce type
    const existingSlot = await InterviewSlot.findOne({
      candidateEmail,
      type: slot.type,
      status: 'booked',
    });

    if (existingSlot) {
      return res.status(400).json({
        error: 'Vous avez déjà réservé un créneau pour ce type d\'entretien',
        existingSlot
      });
    }

    // Réserver le créneau
    slot.status = 'booked';
    slot.candidateId = candidate._id;
    slot.candidateEmail = candidateEmail;
    slot.candidateName = `${candidate.firstName} ${candidate.lastName}`;
    slot.bookedCount = 1;

    await slot.save();

    // Mettre à jour le candidat avec l'info de l'entretien
    const interviewerName = slot.interviewers && slot.interviewers.length > 0
      ? slot.interviewers[0].name
      : 'À définir';

    candidate.interviews.push({
      date: slot.date,
      interviewer: interviewerName,
      type: slot.type,
      status: 'scheduled',
    });

    // Mettre à jour le stage du candidat vers "interview" si ce n'est pas déjà fait
    if (candidate.stage === 'preregistered') {
      candidate.stage = 'interview';
    }

    await candidate.save();

    res.json({
      success: true,
      message: 'Créneau réservé avec succès',
      slot,
      candidate: {
        id: candidate._id,
        email: candidate.email,
      }
    });
  } catch (error) {
    console.error('[InterviewSlots] Book error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/interview-slots/:id/cancel
 * Annuler une réservation (candidat ou staff)
 */
router.post('/:id/cancel', authenticateToken, async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        candidateEmail: { type: "string" }
      }
    }}}
  } */
  try {
    const { id } = req.params;
    const { candidateEmail } = req.body;

    const slot = await InterviewSlot.findById(id);

    if (!slot) {
      return res.status(404).json({ error: 'Créneau non trouvé' });
    }

    if (slot.status !== 'booked') {
      return res.status(400).json({ error: 'Ce créneau n\'est pas réservé' });
    }

    // Vérifier que c'est bien le candidat qui a réservé (sauf si admin/staff)
    const userRole = req.user.role;
    if (!['admin', 'director', 'pedagogy', 'staff'].includes(userRole)) {
      if (slot.candidateEmail !== candidateEmail) {
        return res.status(403).json({ error: 'Vous ne pouvez annuler que vos propres réservations' });
      }
    }

    // Libérer le créneau
    const previousCandidateEmail = slot.candidateEmail;
    slot.status = 'available';
    slot.candidateId = null;
    slot.candidateEmail = null;
    slot.candidateName = null;
    slot.bookedCount = 0;

    await slot.save();

    // Mettre à jour le candidat
    if (previousCandidateEmail) {
      const candidate = await Candidate.findOne({ email: previousCandidateEmail });
      if (candidate) {
        candidate.interviews = candidate.interviews.filter(
          interview => !(interview.date.getTime() === slot.date.getTime() && interview.type === slot.type)
        );
        await candidate.save();
      }
    }

    res.json({
      success: true,
      message: 'Réservation annulée',
      slot
    });
  } catch (error) {
    console.error('[InterviewSlots] Cancel error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/interview-slots/:id
 * Modifier un créneau (staff uniquement)
 */
router.put('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        date: { type: "string" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        location: { type: "string" },
        type: { type: "string" },
        status: { type: "string" },
        program: { type: "string" },
        meetingLink: { type: "string" },
        notes: { type: "string" },
        interviewNotes: { type: "object" },
        interviewers: { type: "array", items: { type: "object" } },
        maxCapacity: { type: "number" }
      }
    }}}
  } */
  try {
    console.log('[InterviewSlots] PUT /:id - Updating slot:', req.params.id);
    console.log('[InterviewSlots] Data received:', JSON.stringify(req.body, null, 2));

    const slot = await InterviewSlot.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!slot) {
      return res.status(404).json({ error: 'Créneau non trouvé' });
    }

    // Si des notes d'entretien sont saisies, mettre à jour le stage du candidat
    if (req.body.interviewNotes && slot.candidateId) {
      const candidate = await Candidate.findById(slot.candidateId);
      console.log('[InterviewSlots] Candidate found:', candidate?.email, 'Current stage:', candidate?.stage);

      if (candidate) {
        // Mettre le candidat en stage "interview" s'il est encore en preregistered
        if (candidate.stage === 'preregistered' || candidate.stage === 'lead') {
          candidate.stage = 'interview';
          await candidate.save();
          console.log('[InterviewSlots] ✅ Candidat stage updated to "interview"');
        } else {
          console.log('[InterviewSlots] ⚠️ Candidat already in stage:', candidate.stage);
        }
      } else {
        console.log('[InterviewSlots] ❌ Candidate not found with ID:', slot.candidateId);
      }
    }

    console.log('[InterviewSlots] Slot updated successfully:', JSON.stringify(slot, null, 2));
    res.json({ success: true, slot });
  } catch (error) {
    console.error('[InterviewSlots] Update error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * DELETE /api/interview-slots/:id
 * Supprimer un créneau (staff uniquement)
 */
router.delete('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const slot = await InterviewSlot.findById(req.params.id);

    if (!slot) {
      return res.status(404).json({ error: 'Créneau non trouvé' });
    }

    if (slot.status === 'booked') {
      return res.status(400).json({ error: 'Impossible de supprimer un créneau réservé. Annulez la réservation d\'abord.' });
    }

    await slot.deleteOne();

    res.json({ success: true, message: 'Créneau supprimé' });
  } catch (error) {
    console.error('[InterviewSlots] Delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/interview-slots/my-bookings
 * Récupérer les créneaux réservés par le candidat connecté
 */
router.get('/my-bookings', authenticateToken, async (req, res) => {
  try {
    const candidateEmail = req.user.email;

    const slots = await InterviewSlot.find({
      candidateEmail,
      status: 'booked',
    }).sort({ date: 1, startTime: 1 });

    res.json({ success: true, slots });
  } catch (error) {
    console.error('[InterviewSlots] Get my bookings error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
