import express from 'express';
import JobOffer from '../models/JobOffer.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import { authenticateToken, requireRole, requirePageAccess } from '../middleware/auth.js';

const router = express.Router();

// All job offer routes require authentication
router.use(authenticateToken);
router.use(requirePageAccess('career-center'));

// GET all job offers
router.get('/', async (req, res) => {
  try {
    const { type, sector, isActive, search } = req.query;

    const filter = {};
    if (type) filter.type = type;
    if (sector) filter.sector = sector;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    let query = JobOffer.find(filter);

    if (search) {
      query = query.or([
        { title: new RegExp(escapeRegex(search), 'i') },
        { company: new RegExp(escapeRegex(search), 'i') },
        { description: new RegExp(escapeRegex(search), 'i') },
      ]);
    }

    const jobOffers = await query.sort({ createdAt: -1 });
    res.json(jobOffers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET job offer by ID
router.get('/:id', async (req, res) => {
  try {
    const jobOffer = await JobOffer.findById(req.params.id);
    if (!jobOffer) {
      return res.status(404).json({ error: 'Job offer not found' });
    }
    res.json(jobOffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create job offer (staff only)
router.post('/', requireRole('admin', 'director', 'pedagogy', 'staff', 'career'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        company: { type: "string" },
        location: { type: "string" },
        type: { type: "string" },
        sector: { type: "string" },
        description: { type: "string" },
        requirements: { type: "array", items: { type: "string" } },
        salary: { type: "string" },
        duration: { type: "string" },
        deadline: { type: "string", format: "date-time" },
        contact: { type: "string" },
        isActive: { type: "boolean" },
        alumniId: { type: "string" }
      }
    }}}
  } */
  try {
    const jobOffer = new JobOffer({
      ...req.body,
      postedBy: req.user.id,
    });
    await jobOffer.save();
    res.status(201).json(jobOffer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// PUT update job offer (staff only)
router.put('/:id', requireRole('admin', 'director', 'pedagogy', 'staff', 'career'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        title: { type: "string" },
        company: { type: "string" },
        location: { type: "string" },
        type: { type: "string" },
        sector: { type: "string" },
        description: { type: "string" },
        requirements: { type: "array", items: { type: "string" } },
        salary: { type: "string" },
        duration: { type: "string" },
        deadline: { type: "string", format: "date-time" },
        contact: { type: "string" },
        isActive: { type: "boolean" },
        alumniId: { type: "string" }
      }
    }}}
  } */
  try {
    const jobOffer = await JobOffer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!jobOffer) {
      return res.status(404).json({ error: 'Job offer not found' });
    }

    res.json(jobOffer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE job offer (admin only)
router.delete('/:id', requireRole('admin', 'director', 'career'), async (req, res) => {
  try {
    const jobOffer = await JobOffer.findByIdAndDelete(req.params.id);

    if (!jobOffer) {
      return res.status(404).json({ error: 'Job offer not found' });
    }

    res.json({ message: 'Job offer deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST increment application count
router.post('/:id/apply', async (req, res) => {
  try {
    const jobOffer = await JobOffer.findByIdAndUpdate(
      req.params.id,
      { $inc: { applications: 1 } },
      { new: true }
    );

    if (!jobOffer) {
      return res.status(404).json({ error: 'Job offer not found' });
    }

    res.json(jobOffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST review partner job offer (approve or reject)
router.post('/:id/review', requireRole('admin', 'director', 'career'), async (req, res) => {
  try {
    const { action, notes } = req.body;
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ error: 'Action must be "approve" or "reject"' });
    }

    const offer = await JobOffer.findById(req.params.id);
    if (!offer) return res.status(404).json({ error: 'Job offer not found' });

    if (offer.status !== 'pending_review') {
      return res.status(400).json({ error: `Cannot review an offer with status "${offer.status}"` });
    }

    offer.status = action === 'approve' ? 'published' : 'rejected';
    offer.isActive = action === 'approve';
    offer.reviewedBy = req.user.id;
    offer.reviewedAt = new Date();
    if (notes) offer.reviewNotes = notes;

    await offer.save();
    res.json(offer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET job offer statistics (staff only)
router.get('/stats/overview', requireRole('admin', 'director', 'daf', 'pedagogy', 'staff', 'career'), async (req, res) => {
  try {
    const total = await JobOffer.countDocuments();
    const active = await JobOffer.countDocuments({ isActive: true });
    const pendingReview = await JobOffer.countDocuments({ status: 'pending_review' });
    const partnerPosted = await JobOffer.countDocuments({ partnerId: { $ne: null } });
    const totalApplications = await JobOffer.aggregate([
      { $group: { _id: null, total: { $sum: '$applications' } } },
    ]);

    // Count by type
    const byType = await JobOffer.aggregate([
      { $group: { _id: '$type', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Count by sector
    const bySector = await JobOffer.aggregate([
      { $group: { _id: '$sector', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      total,
      active,
      pendingReview,
      partnerPosted,
      totalApplications: totalApplications[0]?.total || 0,
      byType,
      bySector,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
