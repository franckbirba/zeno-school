import { randomUUID } from 'crypto';
import express from 'express';
import Partner from '../models/Partner.js';
import MeetingSlot from '../models/MeetingSlot.js';
import BookingInvitation from '../models/BookingInvitation.js';
import JobOffer from '../models/JobOffer.js';
import Alumni from '../models/Alumni.js';
import Student from '../models/Student.js';
import Event from '../models/Event.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { computeStudentSkillsBatch } from '../utils/computeStudentSkills.js';
import { skillsMatch } from '../utils/skillMatch.js';

const router = express.Router();

// All partner portal routes require partner JWT
router.use(authenticateToken);
router.use(requireRole('partner'));

/**
 * @openapi
 * /api/partner-portal/profile:
 *   get:
 *     summary: Get own partner profile
 *     tags: [Partner Portal]
 *     responses:
 *       200:
 *         description: Partner profile
 */
router.get('/profile', async (req, res) => {
  try {
    const partner = await Partner.findById(req.user.id)
      .select('-password -magicLinkToken -magicLinkExpiresAt')
      .lean();

    if (!partner) {
      return res.status(404).json({ error: 'Partenaire non trouve' });
    }

    res.json(partner);
  } catch (error) {
    console.error('[PartnerPortal] Get profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partner-portal/profile:
 *   put:
 *     summary: Update own partner contact info
 *     tags: [Partner Portal]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               contactFirstName: { type: string }
 *               contactLastName: { type: string }
 *               contactPhone: { type: string }
 *               contactRole: { type: string }
 *               companyName: { type: string }
 *               website: { type: string }
 *               industry: { type: string }
 *               address: { type: object }
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put('/profile', async (req, res) => {
  try {
    const partner = await Partner.findById(req.user.id);
    if (!partner) {
      return res.status(404).json({ error: 'Partenaire non trouve' });
    }

    // Partners can only update their own contact/company info (not status, email, etc.)
    const allowedFields = [
      'contactFirstName', 'contactLastName', 'contactPhone', 'contactRole',
      'companyName', 'website', 'industry', 'address', 'logo',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        partner[field] = req.body[field];
      }
    }

    await partner.save();

    const result = partner.toObject();
    delete result.password;
    delete result.magicLinkToken;
    delete result.magicLinkExpiresAt;

    res.json(result);
  } catch (error) {
    console.error('[PartnerPortal] Update profile error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partner-portal/meetings:
 *   get:
 *     summary: Get meetings for the authenticated partner
 *     tags: [Partner Portal]
 *     responses:
 *       200:
 *         description: List of partner meetings
 */
router.get('/meetings', async (req, res) => {
  try {
    const partnerId = req.user.id;

    const meetings = await MeetingSlot.find({
      'participant.contactType': 'partner',
      'participant.contactId': partnerId,
      deletedAt: null,
    })
      .sort({ date: -1 })
      .lean();

    // Enrich with computed fields the frontend expects
    const enriched = meetings.map(m => ({
      ...m,
      // Combine date + time strings into full ISO datetimes for the frontend
      startTime: m.date && m.startTime
        ? new Date(`${new Date(m.date).toISOString().split('T')[0]}T${m.startTime}:00`).toISOString()
        : m.date,
      endTime: m.date && m.endTime
        ? new Date(`${new Date(m.date).toISOString().split('T')[0]}T${m.endTime}:00`).toISOString()
        : m.date,
      hostName: m.host?.name || null,
      companyName: m.participant?.name || null,
    }));

    res.json(enriched);
  } catch (error) {
    console.error('[PartnerPortal] Get meetings error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partner-portal/meeting-invitations:
 *   get:
 *     summary: Get pending booking invitations for the authenticated partner
 *     tags: [Partner Portal]
 *     responses:
 *       200:
 *         description: List of pending invitations with booking tokens
 */
router.get('/meeting-invitations', async (req, res) => {
  try {
    const partnerId = req.user.id;
    const partner = await Partner.findById(partnerId).select('contactEmail').lean();
    if (!partner) {
      return res.status(404).json({ error: 'Partenaire non trouve' });
    }

    // Find invitations for this partner by contactId or email, that are still actionable
    const invitations = await BookingInvitation.find({
      $or: [
        { 'contact.contactId': partnerId, 'contact.contactType': 'partner' },
        { 'contact.email': partner.contactEmail, 'contact.contactType': 'partner' },
      ],
      status: { $in: ['pending', 'opened'] },
    })
      .sort({ sentAt: -1 })
      .lean();

    // Enrich each invitation with the count of still-available slots
    const enriched = await Promise.all(
      invitations.map(async (inv) => {
        const availableCount = await MeetingSlot.countDocuments({
          _id: { $in: inv.slotIds || [] },
          status: 'available',
          deletedAt: null,
        });

        return {
          _id: inv._id,
          meetingType: inv.meetingType || 'general',
          bookingToken: inv.token,
          message: inv.message,
          availableSlots: availableCount,
          sentAt: inv.sentAt,
          status: inv.status,
        };
      })
    );

    // Only return invitations that still have available slots
    const filtered = enriched.filter(inv => inv.availableSlots > 0);

    res.json(filtered);
  } catch (error) {
    console.error('[PartnerPortal] Get meeting invitations error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partner-portal/meetings/{id}/cancel:
 *   patch:
 *     summary: Cancel a booked/confirmed meeting
 *     tags: [Partner Portal]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Meeting cancelled
 */
router.patch('/meetings/:id/cancel', async (req, res) => {
  try {
    const partnerId = req.user.id;

    const meeting = await MeetingSlot.findOne({
      _id: req.params.id,
      'participant.contactType': 'partner',
      'participant.contactId': partnerId,
      deletedAt: null,
    });

    if (!meeting) {
      return res.status(404).json({ error: 'Rendez-vous non trouve' });
    }

    if (meeting.status === 'cancelled') {
      return res.status(400).json({ error: 'Ce rendez-vous est deja annule' });
    }

    if (meeting.status === 'completed') {
      return res.status(400).json({ error: 'Impossible d\'annuler un rendez-vous termine' });
    }

    meeting.status = 'cancelled';
    meeting.cancelledAt = new Date();
    meeting.cancelledBy = partnerId;
    await meeting.save();

    res.json({ success: true, message: 'Rendez-vous annule avec succes' });
  } catch (error) {
    console.error('[PartnerPortal] Cancel meeting error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ── Job Offers ────────────────────────────────────────────────────────────────

/**
 * @openapi
 * /api/partner-portal/job-offers:
 *   get:
 *     summary: List partner's own job offers
 *     tags: [Partner Portal]
 *     responses:
 *       200:
 *         description: List of job offers posted by this partner
 */
router.get('/job-offers', async (req, res) => {
  try {
    const offers = await JobOffer.find({ partnerId: req.user.id })
      .sort({ createdAt: -1 })
      .lean();
    res.json(offers);
  } catch (error) {
    console.error('[PartnerPortal] List job offers error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partner-portal/job-offers/{id}:
 *   get:
 *     summary: Get a single job offer (own only)
 *     tags: [Partner Portal]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Job offer details
 */
router.get('/job-offers/:id', async (req, res) => {
  try {
    const offer = await JobOffer.findOne({ _id: req.params.id, partnerId: req.user.id }).lean();
    if (!offer) return res.status(404).json({ error: 'Offre non trouvee' });
    res.json(offer);
  } catch (error) {
    console.error('[PartnerPortal] Get job offer error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partner-portal/job-offers:
 *   post:
 *     summary: Create a job offer (submitted for review)
 *     tags: [Partner Portal]
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, description]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               type: { type: string, enum: [internship, alternance, cdi, cdd, freelance] }
 *               sector: { type: string }
 *               location: { type: string }
 *               salary: { type: string }
 *               duration: { type: string }
 *               deadline: { type: string, format: date }
 *               requirements: { type: array, items: { type: string } }
 *     responses:
 *       201:
 *         description: Job offer created
 */
router.post('/job-offers', async (req, res) => {
  try {
    // Input validation: limit requirements to prevent ReDoS
    if (req.body.requirements) {
      if (!Array.isArray(req.body.requirements) || req.body.requirements.length > 20) {
        return res.status(400).json({ error: 'Maximum 20 competences requises' });
      }
      req.body.requirements = req.body.requirements
        .filter(r => typeof r === 'string')
        .map(r => r.trim().slice(0, 100)); // max 100 chars per requirement
    }

    const partner = await Partner.findById(req.user.id).select('companyName contactEmail contactFirstName contactLastName').lean();
    if (!partner) return res.status(404).json({ error: 'Partenaire non trouve' });

    const contactName = [partner.contactFirstName, partner.contactLastName].filter(Boolean).join(' ') || partner.contactEmail;

    const offer = new JobOffer({
      ...req.body,
      partnerId: req.user.id,
      company: partner.companyName || req.body.company,
      contact: contactName,
      status: 'pending_review',
      isActive: false,
    });

    await offer.save();
    res.status(201).json(offer);
  } catch (error) {
    console.error('[PartnerPortal] Create job offer error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partner-portal/job-offers/{id}:
 *   put:
 *     summary: Update own job offer (only if not published)
 *     tags: [Partner Portal]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Job offer updated
 */
router.put('/job-offers/:id', async (req, res) => {
  try {
    // Input validation: limit requirements
    if (req.body.requirements) {
      if (!Array.isArray(req.body.requirements) || req.body.requirements.length > 20) {
        return res.status(400).json({ error: 'Maximum 20 competences requises' });
      }
      req.body.requirements = req.body.requirements
        .filter(r => typeof r === 'string')
        .map(r => r.trim().slice(0, 100));
    }

    const offer = await JobOffer.findOne({ _id: req.params.id, partnerId: req.user.id });
    if (!offer) return res.status(404).json({ error: 'Offre non trouvee' });

    // Can only edit if not yet published
    if (offer.status === 'published') {
      return res.status(403).json({ error: 'Impossible de modifier une offre publiee. Contactez l\'administration.' });
    }

    const allowedFields = ['title', 'description', 'type', 'sector', 'location', 'salary', 'duration', 'deadline', 'requirements'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) offer[field] = req.body[field];
    }

    // Re-submit for review if it was rejected
    if (offer.status === 'rejected') {
      offer.status = 'pending_review';
      offer.reviewNotes = null;
    }

    await offer.save();
    res.json(offer);
  } catch (error) {
    console.error('[PartnerPortal] Update job offer error:', error);
    res.status(400).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partner-portal/job-offers/{id}:
 *   delete:
 *     summary: Delete own job offer (only if not published)
 *     tags: [Partner Portal]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Job offer deleted
 */
/**
 * @openapi
 * /api/partner-portal/job-offers/{id}/matches:
 *   get:
 *     summary: Get alumni matching a job offer's requirements
 *     tags: [Partner Portal]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Matched alumni profiles with match score
 */
router.get('/job-offers/:id/matches', async (req, res) => {
  try {
    const offer = await JobOffer.findOne({ _id: req.params.id, partnerId: req.user.id }).lean();
    if (!offer) return res.status(404).json({ error: 'Offre non trouvee' });

    const requirements = (offer.requirements || []).map(r => r.toLowerCase().trim()).filter(Boolean);
    if (requirements.length === 0) {
      return res.json({ matches: [], totalAlumni: 0, requirements: [] });
    }

    // Build case-insensitive regex patterns for each requirement
    const regexPatterns = requirements.map(r => new RegExp(r.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'));

    // Find alumni whose skills or experience skills overlap with requirements
    const alumni = await Alumni.find({
      isActive: true,
      $or: [
        { skills: { $in: regexPatterns } },
        { 'experiences.skills': { $in: regexPatterns } },
      ],
    })
      .select('firstName lastName email currentPosition company sector location skills experiences.skills experiences.position graduationYear jobSearchStatus linkedin')
      .lean();

    // Score each alumni by how many requirements they match
    const matches = alumni.map(a => {
      const allSkills = [
        ...(a.skills || []),
        ...(a.experiences || []).flatMap(e => e.skills || []),
      ].map(s => s.toLowerCase().trim());

      const uniqueSkills = [...new Set(allSkills)];
      const matched = requirements.filter(req => uniqueSkills.some(s => skillsMatch(req, s)));

      return {
        _id: a._id,
        firstName: a.firstName,
        lastName: a.lastName,
        email: a.email,
        currentPosition: a.currentPosition,
        company: a.company,
        sector: a.sector,
        location: a.location,
        graduationYear: a.graduationYear,
        jobSearchStatus: a.jobSearchStatus,
        linkedin: a.linkedin,
        skills: a.skills,
        matchedSkills: matched,
        matchScore: Math.round((matched.length / requirements.length) * 100),
      };
    })
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json({ matches, totalAlumni: matches.length, requirements });
  } catch (error) {
    console.error('[PartnerPortal] Job offer matches error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partner-portal/job-offers/{id}/student-matches:
 *   get:
 *     summary: Get students matching a job offer based on computed skills from grades
 *     tags: [Partner Portal]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Matched student profiles with match score
 */
router.get('/job-offers/:id/student-matches', async (req, res) => {
  try {
    const offer = await JobOffer.findOne({ _id: req.params.id, partnerId: req.user.id }).lean();
    if (!offer) return res.status(404).json({ error: 'Offre non trouvee' });

    const requirements = (offer.requirements || []).map(r => r.toLowerCase().trim()).filter(Boolean);
    if (requirements.length === 0) {
      return res.json({ matches: [], totalStudents: 0, requirements: [] });
    }

    // Find students open for internship with computed skills
    const students = await Student.find({
      internshipSearchStatus: true,
      status: 'active',
      'computedSkills.0': { $exists: true }, // must have at least one computed skill
    })
      .select('firstName lastName email phone promotionId promoName section gpa computedSkills computedSkillsUpdatedAt')
      .lean();

    // Recompute skills for students whose skills are stale (> 7 days) or missing
    const staleThreshold = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const staleIds = students
      .filter(s => !s.computedSkillsUpdatedAt || new Date(s.computedSkillsUpdatedAt).getTime() < staleThreshold)
      .map(s => s._id.toString());

    if (staleIds.length > 0) {
      await computeStudentSkillsBatch(staleIds);
      // Refetch those students
      const refreshed = await Student.find({ _id: { $in: staleIds } })
        .select('firstName lastName email phone promotionId promoName section gpa computedSkills computedSkillsUpdatedAt')
        .lean();
      const refreshedMap = Object.fromEntries(refreshed.map(s => [s._id.toString(), s]));
      for (let i = 0; i < students.length; i++) {
        const r = refreshedMap[students[i]._id.toString()];
        if (r) students[i] = r;
      }
    }

    // Score each student
    const matches = students.map(s => {
      const skillNames = (s.computedSkills || []).map(sk => sk.name.toLowerCase().trim());
      const matched = requirements.filter(req =>
        skillNames.some(sk => skillsMatch(req, sk))
      );
      if (matched.length === 0) return null;

      return {
        _id: s._id,
        firstName: s.firstName,
        lastName: s.lastName,
        email: s.email,
        phone: s.phone,
        promoName: s.promoName,
        section: s.section,
        gpa: s.gpa,
        skills: s.computedSkills,
        matchedSkills: matched,
        matchScore: Math.round((matched.length / requirements.length) * 100),
      };
    })
      .filter(Boolean)
      .sort((a, b) => b.matchScore - a.matchScore || b.gpa - a.gpa);

    res.json({ matches, totalStudents: matches.length, requirements });
  } catch (error) {
    console.error('[PartnerPortal] Student matches error:', error);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/job-offers/:id', async (req, res) => {
  try {
    const offer = await JobOffer.findOne({ _id: req.params.id, partnerId: req.user.id });
    if (!offer) return res.status(404).json({ error: 'Offre non trouvee' });

    if (offer.status === 'published') {
      return res.status(403).json({ error: 'Impossible de supprimer une offre publiee. Contactez l\'administration.' });
    }

    await offer.deleteOne();
    res.json({ message: 'Offre supprimee' });
  } catch (error) {
    console.error('[PartnerPortal] Delete job offer error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ── Events ────────────────────────────────────────────────────────────────────

/**
 * @openapi
 * /api/partner-portal/events:
 *   get:
 *     summary: Get events where partner is invited or can register
 *     tags: [Partner Portal]
 *     responses:
 *       200:
 *         description: List of events for this partner
 */
router.get('/events', async (req, res) => {
  try {
    const partner = await Partner.findById(req.user.id).select('contactEmail companyName').lean();
    if (!partner) return res.status(404).json({ error: 'Partenaire non trouve' });

    // Find events where:
    // 1. Partner's contactType is in audience.contactTypes, OR
    // 2. Partner's ID is in audience.selectedContacts, OR
    // 3. Partner is already in registrations
    const events = await Event.find({
      status: { $in: ['published', 'ongoing'] },
      startDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // last 30 days + future
      $or: [
        { 'audience.contactTypes': 'partner' },
        { 'audience.selectedContacts._id': req.user.id },
        { 'registrations.contactId': req.user.id },
        { 'registrations.email': partner.contactEmail },
      ],
    })
      .select('name description type startDate endDate startTime endTime location venue capacity registrations registrationSettings status')
      .sort({ startDate: 1 })
      .lean();

    // Add partner's registration status to each event
    const result = events.map(evt => {
      const myReg = evt.registrations?.find(r =>
        (r.contactId?.toString() === req.user.id) || (r.email === partner.contactEmail)
      );
      const registeredCount = (evt.registrations || []).filter(r =>
        ['registered', 'confirmed'].includes(r.rsvpStatus)
      ).length;

      return {
        _id: evt._id,
        name: evt.name,
        description: evt.description,
        type: evt.type,
        startDate: evt.startDate,
        endDate: evt.endDate,
        startTime: evt.startTime,
        endTime: evt.endTime,
        location: evt.location,
        venue: evt.venue,
        capacity: evt.capacity,
        registeredCount,
        status: evt.status,
        myRegistration: myReg ? {
          rsvpStatus: myReg.rsvpStatus,
          qrCode: myReg.qrCode,
          attended: myReg.attended,
          registeredAt: myReg.registeredAt,
        } : null,
      };
    });

    res.json(result);
  } catch (error) {
    console.error('[PartnerPortal] List events error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partner-portal/events/{id}/register:
 *   post:
 *     summary: Register for an event (generates QR code)
 *     tags: [Partner Portal]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Registration with QR code
 */
router.post('/events/:id/register', async (req, res) => {
  try {
    const partner = await Partner.findById(req.user.id).lean();
    if (!partner) return res.status(404).json({ error: 'Partenaire non trouve' });

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Evenement non trouve' });

    // Check deadline
    if (event.registrationSettings?.registrationDeadline &&
        new Date() > new Date(event.registrationSettings.registrationDeadline)) {
      return res.status(400).json({ error: 'Date limite d\'inscription depassee' });
    }

    // Check capacity
    const registeredCount = event.registrations.filter(r =>
      ['registered', 'confirmed'].includes(r.rsvpStatus)
    ).length;
    if (event.capacity && registeredCount >= event.capacity) {
      return res.status(400).json({ error: 'Evenement complet' });
    }

    // Check if already registered
    const existing = event.registrations.find(r =>
      (r.contactId?.toString() === req.user.id) || (r.email === partner.contactEmail)
    );

    const qrCode = `ZENO:EVT:${event._id}:QR:${randomUUID()}`;

    if (existing) {
      if (['registered', 'confirmed'].includes(existing.rsvpStatus)) {
        return res.status(400).json({ error: 'Deja inscrit' });
      }
      // Update existing (e.g. was invited)
      existing.rsvpStatus = 'registered';
      existing.registeredAt = new Date();
      existing.source = 'portal_self';
      existing.qrCode = qrCode;
      existing.qrCodeGeneratedAt = new Date();
    } else {
      event.registrations.push({
        contactId: req.user.id,
        contactType: 'partner',
        email: partner.contactEmail,
        firstName: partner.contactFirstName || partner.companyName,
        lastName: partner.contactLastName || '',
        phone: partner.contactPhone,
        rsvpStatus: 'registered',
        source: 'portal_self',
        registeredAt: new Date(),
        qrCode,
        qrCodeGeneratedAt: new Date(),
      });
    }

    event.actionHistory.push({
      action: 'registration_added',
      performedAt: new Date(),
      details: { email: partner.contactEmail, contactType: 'partner', source: 'portal_self' },
    });

    await event.save();

    res.json({ success: true, qrCode, rsvpStatus: 'registered' });
  } catch (error) {
    console.error('[PartnerPortal] Register event error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/partner-portal/events/{id}/unregister:
 *   post:
 *     summary: Cancel event registration
 *     tags: [Partner Portal]
 */
router.post('/events/:id/unregister', async (req, res) => {
  try {
    const partner = await Partner.findById(req.user.id).select('contactEmail').lean();
    if (!partner) return res.status(404).json({ error: 'Partenaire non trouve' });

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ error: 'Evenement non trouve' });

    const reg = event.registrations.find(r =>
      (r.contactId?.toString() === req.user.id) || (r.email === partner.contactEmail)
    );
    if (!reg) return res.status(404).json({ error: 'Inscription non trouvee' });

    reg.rsvpStatus = 'cancelled';
    reg.cancelledAt = new Date();
    reg.qrCode = null;

    await event.save();
    res.json({ success: true });
  } catch (error) {
    console.error('[PartnerPortal] Unregister event error:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
