import express from 'express';
import UTMLink from '../models/UTMLink.js';
import Candidate from '../models/Candidate.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { getPagination, paginatedResponse } from '../utils/pagination.js';
import { escapeRegex } from '../utils/escapeRegex.js';

const router = express.Router();
router.use(authenticateToken);

// GET all UTM links (paginated, filterable)
router.get('/', async (req, res) => {
  /* #swagger.tags = ['UTM Links']
     #swagger.summary = 'List all generated UTM links' */
  try {
    const { utm_source, utm_campaign, campaignId, search } = req.query;
    const filter = {};
    if (utm_source) filter.utm_source = String(utm_source);
    if (utm_campaign) filter.utm_campaign = String(utm_campaign);
    if (campaignId) filter.campaignId = String(campaignId);

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [
        { label: regex },
        { utm_campaign: regex },
        { utm_source: regex },
        { url: regex },
      ];
    }

    const pag = getPagination(req.query);
    const [items, total] = await Promise.all([
      UTMLink.find(filter)
        .populate('createdBy', 'firstName lastName')
        .sort({ createdAt: -1 })
        .skip(pag.skip)
        .limit(pag.limit),
      UTMLink.countDocuments(filter),
    ]);

    res.json(paginatedResponse(items, total, pag));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET stats overview (aggregated from candidates)
router.get('/stats', async (req, res) => {
  /* #swagger.tags = ['UTM Links']
     #swagger.summary = 'UTM attribution stats from candidates' */
  try {
    // Aggregate candidate UTM data to get real stats
    const [bySource, byMedium, byCampaign] = await Promise.all([
      Candidate.aggregate([
        { $match: { 'utm.utm_source': { $exists: true, $ne: null } } },
        { $group: {
          _id: '$utm.utm_source',
          total: { $sum: 1 },
          leads: { $sum: { $cond: [{ $eq: ['$stage', 'lead'] }, 1, 0] } },
          enrolled: { $sum: { $cond: [{ $eq: ['$stage', 'enrolled'] }, 1, 0] } },
        }},
        { $sort: { total: -1 } },
        { $limit: 20 },
      ]),
      Candidate.aggregate([
        { $match: { 'utm.utm_medium': { $exists: true, $ne: null } } },
        { $group: {
          _id: '$utm.utm_medium',
          total: { $sum: 1 },
        }},
        { $sort: { total: -1 } },
        { $limit: 20 },
      ]),
      Candidate.aggregate([
        { $match: { 'utm.utm_campaign': { $exists: true, $ne: null } } },
        { $group: {
          _id: '$utm.utm_campaign',
          total: { $sum: 1 },
          leads: { $sum: { $cond: [{ $eq: ['$stage', 'lead'] }, 1, 0] } },
          enrolled: { $sum: { $cond: [{ $eq: ['$stage', 'enrolled'] }, 1, 0] } },
        }},
        { $sort: { total: -1 } },
        { $limit: 30 },
      ]),
    ]);

    const totalTracked = await Candidate.countDocuments({ 'utm.utm_source': { $exists: true, $ne: null } });
    const totalCandidates = await Candidate.countDocuments();

    res.json({
      totalTracked,
      totalCandidates,
      attributionRate: totalCandidates > 0 ? Math.round((totalTracked / totalCandidates) * 100) : 0,
      bySource,
      byMedium,
      byCampaign,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET single UTM link with live stats
router.get('/:id', async (req, res) => {
  /* #swagger.tags = ['UTM Links']
     #swagger.summary = 'Get UTM link detail with live attribution stats' */
  try {
    const link = await UTMLink.findById(req.params.id)
      .populate('createdBy', 'firstName lastName');
    if (!link) return res.status(404).json({ error: 'UTM link not found' });

    // Compute live stats by matching candidates with same UTM params
    const matchFilter = {
      'utm.utm_source': link.utm_source,
      'utm.utm_medium': link.utm_medium,
      'utm.utm_campaign': link.utm_campaign,
    };
    if (link.utm_content) matchFilter['utm.utm_content'] = link.utm_content;

    const [leads, candidates, enrolled] = await Promise.all([
      Candidate.countDocuments({ ...matchFilter, stage: 'lead' }),
      Candidate.countDocuments(matchFilter),
      Candidate.countDocuments({ ...matchFilter, stage: 'enrolled' }),
    ]);

    // Update cached stats
    link.stats = { leads, candidates, enrolled, lastUpdated: new Date() };
    await link.save();

    res.json(link);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET candidates matched by this UTM link
router.get('/:id/candidates', async (req, res) => {
  try {
    const link = await UTMLink.findById(req.params.id);
    if (!link) return res.status(404).json({ error: 'UTM link not found' });

    const matchFilter = {
      'utm.utm_source': link.utm_source,
      'utm.utm_medium': link.utm_medium,
      'utm.utm_campaign': link.utm_campaign,
    };
    if (link.utm_content) matchFilter['utm.utm_content'] = link.utm_content;

    const pag = getPagination(req.query);
    const [items, total] = await Promise.all([
      Candidate.find(matchFilter)
        .select('firstName lastName email stage createdAt utm')
        .sort({ createdAt: -1 })
        .skip(pag.skip)
        .limit(pag.limit),
      Candidate.countDocuments(matchFilter),
    ]);

    res.json(paginatedResponse(items, total, pag));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST create UTM link
router.post('/', async (req, res) => {
  /* #swagger.tags = ['UTM Links']
     #swagger.summary = 'Save a generated UTM link' */
  try {
    const { url, baseUrl, utm_source, utm_medium, utm_campaign,
      utm_content, utm_term, referralCode, label, campaignId, tags } = req.body;

    if (!url || !utm_source || !utm_medium || !utm_campaign) {
      return res.status(400).json({ error: 'url, utm_source, utm_medium, utm_campaign required' });
    }

    const link = await UTMLink.create({
      url, baseUrl, utm_source, utm_medium, utm_campaign,
      utm_content, utm_term, referralCode, label, campaignId, tags,
      createdBy: req.user?._id,
    });

    res.status(201).json(link);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE UTM link
router.delete('/:id', requireRole('admin', 'director', 'staff'), async (req, res) => {
  /* #swagger.tags = ['UTM Links']
     #swagger.summary = 'Delete a UTM link' */
  try {
    const link = await UTMLink.findByIdAndDelete(req.params.id);
    if (!link) return res.status(404).json({ error: 'UTM link not found' });
    res.json({ message: 'UTM link deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST refresh stats for all links (batch — admin only)
router.post('/refresh-stats', requireRole('admin', 'director'), async (req, res) => {
  /* #swagger.tags = ['UTM Links']
     #swagger.summary = 'Batch refresh stats for all links' */
  try {
    const links = await UTMLink.find({ isActive: true });
    let updated = 0;

    for (const link of links) {
      const matchFilter = {
        'utm.utm_source': link.utm_source,
        'utm.utm_medium': link.utm_medium,
        'utm.utm_campaign': link.utm_campaign,
      };
      if (link.utm_content) matchFilter['utm.utm_content'] = link.utm_content;

      const [leads, candidates, enrolled] = await Promise.all([
        Candidate.countDocuments({ ...matchFilter, stage: 'lead' }),
        Candidate.countDocuments(matchFilter),
        Candidate.countDocuments({ ...matchFilter, stage: 'enrolled' }),
      ]);

      link.stats = { leads, candidates, enrolled, lastUpdated: new Date() };
      await link.save();
      updated++;
    }

    res.json({ updated });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
