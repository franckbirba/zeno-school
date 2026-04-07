import express from 'express';
import Alumni from '../models/Alumni.js';
import JobOffer from '../models/JobOffer.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { skillsMatch } from '../utils/skillMatch.js';

const router = express.Router();

// All alumni portal routes require alumni JWT
router.use(authenticateToken);
router.use(requireRole('alumni'));

// ── Profile ───────────────────────────────────────────────────────────────────

/**
 * @openapi
 * /api/alumni-portal/profile:
 *   get:
 *     summary: Get own alumni profile
 *     tags: [Alumni Portal]
 *     responses:
 *       200:
 *         description: Alumni profile
 */
router.get('/profile', async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.user.id).lean();
    if (!alumni) return res.status(404).json({ error: 'Profil alumni non trouve' });
    res.json(alumni);
  } catch (error) {
    console.error('[AlumniPortal] Get profile error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/alumni-portal/profile:
 *   put:
 *     summary: Update own alumni profile
 *     tags: [Alumni Portal]
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put('/profile', async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.user.id);
    if (!alumni) return res.status(404).json({ error: 'Profil alumni non trouve' });

    const allowedFields = [
      'phone', 'linkedin', 'currentPosition', 'company', 'sector',
      'location', 'country', 'bio', 'skills', 'isMentor', 'jobSearchStatus',
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) alumni[field] = req.body[field];
    }

    await alumni.save();
    res.json(alumni);
  } catch (error) {
    console.error('[AlumniPortal] Update profile error:', error);
    res.status(400).json({ error: error.message });
  }
});

// ── Skills & Job Matching ─────────────────────────────────────────────────────

/**
 * @openapi
 * /api/alumni-portal/matching-offers:
 *   get:
 *     summary: Get job offers matching alumni skills
 *     tags: [Alumni Portal]
 *     responses:
 *       200:
 *         description: Matched job offers
 */
router.get('/matching-offers', async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.user.id).select('skills experiences').lean();
    if (!alumni) return res.status(404).json({ error: 'Profil non trouve' });

    // Combine top-level skills + experience skills
    const allSkills = [
      ...(alumni.skills || []),
      ...(alumni.experiences || []).flatMap(e => e.skills || []),
    ].map(s => s.toLowerCase().trim());

    const uniqueSkills = [...new Set(allSkills)];
    if (uniqueSkills.length === 0) {
      return res.json({ offers: [], totalOffers: 0 });
    }

    // Find published active offers
    const offers = await JobOffer.find({ status: 'published', isActive: true })
      .select('title company location type sector description requirements salary duration deadline applications partnerId')
      .lean();

    const matches = offers
      .map(offer => {
        const reqs = (offer.requirements || []).map(r => r.toLowerCase().trim());
        if (reqs.length === 0) return null;
        const matched = reqs.filter(req => uniqueSkills.some(sk => skillsMatch(req, sk)));
        if (matched.length === 0) return null;
        return { ...offer, matchedSkills: matched, matchScore: Math.round((matched.length / reqs.length) * 100) };
      })
      .filter(Boolean)
      .sort((a, b) => b.matchScore - a.matchScore);

    res.json({ offers: matches, totalOffers: matches.length });
  } catch (error) {
    console.error('[AlumniPortal] Matching offers error:', error);
    res.status(500).json({ error: error.message });
  }
});

// ── Experiences ───────────────────────────────────────────────────────────────

/**
 * @openapi
 * /api/alumni-portal/experiences:
 *   get:
 *     summary: Get own experiences
 *     tags: [Alumni Portal]
 */
router.get('/experiences', async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.user.id).select('experiences').lean();
    if (!alumni) return res.status(404).json({ error: 'Profil non trouve' });
    res.json(alumni.experiences || []);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/alumni-portal/experiences:
 *   post:
 *     summary: Add an experience
 *     tags: [Alumni Portal]
 */
router.post('/experiences', async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.user.id);
    if (!alumni) return res.status(404).json({ error: 'Profil non trouve' });

    alumni.experiences.push(req.body);
    await alumni.save();

    const added = alumni.experiences[alumni.experiences.length - 1];
    res.status(201).json(added);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/alumni-portal/experiences/{id}:
 *   put:
 *     summary: Update an experience
 *     tags: [Alumni Portal]
 */
router.put('/experiences/:expId', async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.user.id);
    if (!alumni) return res.status(404).json({ error: 'Profil non trouve' });

    const exp = alumni.experiences.id(req.params.expId);
    if (!exp) return res.status(404).json({ error: 'Experience non trouvee' });

    Object.assign(exp, req.body);
    await alumni.save();
    res.json(exp);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

/**
 * @openapi
 * /api/alumni-portal/experiences/{id}:
 *   delete:
 *     summary: Delete an experience
 *     tags: [Alumni Portal]
 */
router.delete('/experiences/:expId', async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.user.id);
    if (!alumni) return res.status(404).json({ error: 'Profil non trouve' });

    alumni.experiences.pull(req.params.expId);
    await alumni.save();
    res.json({ message: 'Experience supprimee' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ── Referral Stats ────────────────────────────────────────────────────────────

/**
 * @openapi
 * /api/alumni-portal/referral-stats:
 *   get:
 *     summary: Get referral code stats
 *     tags: [Alumni Portal]
 */
router.get('/referral-stats', async (req, res) => {
  try {
    const alumni = await Alumni.findById(req.user.id).select('referralCode').lean();
    if (!alumni) return res.status(404).json({ error: 'Profil non trouve' });

    // Count candidates who used this referral code (if referral tracking exists)
    const Candidate = (await import('../models/Candidate.js')).default;
    const referred = await Candidate.countDocuments({ referralCode: alumni.referralCode });
    const enrolled = await Candidate.countDocuments({ referralCode: alumni.referralCode, stage: 'enrolled' });

    res.json({
      referralCode: alumni.referralCode,
      totalReferred: referred,
      totalEnrolled: enrolled,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ── Network (browse other alumni) ─────────────────────────────────────────────

/**
 * @openapi
 * /api/alumni-portal/network:
 *   get:
 *     summary: Browse alumni network (public profiles)
 *     tags: [Alumni Portal]
 */
router.get('/network', async (req, res) => {
  try {
    const { search, sector, country, isMentor } = req.query;

    const filter = { isActive: true, _id: { $ne: req.user.id } };
    if (sector) filter.sector = sector;
    if (country) filter.country = country;
    if (isMentor === 'true') filter.isMentor = true;

    let query = Alumni.find(filter)
      .select('firstName lastName currentPosition company sector location country graduationYear isMentor linkedin skills')
      .sort({ graduationYear: -1 })
      .limit(50);

    if (search) {
      const s = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      query = query.or([
        { firstName: new RegExp(s, 'i') },
        { lastName: new RegExp(s, 'i') },
        { company: new RegExp(s, 'i') },
        { currentPosition: new RegExp(s, 'i') },
      ]);
    }

    const alumni = await query.lean();
    res.json(alumni);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
