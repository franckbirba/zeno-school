import express from 'express';
import Event from '../models/Event.js';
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
    const event = new Event(req.body);
    await event.save();
    res.status(201).json(event);
  } catch (error) {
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
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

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
