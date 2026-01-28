import express from 'express';
import Event from '../models/Event.js';
import Room from '../models/Room.js';
import RoomBooking from '../models/RoomBooking.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// All event routes require authentication
router.use(authenticateToken);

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

    const events = await Event.find(filter).sort({ startDate: 1 });
    res.json(events);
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
    res.json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create event (staff only)
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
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
      eventData.roomBuilding = room.building;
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
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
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

export default router;
