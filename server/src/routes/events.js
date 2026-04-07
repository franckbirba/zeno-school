import express from 'express';
import Event from '../models/Event.js';
import Room from '../models/Room.js';
import RoomBooking from '../models/RoomBooking.js';
import Contact from '../models/Contact.js';
import Student from '../models/Student.js';
import Candidate from '../models/Candidate.js';
import Promotion from '../models/Promotion.js';
import MessageTemplate from '../models/MessageTemplate.js';
import { authenticateToken, requireRole, optionalAuth, requirePageAccess, requirePageAccessOrSelf } from '../middleware/auth.js';
import { sendBatchEmailsWithTemplate, sendEmailWithTemplate, sendRawEmail } from '../utils/emailService.js';
import { replaceTemplateVariables, prepareEventTemplateData } from '../utils/templateUtils.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';

const router = express.Router();

// ── Public endpoints (no auth) — for external consumption (EDMS website, etc.) ──

// GET /api/events/public/upcoming — Published upcoming events (no auth required)
// Used by EDMS website to display events on the public site
router.get('/public/upcoming', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const campus = req.query.campus;
    const type = req.query.type;

    const filter = {
      status: { $in: ['published', 'ongoing'] },
      startDate: { $gte: new Date() },
    };
    if (campus) filter.location = { $regex: campus, $options: 'i' };
    if (type) filter.type = type;

    const events = await Event.find(filter)
      .select('name description type startDate endDate startTime endTime location venue capacity status registered stats.registeredCount stats.confirmedCount')
      .sort({ startDate: 1 })
      .limit(limit)
      .lean();

    // Add registration availability info
    const result = events.map(event => ({
      _id: event._id,
      title: event.name,
      description: event.description || '',
      type: event.type,
      date: event.startDate,
      endDate: event.endDate,
      startTime: event.startTime,
      endTime: event.endTime,
      location: event.location || event.venue || '',
      campus: event.location || '',
      capacity: event.capacity || null,
      registered: event.stats?.registeredCount || event.registered || 0,
      spotsLeft: event.capacity ? Math.max(0, event.capacity - (event.stats?.registeredCount || event.registered || 0)) : null,
      status: event.status,
    }));

    res.json({ data: result, total: result.length });
  } catch (error) {
    console.error('Error fetching public events:', error);
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// All other event routes require authentication
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('events'));

// GET all events (authenticated users can view)
router.get('/', async (req, res) => {
  try {
    const { status, type, upcoming } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (type) filter.type = type;
    if (upcoming === 'true') {
      filter.startDate = { $gte: new Date() };
    }

    // Portal users only see published/ongoing events (not drafts or internal)
    const PORTAL_ROLES = ['student', 'parent', 'candidate', 'partner'];
    if (PORTAL_ROLES.includes(req.user.role) || PORTAL_ROLES.includes(req.user.type)) {
      filter.status = filter.status || { $in: ['published', 'ongoing'] };
    }

    const pag = getPagination(req.query);

    const [events, total] = await Promise.all([
      Event.find(filter).sort({ startDate: 1 }).skip(pag.skip).limit(pag.limit).lean(),
      Event.countDocuments(filter),
    ]);
    res.json(paginatedResponse(events, total, pag));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET event by ID
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Portal users can only see published/ongoing events
    const PORTAL_ROLES = ['student', 'parent', 'candidate', 'partner'];
    if (PORTAL_ROLES.includes(req.user.role) || PORTAL_ROLES.includes(req.user.type)) {
      if (!['published', 'ongoing'].includes(event.status)) {
        return res.status(404).json({ error: 'Event not found' });
      }
    }

    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create event (staff only)
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        type: { type: "string" },
        status: { type: "string" },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        location: { type: "string" },
        roomId: { type: "string" },
        capacity: { type: "number" },
        audience: { type: "object" },
        registrationSettings: { type: "object" }
      }
    }}}
  } */
  try {
    const eventData = { ...req.body };

    // Si une salle est sélectionnée, créer une réservation
    if (eventData.roomId) {
      const room = await Room.findById(eventData.roomId);
      if (!room) {
        return res.status(404).json({ error: 'Salle non trouvée' });
      }

      // Vérifier la disponibilité de la salle
      const eventDate = new Date(eventData.startDate);
      const dateStr = eventDate.toISOString().split('T')[0];

      const conflicts = await RoomBooking.checkConflicts(
        eventData.roomId,
        dateStr,
        eventData.startTime,
        eventData.endTime
      );

      if (conflicts.length > 0) {
        return res.status(409).json({
          error: 'La salle n\'est pas disponible pour ce créneau',
          conflicts: conflicts.map(c => ({
            title: c.title,
            startTime: c.startTime,
            endTime: c.endTime,
          })),
        });
      }

      // Stocker les informations de la salle
      eventData.roomCode = room.code;
      eventData.roomName = room.name;
      eventData.roomBuilding = room.buildingName || room.building;
      eventData.roomFloor = room.floor;

      // Créer la réservation de salle
      const booking = new RoomBooking({
        roomId: room._id,
        roomCode: room.code,
        roomName: room.name,
        date: eventDate,
        startTime: eventData.startTime,
        endTime: eventData.endTime,
        title: eventData.name,
        description: eventData.description,
        source: {
          type: 'event',
          eventName: eventData.name,
        },
        createdBy: {
          userId: req.user._id,
          name: `${req.user.firstName} ${req.user.lastName}`,
        },
        approval: {
          required: room.restrictions?.requiresApproval || false,
          status: room.restrictions?.requiresApproval ? 'pending' : 'approved',
        },
      });

      await booking.save();
      eventData.roomBookingId = booking._id;
    }

    const event = new Event(eventData);
    await event.save();

    // Si une réservation a été créée, mettre à jour avec l'ID de l'événement
    if (eventData.roomBookingId) {
      await RoomBooking.findByIdAndUpdate(eventData.roomBookingId, {
        $set: { 'source.eventId': event._id },
      });
    }

    res.status(201).json(event);
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT update event (staff only)
router.put('/:id', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        type: { type: "string" },
        status: { type: "string" },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        location: { type: "string" },
        roomId: { type: "string" },
        capacity: { type: "number" },
        audience: { type: "object" },
        registrationSettings: { type: "object" }
      }
    }}}
  } */
  try {
    const existingEvent = await Event.findById(req.params.id);
    if (!existingEvent) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const eventData = { ...req.body };

    // Vérifier si la salle ou les horaires ont changé
    const roomChanged = eventData.roomId && eventData.roomId !== existingEvent.roomId?.toString();
    const dateChanged = eventData.startDate && new Date(eventData.startDate).toDateString() !== new Date(existingEvent.startDate).toDateString();
    const timeChanged = (eventData.startTime && eventData.startTime !== existingEvent.startTime) ||
                        (eventData.endTime && eventData.endTime !== existingEvent.endTime);

    // Si une salle est sélectionnée et qu'il y a un changement
    if (eventData.roomId && (roomChanged || dateChanged || timeChanged)) {
      const room = await Room.findById(eventData.roomId);
      if (!room) {
        return res.status(404).json({ error: 'Salle non trouvée' });
      }

      // Vérifier la disponibilité de la salle
      const eventDate = new Date(eventData.startDate || existingEvent.startDate);
      const dateStr = eventDate.toISOString().split('T')[0];
      const startTime = eventData.startTime || existingEvent.startTime;
      const endTime = eventData.endTime || existingEvent.endTime;

      // Exclure la réservation existante de la vérification (pour permettre la mise à jour)
      const conflicts = await RoomBooking.checkConflicts(
        eventData.roomId,
        dateStr,
        startTime,
        endTime,
        existingEvent.roomBookingId // Exclure la réservation actuelle
      );

      if (conflicts.length > 0) {
        return res.status(409).json({
          error: 'La salle n\'est pas disponible pour ce créneau',
          conflicts: conflicts.map(c => ({
            title: c.title,
            startTime: c.startTime,
            endTime: c.endTime,
          })),
        });
      }

      // Stocker les informations de la salle
      eventData.roomCode = room.code;
      eventData.roomName = room.name;
      eventData.roomBuilding = room.buildingName || room.building;
      eventData.roomFloor = room.floor;

      // Si la salle a changé, annuler l'ancienne réservation et en créer une nouvelle
      if (roomChanged && existingEvent.roomBookingId) {
        await RoomBooking.findByIdAndUpdate(existingEvent.roomBookingId, {
          $set: {
            status: 'cancelled',
            cancelledBy: {
              userId: req.user._id,
              name: `${req.user.firstName} ${req.user.lastName}`,
              reason: 'Salle modifiée',
              cancelledAt: new Date(),
            },
          },
        });
      }

      // Créer ou mettre à jour la réservation
      if (roomChanged || !existingEvent.roomBookingId) {
        // Créer une nouvelle réservation
        const booking = new RoomBooking({
          roomId: room._id,
          roomCode: room.code,
          roomName: room.name,
          date: eventDate,
          startTime,
          endTime,
          title: eventData.name || existingEvent.name,
          description: eventData.description || existingEvent.description,
          source: {
            type: 'event',
            eventId: existingEvent._id,
            eventName: eventData.name || existingEvent.name,
          },
          createdBy: {
            userId: req.user._id,
            name: `${req.user.firstName} ${req.user.lastName}`,
          },
          approval: {
            required: room.restrictions?.requiresApproval || false,
            status: room.restrictions?.requiresApproval ? 'pending' : 'approved',
          },
        });
        await booking.save();
        eventData.roomBookingId = booking._id;
      } else if (existingEvent.roomBookingId) {
        // Mettre à jour la réservation existante
        await RoomBooking.findByIdAndUpdate(existingEvent.roomBookingId, {
          $set: {
            date: eventDate,
            startTime,
            endTime,
            title: eventData.name || existingEvent.name,
          },
        });
      }
    }

    // Si la salle est retirée, annuler la réservation
    if (eventData.roomId === null && existingEvent.roomBookingId) {
      await RoomBooking.findByIdAndUpdate(existingEvent.roomBookingId, {
        $set: {
          status: 'cancelled',
          cancelledBy: {
            userId: req.user._id,
            name: `${req.user.firstName} ${req.user.lastName}`,
            reason: 'Salle retirée de l\'événement',
            cancelledAt: new Date(),
          },
        },
      });
      eventData.roomBookingId = null;
      eventData.roomCode = null;
      eventData.roomName = null;
      eventData.roomBuilding = null;
      eventData.roomFloor = null;
    }

    // Si l'événement est annulé, annuler aussi la réservation de salle
    if (eventData.status === 'cancelled' && existingEvent.status !== 'cancelled' && existingEvent.roomBookingId) {
      await RoomBooking.findByIdAndUpdate(existingEvent.roomBookingId, {
        $set: {
          status: 'cancelled',
          cancelledBy: {
            userId: req.user._id,
            name: `${req.user.firstName} ${req.user.lastName}`,
            reason: 'Événement annulé',
            cancelledAt: new Date(),
          },
        },
      });
    }

    // Si l'événement est réactivé (status passe de cancelled à autre chose), réactiver la réservation
    if (existingEvent.status === 'cancelled' && eventData.status && eventData.status !== 'cancelled' && existingEvent.roomBookingId) {
      await RoomBooking.findByIdAndUpdate(existingEvent.roomBookingId, {
        $set: {
          status: 'confirmed',
        },
        $unset: {
          cancelledBy: 1,
        },
      });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      eventData,
      { new: true, runValidators: true }
    );

    res.json(event);
  } catch (error) {
    console.error('Error updating event:', error);
    res.status(400).json({ error: error.message });
  }
});

// DELETE event (admin/director only)
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Annuler la réservation de salle si elle existe
    if (event.roomBookingId) {
      await RoomBooking.findByIdAndUpdate(event.roomBookingId, {
        $set: {
          status: 'cancelled',
          cancelledBy: {
            userId: req.user._id,
            name: `${req.user.firstName} ${req.user.lastName}`,
            reason: 'Événement supprimé',
            cancelledAt: new Date(),
          },
        },
      });
    }

    await Event.findByIdAndDelete(req.params.id);

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST register participant
router.post('/:id/register', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        studentId: { type: "string" }
      }
    }}}
  } */
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.participants.some(p => p.studentId === req.body.studentId)) {
      return res.status(400).json({ error: 'Already registered' });
    }

    event.participants.push({
      studentId: req.body.studentId,
      registeredAt: new Date(),
    });

    event.registered = event.participants.length;
    await event.save();

    res.json(event);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// POST mark attendance (staff only)
router.post('/:id/attend/:studentId', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const participant = event.participants.find(p => p.studentId === req.params.studentId);

    if (!participant) {
      return res.status(404).json({ error: 'Participant not found' });
    }

    participant.attended = true;
    event.attended = event.participants.filter(p => p.attended).length;

    await event.save();

    res.json(event);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ===== ENDPOINTS CRM INTEGRATION =====

// GET audience preview - Prévisualise les destinataires selon l'audience configurée
router.get('/:id/audience/preview', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const recipients = await getAudienceRecipients(event.audience);

    res.json({
      total: recipients.length,
      recipients: recipients.slice(0, 100), // Limite pour l'aperçu
      hasMore: recipients.length > 100,
    });
  } catch (error) {
    console.error('Error previewing audience:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST audience preview by criteria - Prévisualise les destinataires selon des critères (sans sauvegarder)
router.post('/audience/preview-by-criteria', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        audience: { type: "object" }
      }
    }}}
  } */
  try {
    const { audience } = req.body;

    if (!audience) {
      return res.status(400).json({ error: 'Audience criteria required' });
    }

    const recipients = await getAudienceRecipients(audience);

    // Grouper par type pour les statistiques
    const byType = {};
    for (const r of recipients) {
      if (!byType[r.type]) {
        byType[r.type] = 0;
      }
      byType[r.type]++;
    }

    res.json({
      total: recipients.length,
      recipients, // Liste complète pour validation
      byType,
    });
  } catch (error) {
    console.error('Error previewing audience by criteria:', error);
    res.status(500).json({ error: error.message });
  }
});

// PUT update audience with validated contacts - Met à jour l'audience avec la liste validée
router.put('/:id/audience', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        audience: { type: "object" }
      }
    }}}
  } */
  try {
    const { audience } = req.body;

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Mettre à jour l'audience avec les contacts validés
    event.audience = {
      ...event.audience,
      ...audience,
    };

    await event.save();

    res.json({
      success: true,
      audience: event.audience,
      selectedCount: event.audience.selectedContacts?.length || 0,
    });
  } catch (error) {
    console.error('Error updating audience:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET distinct candidate programs - Liste des programmes candidats disponibles
router.get('/candidates/programs', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    // Récupérer les programmes distincts des candidats actifs
    const activeStages = ['lead', 'new', 'form-completed', 'preregistered', 'tests_sent', 'tests_passed', 'interview', 'admitted'];
    const programs = await Candidate.distinct('program', {
      stage: { $in: activeStages },
      program: { $exists: true, $ne: null, $ne: '' },
    });

    // Trier et formater
    const formattedPrograms = programs
      .filter(p => p)
      .sort()
      .map(p => ({
        id: p,
        label: p.charAt(0).toUpperCase() + p.slice(1).replace(/-/g, ' '),
      }));

    res.json({ programs: formattedPrograms });
  } catch (error) {
    console.error('Error fetching candidate programs:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET search contacts - Recherche de contacts pour ajout manuel
router.get('/contacts/search', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { q, type, limit = 20 } = req.query;

    if (!q || q.length < 2) {
      return res.status(400).json({ error: 'Query must be at least 2 characters' });
    }

    const searchRegex = new RegExp(q, 'i');
    const results = [];

    // Rechercher dans les contacts
    const contactFilter = {
      status: 'active',
      $or: [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { email: searchRegex },
      ],
    };
    if (type && type !== 'all') {
      contactFilter.type = type;
    }

    const contacts = await Contact.find(contactFilter).limit(parseInt(limit));
    results.push(...contacts.map(c => ({
      _id: c._id,
      type: c.type,
      email: c.email,
      firstName: c.firstName,
      lastName: c.lastName,
      phone: c.phone,
      source: 'contact',
    })));

    // Rechercher dans les étudiants si type inclut student ou all
    if (!type || type === 'all' || type === 'student') {
      const students = await Student.find({
        status: { $in: ['active', 'enrolled'] },
        $or: [
          { firstName: searchRegex },
          { lastName: searchRegex },
          { email: searchRegex },
          { matricule: searchRegex },
        ],
      }).limit(parseInt(limit));

      results.push(...students.map(s => ({
        _id: s._id,
        type: 'student',
        email: s.email,
        firstName: s.firstName,
        lastName: s.lastName,
        phone: s.phone,
        matricule: s.matricule,
        promotionId: s.promotionId,
        source: 'student',
      })));
    }

    // Rechercher dans les candidats (modèle Candidate) si type inclut candidate ou all
    if (!type || type === 'all' || type === 'candidate') {
      const candidates = await Candidate.find({
        $or: [
          { firstName: searchRegex },
          { lastName: searchRegex },
          { email: searchRegex },
        ],
      }).limit(parseInt(limit));

      results.push(...candidates.map(c => ({
        _id: c._id,
        type: 'candidate',
        email: c.email,
        firstName: c.firstName,
        lastName: c.lastName,
        phone: c.phone,
        stage: c.stage,
        intake: c.intake,
        source: 'candidate',
      })));
    }

    // Dédupliquer par email
    const uniqueResults = [];
    const seenEmails = new Set();
    for (const r of results) {
      if (r.email && !seenEmails.has(r.email.toLowerCase())) {
        seenEmails.add(r.email.toLowerCase());
        uniqueResults.push(r);
      }
    }

    res.json({
      results: uniqueResults.slice(0, parseInt(limit)),
      total: uniqueResults.length,
    });
  } catch (error) {
    console.error('Error searching contacts:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST send invitations - Envoie les invitations par email
router.post('/:id/invitations/send', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        templateId: { type: "string" },
        fromEmail: { type: "string" },
        fromName: { type: "string" },
        replyTo: { type: "string" },
        resendDomainId: { type: "string" }
      }
    }}}
  } */
  try {
    const { templateId, fromEmail, fromName, replyTo, resendDomainId } = req.body;

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Chercher le template par id ou _id
    let template = await MessageTemplate.findOne({ id: templateId });
    if (!template) {
      template = await MessageTemplate.findById(templateId);
    }
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Vérifier que le template a un sujet (requis pour email)
    if (!template.subject) {
      return res.status(400).json({ error: 'Le template sélectionné n\'a pas de sujet. Veuillez utiliser un template email.' });
    }

    // Récupérer les destinataires selon l'audience
    const recipients = await getAudienceRecipients(event.audience);
    if (recipients.length === 0) {
      return res.status(400).json({ error: 'No recipients found for this audience' });
    }

    let successCount = 0;
    let failedCount = 0;
    const errors = [];

    // Envoyer les emails
    for (const recipient of recipients) {
      try {
        const eventTemplateData = prepareEventTemplateData(event, null, process.env.FRONTEND_URL);
        // Passer toutes les données du recipient pour le remplacement des variables
        const contactData = { ...recipient };

        const subject = replaceTemplateVariables(template.subject, contactData, eventTemplateData);
        const body = replaceTemplateVariables(template.body, contactData, eventTemplateData);

        const result = await sendRawEmail({
          to: recipient.email,
          subject,
          html: body,
          from: fromEmail || process.env.RESEND_FROM_EMAIL,
          fromName: fromName || 'Epitech Africa',
          replyTo: replyTo || fromEmail,
        });

        if (!result.success) {
          throw new Error(result.error || 'Failed to send email');
        }

        // Ajouter ou mettre à jour l'inscription
        const existingReg = event.registrations.find(r => r.email === recipient.email);
        if (!existingReg) {
          event.registrations.push({
            contactId: recipient._id,
            contactType: recipient.type,
            email: recipient.email,
            firstName: recipient.firstName,
            lastName: recipient.lastName,
            phone: recipient.phone,
            rsvpStatus: 'invited',
            source: 'invitation',
            invitedAt: new Date(),
          });
        } else {
          existingReg.invitedAt = new Date();
          if (existingReg.rsvpStatus === 'registered') {
            existingReg.rsvpStatus = 'invited';
          }
        }

        successCount++;
      } catch (err) {
        failedCount++;
        errors.push({ email: recipient.email, error: err.message });
      }
    }

    // Ajouter à l'historique avec détails enrichis
    event.actionHistory.push({
      action: 'invitation_batch_sent',
      performedBy: {
        userId: req.user._id,
        name: `${req.user.firstName} ${req.user.lastName}`,
      },
      performedAt: new Date(),
      details: {
        templateId,
        templateName: template.name,
        subject: template.subject,
        fromEmail,
        fromName,
        recipientEmails: recipients.slice(0, 50).map(r => r.email), // Limiter pour ne pas surcharger
      },
      recipientCount: recipients.length,
      successCount,
      failedCount,
    });

    // Mettre à jour les stats
    event.stats.invitedCount = event.registrations.filter(r => r.rsvpStatus === 'invited').length;

    await event.save();

    res.json({
      success: true,
      totalSent: successCount,
      totalFailed: failedCount,
      errors: errors.length > 0 ? errors.slice(0, 10) : undefined,
    });
  } catch (error) {
    console.error('Error sending invitations:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST send test invitations - Envoie des invitations test à des emails spécifiques
router.post('/:id/invitations/send-test', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        templateId: { type: "string" },
        fromEmail: { type: "string" },
        fromName: { type: "string" },
        replyTo: { type: "string" },
        testEmails: { type: "array", items: { type: "string" } }
      }
    }}}
  } */
  try {
    const { templateId, fromEmail, fromName, replyTo, testEmails } = req.body;

    if (!testEmails || testEmails.length === 0) {
      return res.status(400).json({ error: 'No test emails provided' });
    }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Chercher le template par id ou _id
    let template = await MessageTemplate.findOne({ id: templateId });
    if (!template) {
      template = await MessageTemplate.findById(templateId);
    }
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Vérifier que le template a un sujet (requis pour email)
    if (!template.subject) {
      return res.status(400).json({ error: 'Le template sélectionné n\'a pas de sujet. Veuillez utiliser un template email.' });
    }

    // Récupérer les destinataires pour avoir les données de contact
    const recipients = await getAudienceRecipients(event.audience);

    let successCount = 0;
    let failedCount = 0;
    const errors = [];

    // Envoyer uniquement aux emails de test
    for (const testEmail of testEmails) {
      try {
        // Trouver le contact correspondant ou utiliser un placeholder
        const recipient = recipients.find(r => r.email === testEmail) || {
          email: testEmail,
          firstName: 'Test',
          lastName: 'User',
        };

        const eventTemplateData = prepareEventTemplateData(event, null, process.env.FRONTEND_URL);
        // Passer toutes les données du recipient pour le remplacement des variables
        const contactData = { ...recipient };

        const subject = `[TEST] ${replaceTemplateVariables(template.subject, contactData, eventTemplateData)}`;
        const body = replaceTemplateVariables(template.body, contactData, eventTemplateData);

        const result = await sendRawEmail({
          to: testEmail,
          subject,
          html: body,
          from: fromEmail || process.env.RESEND_FROM_EMAIL,
          fromName: fromName || 'Epitech Africa',
          replyTo: replyTo || fromEmail,
        });

        if (result.success) {
          successCount++;
        } else {
          throw new Error(result.error || 'Failed to send email');
        }
      } catch (err) {
        failedCount++;
        errors.push({ email: testEmail, error: err.message });
      }
    }

    res.json({
      success: true,
      totalSent: successCount,
      totalFailed: failedCount,
      errors: errors.length > 0 ? errors : undefined,
    });
  } catch (error) {
    console.error('Error sending test invitations:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST send reminders - Envoie des rappels
router.post('/:id/reminders/send', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        templateId: { type: "string" },
        fromEmail: { type: "string" },
        fromName: { type: "string" },
        replyTo: { type: "string" },
        targetGroup: { type: "string" }
      }
    }}}
  } */
  try {
    const { templateId, fromEmail, fromName, replyTo, targetGroup } = req.body;
    // targetGroup: 'all', 'registered', 'invited_not_registered'

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Chercher le template par id ou _id
    let template = await MessageTemplate.findOne({ id: templateId });
    if (!template) {
      template = await MessageTemplate.findById(templateId);
    }
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Vérifier que le template a un sujet (requis pour email)
    if (!template.subject) {
      return res.status(400).json({ error: 'Le template sélectionné n\'a pas de sujet. Veuillez utiliser un template email.' });
    }

    // Filtrer les destinataires selon le groupe cible
    let recipients = event.registrations;
    if (targetGroup === 'registered') {
      recipients = recipients.filter(r => ['registered', 'confirmed'].includes(r.rsvpStatus));
    } else if (targetGroup === 'invited_not_registered') {
      recipients = recipients.filter(r => r.rsvpStatus === 'invited');
    }

    if (recipients.length === 0) {
      return res.status(400).json({ error: 'No recipients found for this target group' });
    }

    let successCount = 0;
    let failedCount = 0;

    for (const reg of recipients) {
      try {
        const eventTemplateData = prepareEventTemplateData(event, reg, process.env.FRONTEND_URL);
        // Passer toutes les données du recipient pour le remplacement des variables
        const contactData = { ...reg };

        const subject = replaceTemplateVariables(template.subject, contactData, eventTemplateData);
        const body = replaceTemplateVariables(template.body, contactData, eventTemplateData);

        const result = await sendRawEmail({
          to: reg.email,
          subject,
          html: body,
          from: fromEmail || process.env.RESEND_FROM_EMAIL,
          fromName: fromName || 'Epitech Africa',
          replyTo: replyTo || fromEmail,
        });

        if (result.success) {
          successCount++;
        } else {
          failedCount++;
        }
      } catch (err) {
        failedCount++;
      }
    }

    // Ajouter à l'historique avec détails enrichis
    event.actionHistory.push({
      action: 'reminder_sent',
      performedBy: {
        userId: req.user._id,
        name: `${req.user.firstName} ${req.user.lastName}`,
      },
      performedAt: new Date(),
      details: {
        templateId,
        templateName: template.name,
        subject: template.subject,
        targetGroup,
        fromEmail,
        fromName,
      },
      recipientCount: recipients.length,
      successCount,
      failedCount,
    });

    await event.save();

    res.json({
      success: true,
      totalSent: successCount,
      totalFailed: failedCount,
    });
  } catch (error) {
    console.error('Error sending reminders:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST send communication - Envoie une communication libre (info, report, annulation, etc.)
router.post('/:id/communications/send', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        templateId: { type: "string" },
        fromEmail: { type: "string" },
        fromName: { type: "string" },
        replyTo: { type: "string" },
        communicationType: { type: "string" },
        targetGroup: { type: "string" }
      }
    }}}
  } */
  try {
    const { templateId, fromEmail, fromName, replyTo, communicationType, targetGroup } = req.body;
    // communicationType: 'info', 'update', 'postpone', 'cancel', 'custom'
    // targetGroup: 'audience', 'all', 'registered', 'confirmed', 'invited'

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Chercher le template
    let template = await MessageTemplate.findOne({ id: templateId });
    if (!template) {
      template = await MessageTemplate.findById(templateId);
    }
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    // Vérifier que le template a un sujet (requis pour email)
    if (!template.subject) {
      return res.status(400).json({ error: 'Le template sélectionné n\'a pas de sujet. Veuillez utiliser un template email.' });
    }

    // Récupérer les destinataires selon le groupe cible
    let recipients = [];

    if (targetGroup === 'audience') {
      // Utiliser l'audience complète de l'événement (comme pour les invitations)
      recipients = await getAudienceRecipients(event.audience);
    } else {
      // Utiliser les inscriptions existantes
      recipients = event.registrations || [];
      if (targetGroup === 'registered') {
        recipients = recipients.filter(r => ['registered', 'confirmed'].includes(r.rsvpStatus));
      } else if (targetGroup === 'confirmed') {
        recipients = recipients.filter(r => r.rsvpStatus === 'confirmed');
      } else if (targetGroup === 'invited') {
        recipients = recipients.filter(r => r.rsvpStatus === 'invited');
      }
      // 'all' = tous les inscrits/invités
    }

    if (recipients.length === 0) {
      return res.status(400).json({ error: 'No recipients found for this target group' });
    }

    let successCount = 0;
    let failedCount = 0;
    const errors = [];

    for (const reg of recipients) {
      try {
        const eventTemplateData = prepareEventTemplateData(event, reg, process.env.FRONTEND_URL);
        // Passer toutes les données du recipient pour le remplacement des variables
        const contactData = { ...reg };

        const subject = replaceTemplateVariables(template.subject, contactData, eventTemplateData);
        const body = replaceTemplateVariables(template.body, contactData, eventTemplateData);

        const result = await sendRawEmail({
          to: reg.email,
          subject,
          html: body,
          from: fromEmail || process.env.RESEND_FROM_EMAIL,
          fromName: fromName || 'Epitech Africa',
          replyTo: replyTo || fromEmail,
        });

        if (result.success) {
          successCount++;
        } else {
          failedCount++;
          errors.push({ email: reg.email, error: result.error });
        }
      } catch (err) {
        failedCount++;
        errors.push({ email: reg.email, error: err.message });
      }
    }

    // Ajouter à l'historique
    event.actionHistory.push({
      action: 'communication_sent',
      performedBy: {
        userId: req.user._id,
        name: `${req.user.firstName} ${req.user.lastName}`,
      },
      performedAt: new Date(),
      details: {
        communicationType: communicationType || 'custom',
        templateId,
        templateName: template.name,
        subject: template.subject,
        targetGroup: targetGroup || 'all',
        fromEmail,
        fromName,
        recipientEmails: recipients.slice(0, 50).map(r => r.email), // Limiter pour ne pas surcharger
      },
      recipientCount: recipients.length,
      successCount,
      failedCount,
    });

    await event.save();

    res.json({
      success: true,
      totalSent: successCount,
      totalFailed: failedCount,
      errors: errors.length > 0 ? errors.slice(0, 10) : undefined,
    });
  } catch (error) {
    console.error('Error sending communication:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST register (via portal) - Inscription via portail
router.post('/:id/portal-register', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        email: { type: "string" },
        firstName: { type: "string" },
        lastName: { type: "string" },
        phone: { type: "string" },
        contactType: { type: "string" }
      }
    }}}
  } */
  try {
    const { email, firstName, lastName, phone, contactType } = req.body;

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Vérifier si l'événement accepte les inscriptions
    if (event.registrationSettings?.registrationDeadline &&
        new Date() > new Date(event.registrationSettings.registrationDeadline)) {
      return res.status(400).json({ error: 'Registration deadline has passed' });
    }

    // Vérifier la capacité
    const registeredCount = event.registrations.filter(r =>
      ['registered', 'confirmed'].includes(r.rsvpStatus)
    ).length;

    if (event.registrationSettings?.maxRegistrations &&
        registeredCount >= event.registrationSettings.maxRegistrations) {
      if (event.registrationSettings.allowWaitlist) {
        // Ajouter en liste d'attente
        const existingReg = event.registrations.find(r => r.email === email);
        if (existingReg) {
          return res.status(400).json({ error: 'Already registered or on waitlist' });
        }

        event.registrations.push({
          email,
          firstName,
          lastName,
          phone,
          contactType: contactType || 'student',
          rsvpStatus: 'waitlist',
          source: 'portal_self',
          registeredAt: new Date(),
        });

        event.stats.waitlistCount++;
        await event.save();

        return res.json({ success: true, status: 'waitlist', message: 'Added to waitlist' });
      }
      return res.status(400).json({ error: 'Event is full' });
    }

    // Vérifier si déjà inscrit
    const existingReg = event.registrations.find(r => r.email === email);
    if (existingReg) {
      if (['registered', 'confirmed'].includes(existingReg.rsvpStatus)) {
        return res.status(400).json({ error: 'Already registered' });
      }
      // Mettre à jour le statut si c'était une invitation
      existingReg.rsvpStatus = 'registered';
      existingReg.registeredAt = new Date();
      existingReg.source = 'portal_self';
    } else {
      event.registrations.push({
        email,
        firstName,
        lastName,
        phone,
        contactType: contactType || 'student',
        rsvpStatus: event.registrationSettings?.requiresApproval ? 'registered' : 'confirmed',
        source: 'portal_self',
        registeredAt: new Date(),
        confirmedAt: event.registrationSettings?.requiresApproval ? undefined : new Date(),
      });
    }

    // Ajouter à l'historique
    event.actionHistory.push({
      action: 'registration_added',
      performedAt: new Date(),
      details: { email, firstName, lastName, source: 'portal_self' },
    });

    // Mettre à jour les stats
    event.stats.registeredCount = event.registrations.filter(r =>
      r.rsvpStatus === 'registered'
    ).length;
    event.stats.confirmedCount = event.registrations.filter(r =>
      r.rsvpStatus === 'confirmed'
    ).length;

    await event.save();

    res.json({ success: true, status: 'registered', message: 'Registration successful' });
  } catch (error) {
    console.error('Error registering for event:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST unregister - Désinscription
router.post('/:id/unregister', async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        email: { type: "string" }
      }
    }}}
  } */
  try {
    const { email } = req.body;

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const registration = event.registrations.find(r => r.email === email);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    registration.rsvpStatus = 'cancelled';
    registration.cancelledAt = new Date();

    // Ajouter à l'historique
    event.actionHistory.push({
      action: 'registration_cancelled',
      performedAt: new Date(),
      details: { email },
    });

    // Promouvoir quelqu'un de la liste d'attente si applicable
    const waitlistReg = event.registrations.find(r => r.rsvpStatus === 'waitlist');
    if (waitlistReg) {
      waitlistReg.rsvpStatus = 'registered';
      waitlistReg.registeredAt = new Date();
      event.actionHistory.push({
        action: 'registration_added',
        performedAt: new Date(),
        details: {
          email: waitlistReg.email,
          source: 'waitlist_promotion',
          promotedFrom: 'waitlist'
        },
      });
    }

    // Mettre à jour les stats
    event.stats.registeredCount = event.registrations.filter(r =>
      r.rsvpStatus === 'registered'
    ).length;
    event.stats.confirmedCount = event.registrations.filter(r =>
      r.rsvpStatus === 'confirmed'
    ).length;
    event.stats.waitlistCount = event.registrations.filter(r =>
      r.rsvpStatus === 'waitlist'
    ).length;

    await event.save();

    res.json({ success: true, message: 'Unregistered successfully' });
  } catch (error) {
    console.error('Error unregistering from event:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST confirm registration - Confirme une inscription
router.post('/:id/registrations/:regId/confirm', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const registration = event.registrations.id(req.params.regId);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    registration.rsvpStatus = 'confirmed';
    registration.confirmedAt = new Date();

    event.actionHistory.push({
      action: 'registration_confirmed',
      performedBy: {
        userId: req.user._id,
        name: `${req.user.firstName} ${req.user.lastName}`,
      },
      performedAt: new Date(),
      details: { email: registration.email },
    });

    event.stats.confirmedCount = event.registrations.filter(r =>
      r.rsvpStatus === 'confirmed'
    ).length;

    await event.save();

    res.json({ success: true, registration });
  } catch (error) {
    console.error('Error confirming registration:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET registrations - Liste des inscriptions avec filtres
router.get('/:id/registrations', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { status, search } = req.query;

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    let registrations = event.registrations;

    if (status) {
      registrations = registrations.filter(r => r.rsvpStatus === status);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      registrations = registrations.filter(r =>
        (r.firstName && r.firstName.toLowerCase().includes(searchLower)) ||
        (r.lastName && r.lastName.toLowerCase().includes(searchLower)) ||
        (r.email && r.email.toLowerCase().includes(searchLower))
      );
    }

    res.json({
      registrations,
      total: registrations.length,
      stats: event.stats,
    });
  } catch (error) {
    console.error('Error fetching registrations:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST bulk attendance - Marquer la présence en masse
router.post('/:id/attendance', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        attendees: { type: "array", items: { type: "object", properties: {
          email: { type: "string" },
          attended: { type: "boolean" }
        }}}
      }
    }}}
  } */
  try {
    const { attendees } = req.body; // Array of { email, attended: boolean }

    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    let updatedCount = 0;
    for (const att of attendees) {
      const reg = event.registrations.find(r => r.email === att.email);
      if (reg) {
        reg.attended = att.attended;
        if (att.attended) {
          reg.checkedInAt = new Date();
          reg.checkedInBy = `${req.user.firstName} ${req.user.lastName}`;
        }
        updatedCount++;
      }
    }

    event.actionHistory.push({
      action: 'attendance_marked',
      performedBy: {
        userId: req.user._id,
        name: `${req.user.firstName} ${req.user.lastName}`,
      },
      performedAt: new Date(),
      details: { count: updatedCount },
    });

    event.stats.attendedCount = event.registrations.filter(r => r.attended).length;

    await event.save();

    res.json({ success: true, updatedCount });
  } catch (error) {
    console.error('Error marking attendance:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET history - Historique des actions
router.get('/:id/history', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Trier par date décroissante
    const history = [...event.actionHistory].sort((a, b) =>
      new Date(b.performedAt) - new Date(a.performedAt)
    );

    res.json({ history });
  } catch (error) {
    console.error('Error fetching event history:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET available events for portal - Événements disponibles pour les portails
router.get('/portal/available', async (req, res) => {
  try {
    const { contactType, promotionId, contactId } = req.query;

    const now = new Date();
    const filter = {
      status: { $in: ['published', 'ongoing'] },
      startDate: { $gte: now },
    };

    const events = await Event.find(filter).sort({ startDate: 1 });

    // Filtrer selon l'audience de chaque événement
    // Un événement n'est visible sur les portails que si son audience a été explicitement configurée :
    // - 'everyone' nécessite audience.validated === true (sinon c'est juste le défaut non configuré)
    // - Les autres types (specific_types, specific_promotions, etc.) filtrent normalement
    const availableEvents = events.filter(event => {
      if (!event.audience || !event.audience.type) {
        return false;
      }

      if (event.audience.type === 'everyone') {
        return event.audience.validated === true;
      }

      if (event.audience.type === 'specific_types' && contactType) {
        return event.audience.contactTypes.includes(contactType);
      }

      if (event.audience.type === 'specific_promotions' && promotionId) {
        return event.audience.promotionIds.map(id => id.toString()).includes(promotionId);
      }

      if (event.audience.type === 'specific_contacts' && contactId) {
        return event.audience.contactIds.map(id => id.toString()).includes(contactId);
      }

      // Pour 'custom', on vérifie tous les critères
      if (event.audience.type === 'custom') {
        if (contactType && event.audience.contactTypes?.length > 0) {
          if (!event.audience.contactTypes.includes(contactType)) {
            return false;
          }
        }
        if (promotionId && event.audience.promotionIds?.length > 0) {
          if (!event.audience.promotionIds.map(id => id.toString()).includes(promotionId)) {
            return false;
          }
        }
        return true;
      }

      return false;
    });

    // Ajouter le statut d'inscription pour chaque événement
    const eventsWithRegistrationStatus = availableEvents.map(event => {
      const eventObj = event.toObject();
      const email = req.query.email;
      if (email) {
        const reg = event.registrations.find(r => r.email === email);
        eventObj.myRegistration = reg ? {
          status: reg.rsvpStatus,
          registeredAt: reg.registeredAt,
        } : null;
      }
      // Ne pas exposer toutes les inscriptions
      delete eventObj.registrations;
      delete eventObj.actionHistory;
      return eventObj;
    });

    res.json(eventsWithRegistrationStatus);
  } catch (error) {
    console.error('Error fetching available events:', error);
    res.status(500).json({ error: error.message });
  }
});

// ===== HELPER FUNCTIONS =====

/**
 * Récupère les destinataires selon l'audience avec logique croisée
 *
 * Logique croisée :
 * - Si promotions ET type 'parent' → parents des étudiants dans ces promotions
 * - Si promotions ET type 'student' → étudiants de ces promotions
 * - Si promotions ET autres types → contacts de ce type (pas de filtrage par promotion)
 * - Si selectedContacts existe → utiliser cette liste validée manuellement
 */
async function getAudienceRecipients(audience) {
  if (!audience) {
    return [];
  }

  // Si une liste validée existe, re-récupérer les données complètes depuis la base
  if (audience.selectedContacts?.length > 0) {
    const enrichedContacts = [];

    for (const contact of audience.selectedContacts) {
      if (!contact.email) continue;

      // Re-récupérer les données complètes selon le type/source
      let fullData = null;

      if (contact.source === 'candidate' || contact.type === 'candidate') {
        // Chercher dans la collection Candidate
        fullData = await Candidate.findById(contact._id);
        if (fullData) {
          enrichedContacts.push({
            _id: fullData._id,
            type: 'candidate',
            email: fullData.email,
            firstName: fullData.firstName,
            lastName: fullData.lastName,
            phone: fullData.phone,
            program: fullData.program,
            stage: fullData.stage,
            intake: fullData.intake,
            gender: fullData.gender,
            dateOfBirth: fullData.dateOfBirth,
            nationality: fullData.nationality,
            address: fullData.address,
            city: fullData.city,
            country: fullData.country,
            bac: fullData.bac,
            higherEducation: fullData.higherEducation,
            legalGuardian: fullData.legalGuardian,
            financialGuardian: fullData.financialGuardian,
            source: 'candidate',
          });
          continue;
        }
      }

      if (contact.source === 'student' || contact.type === 'student') {
        // Chercher dans la collection Student
        fullData = await Student.findById(contact._id);
        if (fullData) {
          enrichedContacts.push({
            _id: fullData._id,
            type: 'student',
            email: fullData.email,
            firstName: fullData.firstName,
            lastName: fullData.lastName,
            phone: fullData.phone,
            promotionId: fullData.promotionId,
            matricule: fullData.matricule,
            legalGuardian: fullData.legalGuardian,
            financialGuardian: fullData.financialGuardian,
            source: 'student',
          });
          continue;
        }
      }

      // Sinon chercher dans Contact
      if (contact._id) {
        fullData = await Contact.findById(contact._id);
        if (fullData) {
          enrichedContacts.push({
            _id: fullData._id,
            type: fullData.type,
            email: fullData.email,
            firstName: fullData.firstName,
            lastName: fullData.lastName,
            phone: fullData.phone,
            company: fullData.company,
            position: fullData.position,
            source: 'contact',
          });
          continue;
        }
      }

      // Fallback: utiliser les données stockées si rien trouvé
      enrichedContacts.push(contact);
    }

    return enrichedContacts;
  }

  const recipients = [];
  const hasPromotions = audience.promotionIds?.length > 0;
  const hasContactTypes = audience.contactTypes?.length > 0;

  // Si type = 'everyone', récupérer tous les contacts actifs
  if (audience.type === 'everyone') {
    const contacts = await Contact.find({ status: 'active' });
    recipients.push(...contacts.map(c => ({
      _id: c._id,
      type: c.type,
      email: c.email,
      firstName: c.firstName,
      lastName: c.lastName,
      phone: c.phone,
      source: 'contact',
    })));
    return recipients;
  }

  // Si type = 'specific_promotions', récupérer les étudiants de ces promotions
  if (audience.type === 'specific_promotions' && hasPromotions) {
    const students = await Student.find({
      promotionId: { $in: audience.promotionIds },
      status: { $in: ['active', 'enrolled'] },
    });
    recipients.push(...students.map(s => ({
      _id: s._id,
      type: 'student',
      email: s.email,
      firstName: s.firstName,
      lastName: s.lastName,
      phone: s.phone,
      promotionId: s.promotionId,
      source: 'student',
    })));
    return deduplicateByEmail(recipients);
  }

  // Si type = 'specific_types', récupérer les contacts de ces types
  if (audience.type === 'specific_types' && hasContactTypes) {
    const contacts = await Contact.find({
      type: { $in: audience.contactTypes },
      status: 'active',
    });
    recipients.push(...contacts.map(c => ({
      _id: c._id,
      type: c.type,
      email: c.email,
      firstName: c.firstName,
      lastName: c.lastName,
      phone: c.phone,
      source: 'contact',
    })));
    return deduplicateByEmail(recipients);
  }

  // Si type = 'specific_contacts', récupérer ces contacts spécifiques
  if (audience.type === 'specific_contacts' && audience.contactIds?.length > 0) {
    const contacts = await Contact.find({
      _id: { $in: audience.contactIds },
    });
    recipients.push(...contacts.map(c => ({
      _id: c._id,
      type: c.type,
      email: c.email,
      firstName: c.firstName,
      lastName: c.lastName,
      phone: c.phone,
      source: 'contact',
    })));
    return deduplicateByEmail(recipients);
  }

  // Si type = 'custom', appliquer la logique croisée
  if (audience.type === 'custom') {
    // Récupérer les étudiants des promotions sélectionnées
    let studentsInPromotions = [];
    if (hasPromotions) {
      studentsInPromotions = await Student.find({
        promotionId: { $in: audience.promotionIds },
        status: { $in: ['active', 'enrolled'] },
      });
    }

    // Traiter chaque type de contact avec logique croisée
    if (hasContactTypes) {
      for (const contactType of audience.contactTypes) {
        if (contactType === 'student') {
          // Étudiants : si promotions sélectionnées, filtrer par promotion
          if (hasPromotions) {
            recipients.push(...studentsInPromotions.map(s => ({
              _id: s._id,
              type: 'student',
              email: s.email,
              firstName: s.firstName,
              lastName: s.lastName,
              phone: s.phone,
              promotionId: s.promotionId,
              source: 'student',
            })));
          } else {
            // Pas de promotions = tous les étudiants actifs
            const allStudents = await Student.find({
              status: { $in: ['active', 'enrolled'] },
            });
            recipients.push(...allStudents.map(s => ({
              _id: s._id,
              type: 'student',
              email: s.email,
              firstName: s.firstName,
              lastName: s.lastName,
              phone: s.phone,
              promotionId: s.promotionId,
              source: 'student',
            })));
          }
        } else if (contactType === 'parent') {
          // Parents : si promotions sélectionnées, prendre les parents des étudiants de ces promotions
          if (hasPromotions) {
            // Extraire les parents des étudiants des promotions sélectionnées
            for (const student of studentsInPromotions) {
              // Représentant légal
              if (student.legalGuardian?.email) {
                recipients.push({
                  _id: null,
                  type: 'parent',
                  email: student.legalGuardian.email,
                  firstName: student.legalGuardian.firstName || student.legalGuardian.name?.split(' ')[0] || '',
                  lastName: student.legalGuardian.lastName || student.legalGuardian.name?.split(' ').slice(1).join(' ') || '',
                  phone: student.legalGuardian.phone,
                  studentId: student._id,
                  studentName: `${student.firstName} ${student.lastName}`,
                  relation: 'legal_guardian',
                  source: 'student_guardian',
                });
              }
              // Représentant financier (si différent du légal)
              if (student.financialGuardian?.email &&
                  student.financialGuardian.email !== student.legalGuardian?.email) {
                recipients.push({
                  _id: null,
                  type: 'parent',
                  email: student.financialGuardian.email,
                  firstName: student.financialGuardian.firstName || student.financialGuardian.name?.split(' ')[0] || '',
                  lastName: student.financialGuardian.lastName || student.financialGuardian.name?.split(' ').slice(1).join(' ') || '',
                  phone: student.financialGuardian.phone,
                  studentId: student._id,
                  studentName: `${student.firstName} ${student.lastName}`,
                  relation: 'financial_guardian',
                  source: 'student_guardian',
                });
              }
            }
          } else {
            // Pas de promotions = tous les contacts de type parent
            const parentContacts = await Contact.find({
              type: 'parent',
              status: 'active',
            });
            recipients.push(...parentContacts.map(c => ({
              _id: c._id,
              type: 'parent',
              email: c.email,
              firstName: c.firstName,
              lastName: c.lastName,
              phone: c.phone,
              source: 'contact',
            })));
          }
        } else if (contactType === 'candidate') {
          // Candidats : récupérer du modèle Candidate (pipeline admission)
          // Statuts actifs dans le pipeline
          const activeStages = ['lead', 'new', 'form-completed', 'preregistered', 'tests_sent', 'tests_passed', 'interview', 'admitted'];
          const candidateFilter = {
            stage: { $in: activeStages },
          };
          // Filtrer par programmes si spécifiés
          if (audience.candidatePrograms?.length > 0) {
            candidateFilter.program = { $in: audience.candidatePrograms };
          }
          const candidates = await Candidate.find(candidateFilter);
          recipients.push(...candidates.map(c => ({
            _id: c._id,
            type: 'candidate',
            email: c.email,
            firstName: c.firstName,
            lastName: c.lastName,
            phone: c.phone,
            program: c.program,
            stage: c.stage,
            intake: c.intake,
            // Inclure tous les champs utiles pour les templates
            gender: c.gender,
            dateOfBirth: c.dateOfBirth,
            nationality: c.nationality,
            address: c.address,
            city: c.city,
            country: c.country,
            bac: c.bac,
            higherEducation: c.higherEducation,
            legalGuardian: c.legalGuardian,
            financialGuardian: c.financialGuardian,
            source: 'candidate',
          })));

          // Aussi chercher dans Contact avec type candidate (anciens candidats ou importés)
          const candidateContacts = await Contact.find({
            type: 'candidate',
            status: 'active',
          });
          recipients.push(...candidateContacts.map(c => ({
            _id: c._id,
            type: 'candidate',
            email: c.email,
            firstName: c.firstName,
            lastName: c.lastName,
            phone: c.phone,
            source: 'contact',
          })));
        } else {
          // Autres types (partner, alumni, staff) : pas de filtrage par promotion
          const contacts = await Contact.find({
            type: contactType,
            status: 'active',
          });
          recipients.push(...contacts.map(c => ({
            _id: c._id,
            type: contactType,
            email: c.email,
            firstName: c.firstName,
            lastName: c.lastName,
            phone: c.phone,
            source: 'contact',
          })));
        }
      }
    } else if (hasPromotions) {
      // Pas de types de contacts mais des promotions = étudiants de ces promotions
      recipients.push(...studentsInPromotions.map(s => ({
        _id: s._id,
        type: 'student',
        email: s.email,
        firstName: s.firstName,
        lastName: s.lastName,
        phone: s.phone,
        promotionId: s.promotionId,
        source: 'student',
      })));
    }

    // Ajouter contacts spécifiques manuellement ajoutés
    if (audience.contactIds?.length > 0) {
      const specificContacts = await Contact.find({
        _id: { $in: audience.contactIds },
      });
      recipients.push(...specificContacts.map(c => ({
        _id: c._id,
        type: c.type,
        email: c.email,
        firstName: c.firstName,
        lastName: c.lastName,
        phone: c.phone,
        source: 'manual',
      })));
    }
  }

  return deduplicateByEmail(recipients);
}

// Fonction utilitaire pour dédupliquer par email
function deduplicateByEmail(recipients) {
  const uniqueRecipients = [];
  const seenEmails = new Set();
  for (const r of recipients) {
    if (r.email && !seenEmails.has(r.email.toLowerCase())) {
      seenEmails.add(r.email.toLowerCase());
      uniqueRecipients.push(r);
    }
  }
  return uniqueRecipients;
}

// ── Check-in (QR scan + manual) ──────────────────────────────────────────────

/**
 * @openapi
 * /api/events/{id}/checkin/status:
 *   get:
 *     summary: Get check-in status for all registrations
 *     tags: [Events]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Registrations with attendance status
 */
router.get('/:id/checkin/status', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .select('name type startDate endDate location registrations')
      .lean();
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const registrations = (event.registrations || [])
      .filter(r => ['registered', 'confirmed', 'invited'].includes(r.rsvpStatus))
      .map(r => ({
        _id: r._id,
        firstName: r.firstName,
        lastName: r.lastName,
        email: r.email,
        contactType: r.contactType,
        rsvpStatus: r.rsvpStatus,
        attended: r.attended,
        checkedInAt: r.checkedInAt,
        checkedInBy: r.checkedInBy,
        checkinMethod: r.checkinMethod,
        hasQrCode: Boolean(r.qrCode),
      }));

    const checkedIn = registrations.filter(r => r.attended).length;

    res.json({
      event: { _id: event._id, name: event.name, type: event.type, startDate: event.startDate, location: event.location },
      registrations,
      total: registrations.length,
      checkedIn,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/events/{id}/checkin/qr:
 *   post:
 *     summary: Check in a registrant via QR code scan
 *     tags: [Events]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [qrCode]
 *             properties:
 *               qrCode: { type: string }
 *     responses:
 *       200:
 *         description: Check-in result
 */
router.post('/:id/checkin/qr', async (req, res) => {
  try {
    const { qrCode } = req.body;
    if (!qrCode) return res.status(400).json({ error: 'QR code required' });

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    const reg = event.registrations.find(r => r.qrCode === qrCode);
    if (!reg) return res.status(404).json({ error: 'QR code invalide ou non reconnu' });

    if (reg.attended) {
      return res.json({
        success: true,
        alreadyCheckedIn: true,
        firstName: reg.firstName,
        lastName: reg.lastName,
        checkedInAt: reg.checkedInAt,
      });
    }

    reg.attended = true;
    reg.checkedInAt = new Date();
    reg.checkedInBy = req.user?.email || 'staff';
    reg.checkinMethod = 'qr_scan';

    await event.save();

    res.json({
      success: true,
      alreadyCheckedIn: false,
      firstName: reg.firstName,
      lastName: reg.lastName,
      contactType: reg.contactType,
      checkedInAt: reg.checkedInAt,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/events/{id}/checkin/manual:
 *   post:
 *     summary: Manually check in a registrant (by registration ID or email)
 *     tags: [Events]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               registrationId: { type: string }
 *               email: { type: string }
 *               attended: { type: boolean }
 *     responses:
 *       200:
 *         description: Check-in toggled
 */
router.post('/:id/checkin/manual', async (req, res) => {
  try {
    const { registrationId, email, attended = true } = req.body;

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Event not found' });

    let reg;
    if (registrationId) {
      reg = event.registrations.id(registrationId);
    } else if (email) {
      reg = event.registrations.find(r => r.email?.toLowerCase() === email.toLowerCase());
    }
    if (!reg) return res.status(404).json({ error: 'Inscription non trouvee' });

    reg.attended = attended;
    reg.checkedInAt = attended ? new Date() : null;
    reg.checkedInBy = attended ? (req.user?.email || 'staff') : null;
    reg.checkinMethod = attended ? 'manual' : null;

    await event.save();

    res.json({
      success: true,
      firstName: reg.firstName,
      lastName: reg.lastName,
      attended: reg.attended,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
