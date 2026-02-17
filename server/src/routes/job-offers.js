import express from 'express';
import JobOffer from '../models/JobOffer.js';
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
        { title: new RegExp(search, 'i') },
        { company: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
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

// GET job offer statistics (staff only)
router.get('/stats/overview', requireRole('admin', 'director', 'daf', 'pedagogy', 'staff', 'career'), async (req, res) => {
  try {
    const total = await JobOffer.countDocuments();
    const active = await JobOffer.countDocuments({ isActive: true });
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
      totalApplications: totalApplications[0]?.total || 0,
      byType,
      bySector,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
