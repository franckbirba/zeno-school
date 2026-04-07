import express from 'express';
import crypto from 'crypto';
import MeetingSlot from '../models/MeetingSlot.js';
import BookingInvitation from '../models/BookingInvitation.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';
import {
  sendMeetingInvitation,
  sendBookingConfirmation,
  sendBookingNotificationToHost,
  sendCancellationNotice,
} from '../services/meetingEmailService.js';
import {
  sendMeetingInvitationWhatsApp,
  sendBookingConfirmationWhatsApp,
} from '../services/meetingWhatsAppService.js';

const router = express.Router();

// ─── Valid status transitions map ────────────────────────────────────────────
const VALID_TRANSITIONS = {
  available: ['invited', 'booked', 'cancelled'],
  invited:   ['booked', 'available', 'cancelled'],
  booked:    ['confirmed', 'cancelled', 'available'],
  confirmed: ['completed', 'no-show', 'cancelled', 'available'],
  completed: [],          // terminal
  cancelled: ['available'], // can re-open
  'no-show': [],          // terminal
};

// ─── Helper: check status transition ─────────────────────────────────────────
function canTransition(from, to) {
  return (VALID_TRANSITIONS[from] || []).includes(to);
}

// ═══════════════════════════════════════════════════════════════════════════════
// PUBLIC ENDPOINTS — NO AUTH REQUIRED (booking via token)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/meeting-slots/book/:token
 * Public — Get available slots for a booking token
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Public: get available slots for a booking token'
   #swagger.parameters['token'] = { in: 'path', type: 'string', required: true, description: 'Booking invitation token' }
*/
router.get('/book/:token', async (req, res) => {
  try {
    const invitation = await BookingInvitation.findOne({ token: req.params.token });

    if (!invitation) {
      return res.status(404).json({ error: 'Invalid booking link' });
    }

    // Check expiration
    if (invitation.expiresAt && new Date() > invitation.expiresAt) {
      if (invitation.status !== 'expired') {
        invitation.status = 'expired';
        await invitation.save();
      }
      return res.status(410).json({ error: 'This booking link has expired' });
    }

    // Check if already used
    if (invitation.status === 'booked') {
      return res.status(410).json({ error: 'This booking link has already been used' });
    }

    if (invitation.status === 'cancelled') {
      return res.status(410).json({ error: 'This booking invitation has been cancelled' });
    }

    // Mark as opened if first time
    if (invitation.status === 'pending') {
      invitation.status = 'opened';
      invitation.openedAt = new Date();
      await invitation.save();
    }

    // Fetch available slots from the invitation
    const slots = await MeetingSlot.find({
      _id: { $in: invitation.slotIds },
      status: { $in: ['available', 'invited'] },
      deletedAt: { $exists: false },
    }).sort({ date: 1, startTime: 1 });

    res.json({
      success: true,
      invitation: {
        contactName: invitation.contact.name,
        message: invitation.message,
        meetingType: invitation.meetingType,
      },
      slots: slots.map(s => ({
        _id: s._id,
        date: s.date,
        startTime: s.startTime,
        endTime: s.endTime,
        duration: s.duration,
        location: s.location,
        meetingLink: s.meetingLink,
        meetingType: s.meetingType,
        sessionTitle: s.sessionTitle,
      })),
    });
  } catch (error) {
    console.error('[MeetingSlots] Book GET error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/meeting-slots/book/:token
 * Public — Book a slot using a booking token
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Public: book a slot via invitation token'
   #swagger.parameters['token'] = { in: 'path', type: 'string', required: true, description: 'Booking invitation token' }
   #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        slotId: { type: "string", description: "ID of the slot to book" }
      },
      required: ["slotId"]
    }}}
  } */
router.post('/book/:token', async (req, res) => {
  try {
    const { slotId } = req.body;

    if (!slotId) {
      return res.status(400).json({ error: 'slotId is required' });
    }

    const invitation = await BookingInvitation.findOne({ token: req.params.token });

    if (!invitation) {
      return res.status(404).json({ error: 'Invalid booking link' });
    }

    // Validate invitation status
    if (invitation.expiresAt && new Date() > invitation.expiresAt) {
      if (invitation.status !== 'expired') {
        invitation.status = 'expired';
        await invitation.save();
      }
      return res.status(410).json({ error: 'This booking link has expired' });
    }

    if (invitation.status === 'booked') {
      return res.status(410).json({ error: 'This booking link has already been used' });
    }

    if (invitation.status === 'cancelled') {
      return res.status(410).json({ error: 'This booking invitation has been cancelled' });
    }

    // Validate slot belongs to this invitation
    const slotBelongs = invitation.slotIds.some(id => id.toString() === slotId);
    if (!slotBelongs) {
      return res.status(400).json({ error: 'This slot is not part of your invitation' });
    }

    // Atomic update — use findOneAndUpdate with status filter to handle race conditions
    const slot = await MeetingSlot.findOneAndUpdate(
      {
        _id: slotId,
        status: { $in: ['available', 'invited'] },
        deletedAt: { $exists: false },
      },
      {
        status: 'booked',
        participant: {
          contactType: invitation.contact.contactType,
          contactId: invitation.contact.contactId,
          name: invitation.contact.name,
          email: invitation.contact.email,
          phone: invitation.contact.phone,
        },
        bookedAt: new Date(),
      },
      { new: true }
    );

    if (!slot) {
      return res.status(409).json({ error: 'This slot is no longer available. Please choose another one.' });
    }

    // Mark invitation as used
    invitation.status = 'booked';
    invitation.bookedSlotId = slot._id;
    invitation.bookedAt = new Date();
    await invitation.save();

    // Send booking confirmation to participant (non-blocking)
    sendBookingConfirmation({
      contactName: invitation.contact.name,
      contactEmail: invitation.contact.email,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      location: slot.location,
      meetingLink: slot.meetingLink,
      hostName: slot.host?.name,
      meetingType: slot.meetingType,
      sessionTitle: slot.sessionTitle,
    }).catch(err => console.error('[MeetingSlots] Failed to send booking confirmation:', err.message));

    // Send WhatsApp booking confirmation if contact has a phone number (non-blocking)
    if (invitation.contact.phone) {
      sendBookingConfirmationWhatsApp({
        contactPhone: invitation.contact.phone,
        date: slot.date,
        startTime: slot.startTime,
        location: slot.location,
        meetingLink: slot.meetingLink,
        hostName: slot.host?.name,
      }).catch(err => console.error('[MeetingSlots] Failed to send WhatsApp booking confirmation:', err.message));
    }

    // Notify host about the new booking (non-blocking)
    if (slot.host?.email) {
      sendBookingNotificationToHost({
        hostEmail: slot.host.email,
        hostName: slot.host.name,
        contactName: invitation.contact.name,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        location: slot.location,
        meetingLink: slot.meetingLink,
        meetingType: slot.meetingType,
      }).catch(err => console.error('[MeetingSlots] Failed to send host notification:', err.message));
    }

    res.json({
      success: true,
      message: 'Your meeting has been booked successfully',
      booking: {
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        duration: slot.duration,
        location: slot.location,
        meetingLink: slot.meetingLink,
        meetingType: slot.meetingType,
        sessionTitle: slot.sessionTitle,
      },
    });
  } catch (error) {
    console.error('[MeetingSlots] Book POST error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// AUTHENTICATED ENDPOINTS — all routes below require auth
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GET /api/meeting-slots
 * List meeting slots with filters
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'List meeting slots with filters'
   #swagger.parameters['meetingType'] = { in: 'query', type: 'string', description: 'Filter by meeting type' }
   #swagger.parameters['status'] = { in: 'query', type: 'string', description: 'Filter by status' }
   #swagger.parameters['participantType'] = { in: 'query', type: 'string', description: 'Filter by participant contact type' }
   #swagger.parameters['dateFrom'] = { in: 'query', type: 'string', description: 'Start of date range (ISO)' }
   #swagger.parameters['dateTo'] = { in: 'query', type: 'string', description: 'End of date range (ISO)' }
   #swagger.parameters['search'] = { in: 'query', type: 'string', description: 'Search in sessionTitle, participant name/email, host name' }
   #swagger.parameters['page'] = { in: 'query', type: 'number', description: 'Page number (default 1)' }
   #swagger.parameters['limit'] = { in: 'query', type: 'number', description: 'Items per page (default 50)' }
*/
router.get('/', authenticateToken, requirePageAccess('meeting-slots'), async (req, res) => {
  try {
    const {
      meetingType,
      status,
      participantType,
      dateFrom,
      dateTo,
      search,
      page = 1,
      limit = 50,
    } = req.query;

    const filter = { deletedAt: { $exists: false } };

    if (meetingType) filter.meetingType = meetingType;
    if (status) filter.status = status;
    if (participantType) filter['participant.contactType'] = participantType;

    // Date range
    if (dateFrom || dateTo) {
      filter.date = {};
      if (dateFrom) filter.date.$gte = new Date(dateFrom);
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    // Search across multiple fields
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [
        { sessionTitle: regex },
        { 'participant.name': regex },
        { 'participant.email': regex },
        { 'host.name': regex },
        { notes: regex },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await MeetingSlot.countDocuments(filter);

    const slots = await MeetingSlot.find(filter)
      .sort({ date: 1, startTime: 1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      slots,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error('[MeetingSlots] List error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/meeting-slots/:id
 * Get a single meeting slot
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Get a single meeting slot by ID'
*/
router.get('/:id', authenticateToken, requirePageAccess('meeting-slots'), async (req, res) => {
  try {
    const slot = await MeetingSlot.findOne({
      _id: req.params.id,
      deletedAt: { $exists: false },
    });

    if (!slot) {
      return res.status(404).json({ error: 'Meeting slot not found' });
    }

    res.json({ success: true, slot });
  } catch (error) {
    console.error('[MeetingSlots] Get error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/meeting-slots
 * Create a single meeting slot
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Create a single meeting slot'
   #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        sessionTitle: { type: "string" },
        meetingType: { type: "string" },
        date: { type: "string" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        duration: { type: "number" },
        location: { type: "string" },
        meetingLink: { type: "string" },
        status: { type: "string" },
        participant: { type: "object" },
        host: { type: "object" },
        additionalHosts: { type: "array", items: { type: "object" } },
        interviewType: { type: "string" },
        notes: { type: "string" }
      }
    }}}
  } */
router.post('/', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const slotData = {
      ...req.body,
      createdBy: req.user.id || req.user._id,
      bookingToken: crypto.randomUUID(),
    };

    const slot = new MeetingSlot(slotData);
    await slot.save();

    res.status(201).json({ success: true, slot });
  } catch (error) {
    console.error('[MeetingSlots] Create error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/meeting-slots/bulk
 * Bulk create meeting slots from a date range + time window + duration
 * Supports both:
 *   - dates: ['2026-03-20', ...] — explicit date list
 *   - startDate + endDate — auto-generate dates in range (weekdays only by default)
 * Optional: breakBetween (minutes) — gap between consecutive slots
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Bulk create meeting slots from date range and time window'
   #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        sessionTitle: { type: "string" },
        meetingType: { type: "string" },
        dates: { type: "array", items: { type: "string" }, description: "Explicit list of dates" },
        startDate: { type: "string", description: "Range start date (ISO), used if dates not provided" },
        endDate: { type: "string", description: "Range end date (ISO), used if dates not provided" },
        dayStartTime: { type: "string", description: "Alias for startTime when using date range" },
        dayEndTime: { type: "string", description: "Alias for endTime when using date range" },
        startTime: { type: "string", description: "Window start, e.g. 09:00" },
        endTime: { type: "string", description: "Window end, e.g. 17:00" },
        duration: { type: "number", description: "Slot duration in minutes" },
        breakBetween: { type: "number", description: "Break between slots in minutes (default 0)" },
        includeWeekends: { type: "boolean", description: "Include weekends when using date range (default false)" },
        location: { type: "string" },
        meetingLink: { type: "string" },
        host: { type: "object" },
        interviewType: { type: "string" }
      }
    }}}
  } */
router.post('/bulk', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const {
      sessionTitle,
      meetingType = 'interview',
      dates: explicitDates,
      startDate,
      endDate,
      startTime: startTimeParam,
      endTime: endTimeParam,
      dayStartTime,
      dayEndTime,
      duration = 30,
      breakBetween = 0,
      includeWeekends = false,
      location,
      meetingLink,
      host,
      interviewType,
    } = req.body;

    // Resolve time window (support both naming conventions)
    const startTime = dayStartTime || startTimeParam;
    const endTime = dayEndTime || endTimeParam;

    // Resolve dates: either explicit list or generate from range
    let dates = explicitDates;

    if (!dates && startDate && endDate) {
      dates = [];
      const current = new Date(startDate);
      const end = new Date(endDate);
      while (current <= end) {
        const day = current.getDay(); // 0=Sun, 6=Sat
        if (includeWeekends || (day !== 0 && day !== 6)) {
          dates.push(current.toISOString().split('T')[0]);
        }
        current.setDate(current.getDate() + 1);
      }
    }

    if (!dates || !Array.isArray(dates) || dates.length === 0) {
      return res.status(400).json({ error: 'Provide either dates array or startDate + endDate range' });
    }
    if (!startTime || !endTime) {
      return res.status(400).json({ error: 'startTime/dayStartTime and endTime/dayEndTime are required' });
    }
    if (!duration || duration <= 0) {
      return res.status(400).json({ error: 'duration must be a positive number (minutes)' });
    }

    const slots = [];
    const createdBy = req.user.id || req.user._id;

    for (const dateStr of dates) {
      // Parse window start and end times
      const [startH, startM] = startTime.split(':').map(Number);
      const [endH, endM] = endTime.split(':').map(Number);
      const windowStartMinutes = startH * 60 + startM;
      const windowEndMinutes = endH * 60 + endM;

      // Generate slots within the time window
      let currentMinutes = windowStartMinutes;
      while (currentMinutes + duration <= windowEndMinutes) {
        const slotStartH = Math.floor(currentMinutes / 60);
        const slotStartM = currentMinutes % 60;
        const slotEndMinutes = currentMinutes + duration;
        const slotEndH = Math.floor(slotEndMinutes / 60);
        const slotEndM = slotEndMinutes % 60;

        const slotStart = `${String(slotStartH).padStart(2, '0')}:${String(slotStartM).padStart(2, '0')}`;
        const slotEnd = `${String(slotEndH).padStart(2, '0')}:${String(slotEndM).padStart(2, '0')}`;

        slots.push({
          sessionTitle,
          meetingType,
          date: new Date(dateStr),
          startTime: slotStart,
          endTime: slotEnd,
          duration,
          location,
          meetingLink,
          host,
          interviewType,
          status: 'available',
          bookingToken: crypto.randomUUID(),
          createdBy,
        });

        // Advance by duration + break
        currentMinutes = slotEndMinutes + breakBetween;
      }
    }

    if (slots.length === 0) {
      return res.status(400).json({ error: 'No slots could be generated with the given parameters' });
    }

    const savedSlots = await MeetingSlot.insertMany(slots);

    res.status(201).json({
      success: true,
      message: `${savedSlots.length} meeting slot(s) created`,
      count: savedSlots.length,
      slots: savedSlots,
    });
  } catch (error) {
    console.error('[MeetingSlots] Bulk create error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * POST /api/meeting-slots/invite
 * Send booking invitations to contacts
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Send booking invitations to contacts'
   #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        slotIds: { type: "array", items: { type: "string" }, description: "IDs of slots to offer" },
        audience: { type: "array", items: { type: "object", properties: {
          contactType: { type: "string" },
          contactId: { type: "string" },
          name: { type: "string" },
          email: { type: "string" },
          phone: { type: "string" }
        }}, description: "Contacts to invite" },
        channels: { type: "array", items: { type: "string", enum: ["email", "whatsapp"] }, description: "Notification channels (default: ['email'])" },
        message: { type: "string", description: "Optional message for invitees" },
        expiresInDays: { type: "number", description: "Days until invitation expires (default 7)" }
      },
      required: ["slotIds", "audience"]
    }}}
  } */
router.post('/invite', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { slotIds, audience, message, channels = ['email'], expiresInDays = 7 } = req.body;

    if (!slotIds || !Array.isArray(slotIds) || slotIds.length === 0) {
      return res.status(400).json({ error: 'slotIds is required and must be a non-empty array' });
    }
    if (!audience || !Array.isArray(audience) || audience.length === 0) {
      return res.status(400).json({ error: 'audience is required and must be a non-empty array' });
    }

    const sendEmail = channels.includes('email');
    const sendWhatsApp = channels.includes('whatsapp');

    // Validate all audience members have emails when email channel is used
    if (sendEmail) {
      const missingEmail = audience.find(a => !a.email);
      if (missingEmail) {
        return res.status(400).json({ error: 'All audience members must have an email address when using email channel' });
      }
    }

    // Verify slots exist and are available/invited
    const slots = await MeetingSlot.find({
      _id: { $in: slotIds },
      status: { $in: ['available', 'invited'] },
      deletedAt: { $exists: false },
    });

    if (slots.length === 0) {
      return res.status(400).json({ error: 'No available slots found with the provided IDs' });
    }

    const validSlotIds = slots.map(s => s._id);

    // Determine meeting type from first slot
    const meetingType = slots[0].meetingType;

    // Calculate expiration
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + expiresInDays);

    const createdBy = req.user.id || req.user._id;
    const invitations = [];

    for (const contact of audience) {
      const token = crypto.randomUUID();

      const invitation = new BookingInvitation({
        token,
        slotIds: validSlotIds,
        contact: {
          contactType: contact.contactType,
          contactId: contact.contactId,
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
        },
        message,
        meetingType,
        status: 'pending',
        sentAt: new Date(),
        expiresAt,
        createdBy,
      });

      await invitation.save();

      invitations.push({
        contactName: contact.name,
        contactEmail: contact.email,
        contactPhone: contact.phone,
        bookingUrl: `/book/${token}`,
        token,
      });
    }

    // Update slots status to 'invited'
    await MeetingSlot.updateMany(
      { _id: { $in: validSlotIds }, status: 'available' },
      { status: 'invited' }
    );

    // Send invitation notifications (non-blocking)
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    for (const inv of invitations) {
      const bookingUrl = `${frontendUrl}${inv.bookingUrl}`;

      // Email channel
      if (sendEmail) {
        sendMeetingInvitation({
          contactName: inv.contactName,
          contactEmail: inv.contactEmail,
          meetingType,
          message,
          bookingUrl,
        }).catch(err => console.error('[MeetingSlots] Failed to send invitation email:', err.message));
      }

      // WhatsApp channel
      if (sendWhatsApp && inv.contactPhone) {
        sendMeetingInvitationWhatsApp({
          contactName: inv.contactName,
          contactPhone: inv.contactPhone,
          meetingType,
          message,
          bookingUrl,
        }).catch(err => console.error('[MeetingSlots] Failed to send WhatsApp invitation:', err.message));
      }
    }

    res.status(201).json({
      success: true,
      message: `${invitations.length} invitation(s) created`,
      invitations,
    });
  } catch (error) {
    console.error('[MeetingSlots] Invite error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /api/meeting-slots/:id
 * Update a meeting slot
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Update a meeting slot'
   #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        sessionTitle: { type: "string" },
        meetingType: { type: "string" },
        date: { type: "string" },
        startTime: { type: "string" },
        endTime: { type: "string" },
        duration: { type: "number" },
        location: { type: "string" },
        meetingLink: { type: "string" },
        status: { type: "string" },
        participant: { type: "object" },
        host: { type: "object" },
        additionalHosts: { type: "array", items: { type: "object" } },
        interviewType: { type: "string" },
        interviewNotes: { type: "object" },
        notes: { type: "string" },
        cancellationReason: { type: "string" }
      }
    }}}
  } */
router.put('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    // If status is being changed, validate the transition
    if (req.body.status) {
      const existing = await MeetingSlot.findOne({
        _id: req.params.id,
        deletedAt: { $exists: false },
      });
      if (!existing) {
        return res.status(404).json({ error: 'Meeting slot not found' });
      }
      if (req.body.status !== existing.status && !canTransition(existing.status, req.body.status)) {
        return res.status(400).json({
          error: `Cannot transition from '${existing.status}' to '${req.body.status}'`,
        });
      }
    }

    const slot = await MeetingSlot.findOneAndUpdate(
      { _id: req.params.id, deletedAt: { $exists: false } },
      req.body,
      { new: true, runValidators: true }
    );

    if (!slot) {
      return res.status(404).json({ error: 'Meeting slot not found' });
    }

    res.json({ success: true, slot });
  } catch (error) {
    console.error('[MeetingSlots] Update error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * DELETE /api/meeting-slots/:id
 * Soft delete a meeting slot (sets deletedAt)
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Soft delete a meeting slot'
*/
router.delete('/:id', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const slot = await MeetingSlot.findOneAndUpdate(
      { _id: req.params.id, deletedAt: { $exists: false } },
      { deletedAt: new Date() },
      { new: true }
    );

    if (!slot) {
      return res.status(404).json({ error: 'Meeting slot not found' });
    }

    res.json({ success: true, message: 'Meeting slot deleted', slot });
  } catch (error) {
    console.error('[MeetingSlots] Delete error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/meeting-slots/:id/confirm
 * Confirm a booked meeting (status: booked → confirmed)
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Confirm a booked meeting slot'
*/
router.post('/:id/confirm', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const slot = await MeetingSlot.findOne({
      _id: req.params.id,
      deletedAt: { $exists: false },
    });

    if (!slot) {
      return res.status(404).json({ error: 'Meeting slot not found' });
    }

    if (slot.status !== 'booked') {
      return res.status(400).json({
        error: `Cannot confirm a slot with status '${slot.status}'. Slot must be 'booked'.`,
      });
    }

    slot.status = 'confirmed';
    await slot.save();

    res.json({ success: true, message: 'Meeting slot confirmed', slot });
  } catch (error) {
    console.error('[MeetingSlots] Confirm error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/meeting-slots/:id/cancel
 * Cancel a booking — resets participant info and status to 'available'
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Cancel a booking and reset slot to available'
   #swagger.requestBody = {
    required: false,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        cancellationReason: { type: "string" }
      }
    }}}
  } */
router.post('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const { cancellationReason } = req.body || {};

    const slot = await MeetingSlot.findOne({
      _id: req.params.id,
      deletedAt: { $exists: false },
    });

    if (!slot) {
      return res.status(404).json({ error: 'Meeting slot not found' });
    }

    if (!['booked', 'confirmed', 'invited'].includes(slot.status)) {
      return res.status(400).json({ error: 'This slot is not currently booked or confirmed' });
    }

    // Capture participant info before clearing
    const participantEmail = slot.participant?.email;
    const participantName = slot.participant?.name;
    const slotDate = slot.date;
    const slotStartTime = slot.startTime;
    const slotEndTime = slot.endTime;
    const slotMeetingType = slot.meetingType;

    // Reset to available
    slot.status = 'available';
    slot.participant = undefined;
    slot.bookedAt = undefined;
    slot.cancellationReason = cancellationReason || undefined;

    await slot.save();

    // Send cancellation notice (non-blocking)
    if (participantEmail) {
      sendCancellationNotice({
        contactName: participantName,
        contactEmail: participantEmail,
        date: slotDate,
        startTime: slotStartTime,
        endTime: slotEndTime,
        reason: cancellationReason,
        meetingType: slotMeetingType,
      }).catch(err => console.error('[MeetingSlots] Failed to send cancellation notice:', err.message));
    }

    res.json({ success: true, message: 'Booking cancelled', slot });
  } catch (error) {
    console.error('[MeetingSlots] Cancel error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/meeting-slots/:id/complete
 * Mark a meeting slot as completed
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Mark a meeting slot as completed'
   #swagger.requestBody = {
    required: false,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        notes: { type: "string" },
        interviewNotes: { type: "object" }
      }
    }}}
  } */
router.post('/:id/complete', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const { notes, interviewNotes } = req.body || {};

    const slot = await MeetingSlot.findOne({
      _id: req.params.id,
      deletedAt: { $exists: false },
    });

    if (!slot) {
      return res.status(404).json({ error: 'Meeting slot not found' });
    }

    if (slot.status === 'completed') {
      return res.status(400).json({ error: 'This slot is already marked as completed' });
    }

    // Only confirmed or booked slots can be completed
    if (!canTransition(slot.status, 'completed')) {
      return res.status(400).json({
        error: `Cannot complete a slot with status '${slot.status}'. Slot must be 'confirmed'.`,
      });
    }

    slot.status = 'completed';
    if (notes) slot.notes = notes;
    if (interviewNotes) slot.interviewNotes = interviewNotes;

    await slot.save();

    res.json({ success: true, message: 'Meeting slot marked as completed', slot });
  } catch (error) {
    console.error('[MeetingSlots] Complete error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/meeting-slots/:id/no-show
 * Mark a confirmed meeting as no-show
 */
/* #swagger.tags = ['MeetingSlots']
   #swagger.summary = 'Mark a confirmed meeting slot as no-show'
*/
router.post('/:id/no-show', authenticateToken, requireRole('admin', 'director', 'pedagogy', 'staff'), async (req, res) => {
  try {
    const slot = await MeetingSlot.findOne({
      _id: req.params.id,
      deletedAt: { $exists: false },
    });

    if (!slot) {
      return res.status(404).json({ error: 'Meeting slot not found' });
    }

    if (slot.status !== 'confirmed') {
      return res.status(400).json({
        error: `Cannot mark as no-show a slot with status '${slot.status}'. Slot must be 'confirmed'.`,
      });
    }

    slot.status = 'no-show';
    await slot.save();

    res.json({ success: true, message: 'Meeting slot marked as no-show', slot });
  } catch (error) {
    console.error('[MeetingSlots] No-show error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
