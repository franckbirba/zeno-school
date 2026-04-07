import express from 'express';
import Campaign from '../models/Campaign.js';
import { escapeRegex } from '../utils/escapeRegex.js';
import Candidate from '../models/Candidate.js';
import { authenticateToken, requireRole, requirePageAccessOrSelf } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticateToken);
router.use(requirePageAccessOrSelf('admissions-pipeline'));

// GET all campaigns
router.get('/', async (req, res) => {
  try {
    const { status, cursusId, promotionId, search } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (cursusId) filter.cursusId = cursusId;
    if (promotionId) filter.promotionId = promotionId;

    let query = Campaign.find(filter);

    if (search) {
      query = query.or([
        { name: new RegExp(escapeRegex(search), 'i') },
        { description: new RegExp(escapeRegex(search), 'i') },
        { tags: new RegExp(escapeRegex(search), 'i') },
      ]);
    }

    const campaigns = await query
      .populate('cursusId', 'name shortName')
      .populate('promotionId', 'name program year')
      .populate('ownerId', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(campaigns);
  } catch (error) {
    console.error('[Campaigns] Error fetching campaigns:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET campaign by ID
router.get('/:id', async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id)
      .populate('cursusId', 'name shortName')
      .populate('promotionId', 'name program year capacity')
      .populate('ownerId', 'firstName lastName email')
      .populate('teamId', 'label slug');

    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }
    res.json(campaign);
  } catch (error) {
    console.error('[Campaigns] Error fetching campaign:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET candidates for a campaign
router.get('/:id/candidates', async (req, res) => {
  try {
    const { stage, search } = req.query;
    const filter = { campaignId: req.params.id };
    if (stage) filter.stage = stage;

    let query = Candidate.find(filter);

    if (search) {
      query = query.or([
        { firstName: new RegExp(escapeRegex(search), 'i') },
        { lastName: new RegExp(escapeRegex(search), 'i') },
        { email: new RegExp(escapeRegex(search), 'i') },
      ]);
    }

    const candidates = await query.sort({ createdAt: -1 });
    res.json(candidates);
  } catch (error) {
    console.error('[Campaigns] Error fetching campaign candidates:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET funnel stats for a campaign
router.get('/:id/funnel', async (req, res) => {
  try {
    const campaignId = req.params.id;
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    const pipeline = [
      { $match: { campaignId: campaign._id } },
      { $group: { _id: '$stage', count: { $sum: 1 } } },
    ];

    const stageStats = await Candidate.aggregate(pipeline);

    // Build funnel object
    const stages = ['lead', 'new', 'form-completed', 'preregistered', 'tests_sent', 'tests_passed', 'tests_failed', 'interview', 'admitted', 'enrolled', 'rejected'];
    const funnel = {};
    for (const stage of stages) {
      funnel[stage] = 0;
    }
    for (const stat of stageStats) {
      funnel[stat._id] = stat.count;
    }

    const total = Object.values(funnel).reduce((sum, v) => sum + v, 0);

    res.json({
      campaignId,
      total,
      funnel,
      goals: campaign.goals,
      stats: campaign.stats,
    });
  } catch (error) {
    console.error('[Campaigns] Error computing funnel:', error);
    res.status(500).json({ error: error.message });
  }
});

// POST create campaign
router.post('/', requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        status: { type: "string" },
        cursusId: { type: "string" },
        promotionId: { type: "string" },
        tags: { type: "array", items: { type: "string" } },
        goals: { type: "object" },
        startDate: { type: "string", format: "date-time" },
        endDate: { type: "string", format: "date-time" }
      }
    }}}
  } */
  try {
    const campaign = new Campaign({
      ...req.body,
      ownerId: req.user.id,
    });
    await campaign.save();
    res.status(201).json(campaign);
  } catch (error) {
    console.error('[Campaigns] Error creating campaign:', error);
    res.status(400).json({ error: error.message });
  }
});

// PUT update campaign
router.put('/:id', requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        name: { type: "string" },
        description: { type: "string" },
        status: { type: "string" },
        cursusId: { type: "string" },
        promotionId: { type: "string" },
        tags: { type: "array", items: { type: "string" } },
        goals: { type: "object" }
      }
    }}}
  } */
  try {
    const campaign = await Campaign.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }
    res.json(campaign);
  } catch (error) {
    console.error('[Campaigns] Error updating campaign:', error);
    res.status(400).json({ error: error.message });
  }
});

// PATCH change campaign status
router.patch('/:id/status', requireRole('admin', 'director', 'pedagogy'), async (req, res) => {
  /* #swagger.requestBody = {
    required: true,
    content: { "application/json": { schema: {
      type: "object",
      properties: {
        status: { type: "string" }
      }
    }}}
  } */
  try {
    const { status } = req.body;
    const campaign = await Campaign.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }
    res.json(campaign);
  } catch (error) {
    console.error('[Campaigns] Error updating campaign status:', error);
    res.status(400).json({ error: error.message });
  }
});

// POST refresh campaign stats
router.post('/:id/refresh-stats', async (req, res) => {
  // #swagger.requestBody = false
  try {
    const campaignId = req.params.id;
    const campaign = await Campaign.findById(campaignId);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }

    // Aggregate candidate counts by stage
    const pipeline = [
      { $match: { campaignId: campaign._id } },
      { $group: { _id: '$stage', count: { $sum: 1 } } },
    ];
    const stageStats = await Candidate.aggregate(pipeline);

    const stageCounts = {};
    for (const stat of stageStats) {
      stageCounts[stat._id] = stat.count;
    }

    const total = Object.values(stageCounts).reduce((sum, v) => sum + v, 0);
    const enrolled = stageCounts['enrolled'] || 0;

    campaign.stats = {
      totalLeads: stageCounts['lead'] || 0,
      totalCandidates: total,
      totalAdmitted: stageCounts['admitted'] || 0,
      totalEnrolled: enrolled,
      conversionRate: total > 0 ? Math.round((enrolled / total) * 100) : 0,
      lastUpdated: new Date(),
    };

    await campaign.save();
    res.json(campaign);
  } catch (error) {
    console.error('[Campaigns] Error refreshing stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// DELETE campaign
router.delete('/:id', requireRole('admin', 'director'), async (req, res) => {
  try {
    const campaign = await Campaign.findByIdAndDelete(req.params.id);
    if (!campaign) {
      return res.status(404).json({ error: 'Campaign not found' });
    }
    res.json({ message: 'Campaign deleted successfully' });
  } catch (error) {
    console.error('[Campaigns] Error deleting campaign:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
