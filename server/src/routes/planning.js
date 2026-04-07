import express from 'express';
import Planning from '../models/Planning.js';
import RoomBooking from '../models/RoomBooking.js';
import Room from '../models/Room.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccess('planning'));

// GET /api/planning - Get all planning events with filters
router.get('/', authenticateToken, async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      promotionId,
      moduleId,
      type,
      status,
      roomId,
      pedagogoId,
      limit = 500,
      offset = 0,
    } = req.query;

    const filter = {};

    // Date range filter
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        filter.date.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.date.$lte = new Date(endDate);
      }
    }

    // Other filters
    if (promotionId) filter.promotionId = promotionId;
    if (moduleId) filter.moduleId = moduleId;
    if (type) filter.type = type;
    if (status) filter.status = status;
    if (roomId) filter.roomId = roomId;
    if (pedagogoId) filter.pedagogoIds = pedagogoId;

    const events = await Planning.find(filter)
      .sort({ date: 1, startTime: 1 })
      .skip(parseInt(offset))
      .limit(parseInt(limit))
      .populate('moduleId', 'name code')
      .populate('promotionId', 'name')
      .populate('roomId', 'name capacity')
      .populate('pedagogoIds', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName');

    const total = await Planning.countDocuments(filter);

    res.json({
      events,
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (error) {
    console.error('Error fetching planning events:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/planning/week/:date - Get events for a specific week
router.get('/week/:date', authenticateToken, async (req, res) => {
  try {
    const { date } = req.params;
    const { promotionId } = req.query;

    const targetDate = new Date(date);
    const dayOfWeek = targetDate.getDay();
    const monday = new Date(targetDate);
    monday.setDate(targetDate.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    const filter = {
      date: { $gte: monday, $lte: sunday },
    };

    if (promotionId) filter.promotionId = promotionId;

    const events = await Planning.find(filter)
      .sort({ date: 1, startTime: 1 })
      .populate('moduleId', 'name code')
      .populate('promotionId', 'name')
      .populate('roomId', 'name capacity')
      .populate('pedagogoIds', 'firstName lastName');

    res.json({
      events,
      weekStart: monday,
      weekEnd: sunday,
    });
  } catch (error) {
    console.error('Error fetching week planning:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/planning/day/:date - Get events for a specific day
router.get('/day/:date', authenticateToken, async (req, res) => {
  try {
    const { date } = req.params;
    const { promotionId, roomId } = req.query;

    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const filter = {
      date: { $gte: startOfDay, $lte: endOfDay },
    };

    if (promotionId) filter.promotionId = promotionId;
    if (roomId) filter.roomId = roomId;

    const events = await Planning.find(filter)
      .sort({ startTime: 1 })
      .populate('moduleId', 'name code')
      .populate('promotionId', 'name')
      .populate('roomId', 'name capacity')
      .populate('pedagogoIds', 'firstName lastName');

    res.json({ events, date });
  } catch (error) {
    console.error('Error fetching day planning:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/planning/:id - Get a single planning event
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const event = await Planning.findById(req.params.id)
      .populate('moduleId', 'name code description')
      .populate('promotionId', 'name')
      .populate('roomId', 'name capacity equipment')
      .populate('pedagogoIds', 'firstName lastName email')
      .populate('createdBy', 'firstName lastName')
      .populate('defenseSlots.studentId', 'firstName lastName matricule')
      .populate('defenseSlots.juryIds', 'firstName lastName');

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error('Error fetching planning event:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/planning - Create a new planning event
router.post('/', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
        type: { type: "string", enum: ["kickoff","bootcamp","course","tp","defense","exam","meeting","period","online","recruitment","masterclass","intervention","admission_campaign","admission_interview","other"] },
        moduleId: { type: "string" },
        moduleCode: { type: "string" },
        moduleName: { type: "string" },
        promotionId: { type: "string" },
        promotionName: { type: "string" },
        date: { type: "string", format: "date" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        duration: { type: "number" },
        deliveryMode: { type: "string", enum: ["onsite","online","hybrid"] },
        roomId: { type: "string" },
        onlineLink: { type: "string" },
        pedagogoIds: { type: "array", items: { type: "string" } },
        capacity: { type: "number" },
        status: { type: "string", enum: ["draft","tentative","confirmed","cancelled","completed"] },
        isRecurring: { type: "boolean" },
        recurrencePattern: { type: "string", enum: ["daily","weekly","biweekly","monthly"] },
        recurrenceEndDate: { type: "string", format: "date" },
        isPublic: { type: "boolean" },
        attendanceRequired: { type: "boolean" },
        notes: { type: "string" }
      },
      required: ["title","date","startTime","endTime"]
    }}}
  } */
  try {
    const eventData = {
      ...req.body,
      createdBy: req.user.id,
      createdByName: `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || req.user.email,
    };

    // If a room is specified, check availability and create a room booking
    if (eventData.roomId && eventData.date && eventData.startTime && eventData.endTime) {
      const room = await Room.findById(eventData.roomId);
      if (!room) {
        return res.status(404).json({ error: 'Salle non trouvée' });
      }

      // Check for conflicts
      const eventDate = new Date(eventData.date);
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

      // Create room booking
      const booking = new RoomBooking({
        roomId: eventData.roomId,
        roomCode: room.code,
        roomName: room.name,
        date: eventDate,
        startTime: eventData.startTime,
        endTime: eventData.endTime,
        title: eventData.title,
        source: {
          type: 'course',
          entityRef: eventData.title,
        },
        createdBy: {
          userId: req.user.id,
          name: eventData.createdByName,
        },
        status: 'confirmed',
      });

      await booking.save();
      eventData.roomBookingId = booking._id;
    }

    const event = new Planning(eventData);
    await event.save();

    const populated = await Planning.findById(event._id)
      .populate('moduleId', 'name code')
      .populate('promotionId', 'name')
      .populate('roomId', 'name capacity')
      .populate('pedagogoIds', 'firstName lastName');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Error creating planning event:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/planning/:id - Update a planning event
router.put('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        description: { type: "string" },
        type: { type: "string" },
        moduleId: { type: "string" },
        promotionId: { type: "string" },
        date: { type: "string", format: "date" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        duration: { type: "number" },
        deliveryMode: { type: "string", enum: ["onsite","online","hybrid"] },
        roomId: { type: "string" },
        onlineLink: { type: "string" },
        pedagogoIds: { type: "array", items: { type: "string" } },
        capacity: { type: "number" },
        status: { type: "string", enum: ["draft","tentative","confirmed","cancelled","completed"] },
        isRecurring: { type: "boolean" },
        isPublic: { type: "boolean" },
        attendanceRequired: { type: "boolean" },
        notes: { type: "string" }
      }
    }}}
  } */
  try {
    const event = await Planning.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const updateData = {
      ...req.body,
      updatedBy: req.user.id,
    };

    // Handle room booking updates
    const roomChanged = updateData.roomId && updateData.roomId !== event.roomId?.toString();
    const dateTimeChanged = (updateData.date && updateData.date !== event.date?.toISOString().split('T')[0]) ||
                           (updateData.startTime && updateData.startTime !== event.startTime) ||
                           (updateData.endTime && updateData.endTime !== event.endTime);

    if (updateData.roomId && (roomChanged || dateTimeChanged)) {
      const room = await Room.findById(updateData.roomId);
      if (!room) {
        return res.status(404).json({ error: 'Salle non trouvée' });
      }

      // Check for conflicts (excluding current booking)
      const eventDate = new Date(updateData.date || event.date);
      const dateStr = eventDate.toISOString().split('T')[0];
      const startTime = updateData.startTime || event.startTime;
      const endTime = updateData.endTime || event.endTime;

      const conflicts = await RoomBooking.checkConflicts(
        updateData.roomId,
        dateStr,
        startTime,
        endTime,
        event.roomBookingId // Exclude current booking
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

      // Cancel old booking if exists
      if (event.roomBookingId) {
        await RoomBooking.findByIdAndUpdate(event.roomBookingId, { status: 'cancelled' });
      }

      // Create new booking
      const booking = new RoomBooking({
        roomId: updateData.roomId,
        roomCode: room.code,
        roomName: room.name,
        date: eventDate,
        startTime,
        endTime,
        title: updateData.title || event.title,
        source: {
          type: 'course',
          entityRef: updateData.title || event.title,
        },
        createdBy: {
          userId: req.user.id,
          name: `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || req.user.email,
        },
        status: 'confirmed',
      });

      await booking.save();
      updateData.roomBookingId = booking._id;
    }

    Object.assign(event, updateData);
    await event.save();

    const populated = await Planning.findById(event._id)
      .populate('moduleId', 'name code')
      .populate('promotionId', 'name')
      .populate('roomId', 'name capacity')
      .populate('pedagogoIds', 'firstName lastName');

    res.json(populated);
  } catch (error) {
    console.error('Error updating planning event:', error);
    res.status(400).json({ error: error.message });
  }
});

// DELETE /api/planning/:id - Delete a planning event
router.delete('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  try {
    const event = await Planning.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Cancel associated room booking
    if (event.roomBookingId) {
      await RoomBooking.findByIdAndUpdate(event.roomBookingId, { status: 'cancelled' });
    }

    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Error deleting planning event:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST /api/planning/:id/duplicate - Duplicate an event
router.post('/:id/duplicate', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: false,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        newDate: { type: "string", format: "date" }
      }
    }}}
  } */
  try {
    const original = await Planning.findById(req.params.id);
    if (!original) {
      return res.status(404).json({ error: 'Event not found' });
    }

    const { newDate } = req.body;

    const duplicateData = original.toObject();
    delete duplicateData._id;
    delete duplicateData.createdAt;
    delete duplicateData.updatedAt;
    delete duplicateData.roomBookingId;
    delete duplicateData.attendees;

    duplicateData.date = newDate || original.date;
    duplicateData.title = `${original.title} (copie)`;
    duplicateData.status = 'draft';
    duplicateData.createdBy = req.user.id;
    duplicateData.createdByName = `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || req.user.email;

    const duplicate = new Planning(duplicateData);
    await duplicate.save();

    const populated = await Planning.findById(duplicate._id)
      .populate('moduleId', 'name code')
      .populate('promotionId', 'name')
      .populate('roomId', 'name capacity')
      .populate('pedagogoIds', 'firstName lastName');

    res.status(201).json(populated);
  } catch (error) {
    console.error('Error duplicating planning event:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/planning/:id/status - Update event status
router.put('/:id/status', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        status: { type: "string", enum: ["draft","tentative","confirmed","cancelled","completed"] }
      },
      required: ["status"]
    }}}
  } */
  try {
    const { status } = req.body;
    const event = await Planning.findByIdAndUpdate(
      req.params.id,
      {
        status,
        updatedBy: req.user.id,
      },
      { new: true }
    );

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    res.json(event);
  } catch (error) {
    console.error('Error updating event status:', error);
    res.status(400).json({ error: error.message });
  }
});

// POST /api/planning/:id/defense-slots - Add defense slots to an event
router.post('/:id/defense-slots', authenticateToken, requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        slots: { type: "array", items: { type: "object", properties: {
          startTime: { type: "string" },
          endTime: { type: "string" },
          studentId: { type: "string" },
          studentName: { type: "string" },
          juryIds: { type: "array", items: { type: "string" } },
          juryNames: { type: "array", items: { type: "string" } }
        }}}
      },
      required: ["slots"]
    }}}
  } */
  try {
    const { slots } = req.body;
    const event = await Planning.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (event.type !== 'defense') {
      return res.status(400).json({ error: 'Event is not a defense type' });
    }

    event.defenseSlots.push(...slots);
    await event.save();

    const populated = await Planning.findById(event._id)
      .populate('defenseSlots.studentId', 'firstName lastName matricule')
      .populate('defenseSlots.juryIds', 'firstName lastName');

    res.json(populated);
  } catch (error) {
    console.error('Error adding defense slots:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/planning/:id/defense-slots/:slotIndex - Update a defense slot
router.put('/:id/defense-slots/:slotIndex', authenticateToken, requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        startTime: { type: "string" },
        endTime: { type: "string" },
        studentId: { type: "string" },
        studentName: { type: "string" },
        juryIds: { type: "array", items: { type: "string" } },
        juryNames: { type: "array", items: { type: "string" } },
        grade: { type: "number" },
        feedback: { type: "string" },
        status: { type: "string", enum: ["scheduled","in_progress","completed","cancelled","no_show"] }
      }
    }}}
  } */
  try {
    const { slotIndex } = req.params;
    const slotData = req.body;

    const event = await Planning.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    if (!event.defenseSlots[slotIndex]) {
      return res.status(404).json({ error: 'Slot not found' });
    }

    Object.assign(event.defenseSlots[slotIndex], slotData);
    await event.save();

    res.json(event);
  } catch (error) {
    console.error('Error updating defense slot:', error);
    res.status(400).json({ error: error.message });
  }
});

// POST /api/planning/bulk - Create multiple events (for recurring events)
router.post('/bulk', authenticateToken, requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        events: { type: "array", items: { type: "object", properties: {
          title: { type: "string" },
          date: { type: "string", format: "date" },
          startTime: { type: "string" },
          endTime: { type: "string" },
          type: { type: "string" },
          moduleId: { type: "string" },
          promotionId: { type: "string" },
          roomId: { type: "string" }
        }}}
      },
      required: ["events"]
    }}}
  } */
  try {
    const { events } = req.body;

    const createdEvents = await Promise.all(
      events.map(async (eventData) => {
        const event = new Planning({
          ...eventData,
          createdBy: req.user.id,
          createdByName: `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || req.user.email,
        });
        await event.save();
        return event;
      })
    );

    res.status(201).json({
      success: true,
      count: createdEvents.length,
      events: createdEvents,
    });
  } catch (error) {
    console.error('Error creating bulk events:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT /api/planning/shift - Shift events by days (for promotion rescheduling)
router.put('/shift', authenticateToken, requireRole('admin', 'director'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        promotionId: { type: "string" },
        days: { type: "number" }
      },
      required: ["promotionId","days"]
    }}}
  } */
  try {
    const { promotionId, days } = req.body;

    if (!promotionId || days === undefined) {
      return res.status(400).json({ error: 'promotionId and days are required' });
    }

    const events = await Planning.find({ promotionId });

    if (events.length > 0) {
      const bulkOps = events.map(event => {
        const newDate = new Date(event.date);
        newDate.setDate(newDate.getDate() + days);
        return {
          updateOne: {
            filter: { _id: event._id },
            update: { $set: { date: newDate } },
          },
        };
      });
      await Planning.bulkWrite(bulkOps);
    }

    res.json({
      success: true,
      message: `Shifted ${events.length} events by ${days} days`,
      count: events.length,
    });
  } catch (error) {
    console.error('Error shifting events:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/planning/stats - Get planning statistics
router.get('/stats/overview', authenticateToken, async (req, res) => {
  try {
    const { startDate, endDate, promotionId } = req.query;

    const filter = {};
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    if (promotionId) filter.promotionId = promotionId;

    const [
      totalEvents,
      byType,
      byStatus,
      upcoming,
    ] = await Promise.all([
      Planning.countDocuments(filter),
      Planning.aggregate([
        { $match: filter },
        { $group: { _id: '$type', count: { $sum: 1 }, totalHours: { $sum: '$duration' } } },
      ]),
      Planning.aggregate([
        { $match: filter },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Planning.countDocuments({
        ...filter,
        date: { $gte: new Date() },
        status: { $in: ['confirmed', 'tentative'] },
      }),
    ]);

    res.json({
      totalEvents,
      byType,
      byStatus,
      upcoming,
    });
  } catch (error) {
    console.error('Error fetching planning stats:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
